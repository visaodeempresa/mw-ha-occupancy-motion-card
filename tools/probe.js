/* Probe headless — instancia o card e o editor fora do navegador.
 * Pega erro de template, grade quebrada e campo sumido do editor sem
 * depender do HA. Roda no CI e antes de qualquer PR:  node tools/probe.js
 */
"use strict";
const fs = require("fs");
const path = require("path");

const stub = {
  style: {}, dataset: {},
  addEventListener() {}, appendChild() {}, querySelector() { return stub; },
  querySelectorAll() { return []; }, dispatchEvent() {},
};
global.HTMLElement = class {
  constructor() { this.children = []; }
  attachShadow() {
    this.shadowRoot = {
      innerHTML: "",
      querySelector: () => stub,
      querySelectorAll: () => [],
    };
    return this.shadowRoot;
  }
  appendChild(el) { this.children.push(el); return el; }
  dispatchEvent() {}
  addEventListener() {}
};
const reg = {};
global.customElements = { define: (n, c) => (reg[n] = c) };
global.document = {
  createElement: () => ({
    style: { cssText: "" }, dataset: {},
    addEventListener() {}, appendChild() {}, dispatchEvent() {},
    querySelector: () => stub, querySelectorAll: () => [],
  }),
};
global.window = {};
global.CustomEvent = class { constructor(t, d) { this.type = t; Object.assign(this, d); } };
console.info = () => {};

eval(fs.readFileSync(path.join(__dirname, "..", "dist", "mw-occupancy-motion-card.js"), "utf8"));

const hass = {
  states: {
    "binary_sensor.ocupacao_sala": {
      state: "on",
      last_changed: "2026-01-01T00:00:00+00:00",
      attributes: { device_class: "occupancy", friendly_name: "OCUPAÇÃO NA SALA" },
    },
    "binary_sensor.movimento_corredor": {
      state: "off",
      attributes: { device_class: "motion", friendly_name: "Movimento no Corredor" },
    },
    "sensor.ocupacao_sala_bateria": {
      state: "47",
      attributes: { device_class: "battery", friendly_name: "Bateria do sensor" },
    },
    "sensor.ocupacao_sala_lux": {
      state: "128",
      attributes: { device_class: "illuminance", unit_of_measurement: "lx", friendly_name: "Luminosidade" },
    },
    "sensor.ocupacao_sala_distancia": {
      state: "1.8", attributes: { unit_of_measurement: "m", friendly_name: "Distância" },
    },
  },
  entities: {
    "binary_sensor.ocupacao_sala": { device_id: "dev1" },
    "sensor.ocupacao_sala_bateria": { device_id: "dev1" },
    "sensor.ocupacao_sala_lux": { device_id: "dev1" },
    "sensor.ocupacao_sala_distancia": { device_id: "dev1" },
    "binary_sensor.movimento_corredor": { device_id: "dev2" },
  },
  devices: { dev1: { name: "Presença da sala", area_id: "a1" }, dev2: { name: "Sensor do corredor" } },
  areas: { a1: { name: "Sala" } },
  callService() {},
  localize: () => "",
};

let fails = 0;
const check = (label, cond, extra = "") => {
  if (cond) { console.log(`  ok   ${label}`); return; }
  fails += 1;
  console.log(`  FAIL ${label}${extra ? " — " + extra : ""}`);
};
const mk = (cfg) => {
  const el = new reg["mw-occupancy-motion-card"]();
  el.setConfig(cfg);
  el.hass = hass;
  return el.shadowRoot.innerHTML;
};

console.log("card:");
const occ = mk({ entity: "binary_sensor.ocupacao_sala", name: "SALA" });
check("grade i/n/s/b", /grid-template-areas:"i n b" "i s b"/.test(occ));
check("nome renderizado", occ.includes(">SALA<"));
check("ícone de ocupação detectada", occ.includes("mdi:home-account"));
check("bateria automática (47%)", occ.includes("47%") && occ.includes("mdi:battery-40"));
check("fundo de detectado (âmbar)", occ.includes("rgba(255, 167, 38, 0.85)"));
check("texto escuro sobre o âmbar", occ.includes("rgba(0, 0, 0, 0.7)"));

const clear = mk({ entity: "binary_sensor.movimento_corredor" });
check("movimento livre usa mdi:motion-sensor-off", clear.includes("mdi:motion-sensor-off"));
check("fundo de livre", clear.includes("rgba(84, 110, 122, 0.6)"));
check("texto claro sobre o fundo escuro", clear.includes("rgba(255, 255, 255, 0.88)"));
check("sem bateria vira --%", clear.includes("--%"));

const extra = mk({ entity: "binary_sensor.ocupacao_sala", extra_entity: "sensor.ocupacao_sala_lux" });
check("sensor extra com unidade ao lado do estado", extra.includes("128 lx"));

const pulsing = mk({ entity: "binary_sensor.ocupacao_sala", pulse: true });
check("pulso só quando detectado", pulsing.includes("omc-pulse 1.6s"));
const notPulsing = mk({ entity: "binary_sensor.movimento_corredor", pulse: true });
check("livre não pulsa", !notPulsing.includes("animation:omc-pulse"));

const inverted = mk({ entity: "binary_sensor.movimento_corredor", invert: true });
check("invert troca os lados", inverted.includes("mdi:motion-sensor") &&
  !inverted.includes("mdi:motion-sensor-off"));

const bare = mk({ entity: "binary_sensor.ocupacao_sala", show_battery: false, show_state: false });
check("grade sem bateria e sem estado", /grid-template-areas:"i n"/.test(bare));

let threw = false;
try { new reg["mw-occupancy-motion-card"]().setConfig({}); } catch (e) { threw = true; }
check("setConfig sem entity falha", threw);

console.log("editor:");
const ed = new reg["mw-occupancy-motion-card-editor"]();
ed.hass = hass;
ed.setConfig({ entity: "binary_sensor.ocupacao_sala", device: "dev1" });
const schema = ed._schema();
const byName = (n) => schema.find((f) => f.name === n);
check("select de dispositivo", !!byName("device") && byName("device").selector.select.options.length === 2);
const entOpts = byName("entity").selector.select.options;
check("entidade filtrada pelo dispositivo", entOpts.length === 1 &&
  entOpts[0].value === "binary_sensor.ocupacao_sala", JSON.stringify(entOpts));
const batOpts = byName("battery_entity").selector.select.options.map((o) => o.value);
check("bateria lista os sensores do dispositivo + '— nenhum —'",
  batOpts.length === 4 && batOpts[0] === "__none__" &&
  !batOpts.includes("binary_sensor.ocupacao_sala"), JSON.stringify(batOpts));
check("sensor extra usa a mesma lista", byName("extra_entity").selector.select.options.length === 4);
check("seções expansíveis presentes", schema.filter((f) => f.type === "expandable").length === 5);

const edAll = new reg["mw-occupancy-motion-card-editor"]();
edAll.hass = hass;
edAll.setConfig({ entity: "binary_sensor.ocupacao_sala" });
check("sem dispositivo, lista tudo de ocupação/movimento",
  edAll._schema().find((f) => f.name === "entity").selector.select.options.length === 2);

const captured = [];
edAll.dispatchEvent = (ev) => captured.push(ev.detail.config);
edAll._onChange({
  stopPropagation() {},
  detail: { value: { entity: "binary_sensor.ocupacao_sala", name: "", padding: 4, gap: 9,
    battery_entity: "__none__", extra_entity: "__none__", height: null } },
});
const out = captured[0];
check("defaults fora do YAML", JSON.stringify(out) ===
  JSON.stringify({ entity: "binary_sensor.ocupacao_sala", gap: 9, battery_auto: false }),
  JSON.stringify(out));
check("'— nenhum —' desliga a descoberta automática", out.battery_auto === false &&
  out.battery_entity === undefined && out.extra_entity === undefined);

// campo escondido pelo esquema não pode sumir do YAML
const edKeep = new reg["mw-occupancy-motion-card-editor"]();
edKeep.hass = hass;
edKeep.setConfig({ entity: "binary_sensor.ocupacao_sala", extra_entity: "sensor.ocupacao_sala_lux" });
const kept = [];
edKeep.dispatchEvent = (ev) => kept.push(ev.detail.config);
edKeep._onChange({ stopPropagation() {}, detail: { value: { entity: "binary_sensor.ocupacao_sala" } } });
check("chave fora do formulário continua no YAML",
  kept[0].extra_entity === "sensor.ocupacao_sala_lux", JSON.stringify(kept[0]));

console.log(fails ? `\n${fails} verificação(ões) falharam` : "\ntudo ok");
process.exit(fails ? 1 : 0);
