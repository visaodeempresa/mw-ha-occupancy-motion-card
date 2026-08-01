---
name: mw-occupancy-motion-card
description: Trabalhar no custom:mw-occupancy-motion-card (card de ocupação humana / movimento do HA, com bateria e sensor extra). Use ao adicionar propriedade, mexer em cores/ícones/grade, ajustar os selects de dispositivo/entidade/bateria/extra, publicar release pelo HACS, ou quando o dono disser "o card de presença", "a luminosidade não aparece", "o select não lista o sensor certo" ou "o HACS não mostra versão nova".
---

# mw-occupancy-motion-card — fábrica

Arquivo único `dist/mw-occupancy-motion-card.js` (fonte **e** artefato, sem
build). JS puro + `<ha-form>`. Instala por HACS, tipo Dashboard.
Regras da família: `IA/rules/projects/mw-ha-cards.md`.

**Componente separado de propósito.** Compartilha a *ideia* com o
`mw-ha-door-window-card`, e **nenhuma linha de código**. Melhoria que vale
para os dois se copia à mão, com intenção — não criar lib compartilhada sem o
dono pedir: a razão de existirem dois repositórios é poderem divergir.

## Anatomia

- `DEFAULTS` — toda propriedade nasce aqui; o editor remove do YAML tudo que
  for igual ao default (e ignora `undefined`/`null`/`""`).
- `OM_CLASSES` / `OM_ICONS` — `occupancy`, `motion`, `presence`, `moving` e o
  par de ícones detectado/livre de cada classe.
- Descoberta (`occupancyDevices`, `occupancyEntities`, `deviceSensors`,
  `autoBattery`) — usada pelo card **e** pelo editor, sempre em cascata;
  nenhuma pode devolver lista vazia. `deviceSensors` recebe a `device_class`
  de queda (`battery` para a bateria, `illuminance` para o extra).
- `_render()` — grade montada dos `show_*` (colunas `i`/`t`/`b`, linhas
  `n`/`s`); a linha do estado junta estado · sensor extra · "há 5min".
- `_schema()` — campos de topo + cinco seções
  `{ name: "", type: "expandable", ... }`. **`name` vazio é obrigatório**:
  com `name` preenchido o `ha-form` aninha o `data`.

## Fluxo

`feature/** → develop → release → main`. Merge na `main` tocando `dist/**` ou
`hacs.json` dispara o auto-release, que sincroniza o banner `%c 0.0.0`, cria a
tag e publica a Release — o HACS avisa sozinho. **Merge é do dono.**

## Verificação

```bash
node --check dist/mw-occupancy-motion-card.js
node tools/probe.js                       # card + editor, sem navegador
curl -s http://192.168.1.71:8123/hacsfiles/mw-ha-occupancy-motion-card/mw-occupancy-motion-card.js \
  | grep -o '%c [0-9.]*'
git log -1 --pretty='%G? %an'             # G + MAYCON WILLIAN OLIVEIRA
```

A conferência **de tela** é do dono (regra global 30).

## Armadilhas (com sintoma)

| Sintoma | Causa | Correção |
|---|---|---|
| Texto do estado ilegível num dos estados | usaram uma cor só | são duas: `color_state_detected` (escuro no âmbar) e `color_state_clear` (claro na ardósia) |
| Escolhi "— nenhum —" e a bateria voltou | descoberta automática ligada | `— nenhum —` grava `battery_auto: false`; não regredir |
| Chave some do YAML ao esconder campo | `_onChange` só vê o que está no `ha-form` | o loop de preservação existe por isso |
| Editor grava `chave: null` | campo limpo aceito | ignorar `undefined`/`null`/`""` |
| Seções do editor sumiram / config aninhada | `expandable` com `name` preenchido | usar `name: ""` |
| Card pulsando o tempo todo | `pulse` ligado sem estado | o pulso é **só** enquanto detectado |
| Repositório novo, workflow certo, zero releases | o primeiro push do repo não cria execução | publicar a v0.1.0 pela tag assinada |
| HACS não vê a release recém-publicada | `available_version` em cache | `hacs/repository/download` com `version="vX.Y.Z"` (`IA/runbooks/instalar-card-no-hacs-por-websocket.md`) |
| `curl` novo, tela velha | `.js.gz` antigo (deploy manual por SSH) | subir `.js` **e** `.js.gz` |
