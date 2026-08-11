<!-- MW-BRAND:BEGIN — gerado por IA/tools/mw-brand.sh · não editar à mão -->
<p align="center">
  <a href="https://github.com/visaodeempresa">
    <img src="docs/brand/logo.png" alt="Visão de Empresa — MAYCON WILLIAN OLIVEIRA" width="96">
  </a>
  <br>
  <sub><b>Visão de Empresa</b> · componente de Home Assistant por MAYCON WILLIAN OLIVEIRA</sub>
</p>
<!-- MW-BRAND:END -->

# MW Occupancy / Motion Card

[![CI](https://github.com/visaodeempresa/mw-ha-occupancy-motion-card/actions/workflows/ci.yml/badge.svg)](https://github.com/visaodeempresa/mw-ha-occupancy-motion-card/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/visaodeempresa/mw-ha-occupancy-motion-card?sort=semver)](https://github.com/visaodeempresa/mw-ha-occupancy-motion-card/releases)
[![HACS](https://img.shields.io/badge/HACS-Dashboard-41BDF5.svg)](https://hacs.xyz)

Card do Lovelace para **ocupação humana e movimento**: ícone, nome, estado,
**bateria do próprio sensor** e um **sensor extra opcional** (luminosidade,
distância, temperatura…) num botão compacto que muda de cor ao detectar.

```
┌──────────────────────────┐
│ ▐▌  SALA           47% 🔋│   âmbar     = detectado
│ ▐▌  Detectado · 128 lx   │   ardósia   = livre
└──────────────────────────┘
```

Arquivo único, **sem build**: `dist/mw-occupancy-motion-card.js` é fonte e
artefato. JS puro + `<ha-form>` do Home Assistant — nenhuma dependência.

## Parentesco (e independência)

Nasceu da mesma ideia do
[mw-ha-door-window-card](https://github.com/visaodeempresa/mw-ha-door-window-card),
mas é **código próprio e independente**: nada é compartilhado entre os dois.
Mexer no design daqui não toca no card de porta, e vice-versa — é essa a razão
de ser um componente separado.

O que já diverge: paleta âmbar/ardósia (em vez de verde/vermelho), cor do
estado **por estado** (texto escuro no âmbar, claro na ardósia), classes de
`device_class` de presença, sensor extra ao lado do estado e o `pulse`.

## Instalação

### HACS (recomendado)

1. HACS → **⋮** → **Repositórios personalizados**
2. URL: `https://github.com/visaodeempresa/mw-ha-occupancy-motion-card` ·
   Categoria: **Dashboard**
3. Instalar **MW Occupancy / Motion Card** e recarregar a página (⌘⇧R).

O HACS cadastra o recurso sozinho e sinaliza as versões seguintes.

### Manual

Copie `dist/mw-occupancy-motion-card.js` para `/config/www/` e cadastre o
recurso em **Configurações → Painéis → ⋮ → Recursos** como
`/local/mw-occupancy-motion-card.js`, tipo **Módulo JavaScript**.

## Uso mínimo

```yaml
type: custom:mw-occupancy-motion-card
entity: binary_sensor.ocupacao_humana_na_sala_de_tv_occupancy
```

Ícone e texto vêm do `device_class`; a bateria é descoberta pelo dispositivo
do sensor.

## Editor visual

| Campo | O que faz |
|---|---|
| **Dispositivo** | Lista só os dispositivos que têm alguma entidade de ocupação/movimento (`device_class` `occupancy`, `motion`, `presence` ou `moving`). |
| **Entidade** | Filtrada pelo dispositivo escolhido. Sem dispositivo, lista todas as da casa; se a integração não expuser nenhuma, lista todos os `binary_sensor`. |
| **Sensor de bateria** | Começa em branco. Escolhido o dispositivo, lista **os sensores daquele dispositivo**; senão, todos os sensores de bateria. **— nenhum —** limpa o campo **e** desliga a descoberta automática. |
| **Sensor extra** | Mesma lista: mostra o valor com a unidade ao lado do estado (`Detectado · 128 lx`). |

Trocar de dispositivo limpa entidade, bateria e extra do dispositivo antigo e
já seleciona o primeiro sensor de presença do novo.

O resto está em seções recolhidas — **Mostrar/esconder**, **Ícones e textos**,
**Tamanhos e forma**, **Bateria**, **Ações** — e um painel de **Cores** com
transparência. O editor **não grava defaults no YAML**.

## Propriedades

### Entidades

| Propriedade | Tipo | Padrão | Descrição |
|---|---|---|---|
| `entity` | string | — | **Obrigatória.** Sensor de ocupação/movimento. |
| `device` | string | `""` | ID do dispositivo. Só o editor usa (para filtrar). |
| `battery_entity` | string | `""` | Sensor de bateria. Vazio = descoberta automática. |
| `battery_auto` | bool | `true` | Procurar a bateria no mesmo dispositivo (ou por nome parecido). |
| `extra_entity` | string | `""` | Sensor extra mostrado ao lado do estado, com a unidade. |

### Conteúdo

| Propriedade | Tipo | Padrão | Descrição |
|---|---|---|---|
| `name` | string | `""` | Vazio = `friendly_name`. |
| `show_name` / `show_state` / `show_icon` / `show_battery` | bool | `true` | O que desenhar. |
| `invert` | bool | `false` | Sensor invertido: `on` passa a significar livre. |
| `icon_detected` / `icon_clear` | ícone | auto | Vazio = automático pelo `device_class`. |
| `icon_unavailable` | ícone | `mdi:help-rhombus-outline` | Indisponível/desconhecido. |
| `text_detected` / `text_clear` | string | `""` | Vazio = tradução do HA. |
| `text_unavailable` | string | `""` | Vazio = `Indisponível`. |
| `secondary_info` | `none` \| `last-changed` | `none` | `last-changed` acrescenta `· há 5min` (atualiza a cada minuto). |

Ícone automático:

| `device_class` | detectado | livre |
|---|---|---|
| `occupancy` | `mdi:home-account` | `mdi:home-outline` |
| `motion` | `mdi:motion-sensor` | `mdi:motion-sensor-off` |
| `presence` | `mdi:account` | `mdi:account-outline` |
| `moving` | `mdi:run` | `mdi:human-handsdown` |

### Tamanhos, forma e efeitos

Números são pixels; texto com unidade (`2em`, `100%`) passa direto.

| Propriedade | Padrão | | Propriedade | Padrão |
|---|---|---|---|---|
| `icon_size` | `32` | | `border_radius` | `10` |
| `name_size` | `10` | | `padding` | `4` |
| `state_size` | `12` | | `gap` | `5` |
| `battery_size` | `13` | | `height` | `""` (automática) |
| `battery_icon_size` | `20` | | `gradient` / `shadow` / `lift` | `true` |
| `pulse` | `false` | | | |

`pulse` acende e apaga de leve **só enquanto detectado** — desligado por
padrão porque, sempre ligado, vira ruído numa parede de cards.

### Cores

| Propriedade | Padrão | | Propriedade | Padrão |
|---|---|---|---|---|
| `color_detected_bg` | `rgba(255, 167, 38, 0.85)` | | `color_name` | `#ffffff` |
| `color_detected_border` | `rgba(255, 167, 38, 1)` | | `color_state_detected` | `rgba(0, 0, 0, 0.7)` |
| `color_clear_bg` | `rgba(84, 110, 122, 0.6)` | | `color_state_clear` | `rgba(255, 255, 255, 0.88)` |
| `color_clear_border` | `rgba(120, 144, 156, 0.9)` | | `color_icon` | `#ffffff` |
| `color_unavailable_bg` | `rgba(120, 120, 120, 0.55)` | | `color_battery_text` | `#ffffff` |
| `color_unavailable_border` | `rgba(160, 160, 160, 0.9)` | | | |

O texto do estado tem **duas** cores porque os dois fundos pedem coisas
opostas: escuro sobre o âmbar, claro sobre a ardósia.

Bateria: `color_battery_low` `#e53935` · `medium` `#fdd835` · `high` `#9ccc65`
· `full` `#43a047`, com os limites `battery_low` 20, `battery_medium` 50,
`battery_high` 70 e `battery_show_percent` / `battery_rotate` (`true`).
Bateria ausente ou sem número vira `--%` com `mdi:battery-unknown`.

### Ações

`tap_action` (`more-info`), `hold_action` (`none`), `double_tap_action`
(`none`) aceitam `more-info` · `toggle` · `navigate` · `url` · `none`, com
`navigation_path` e `url_path`. `hold` é o toque de 500 ms; com
`double_tap_action: none` o toque simples dispara na hora.

## Exemplos

### 1. Ocupação da sala com luminosidade

```yaml
type: custom:mw-occupancy-motion-card
entity: binary_sensor.ocupacao_humana_na_sala_de_tv_occupancy
extra_entity: sensor.sala_de_tv_illuminance
name: SALA DE TV
secondary_info: last-changed
```

### 2. Movimento do corredor, discreto

```yaml
type: custom:mw-occupancy-motion-card
entity: binary_sensor.sensor_z_wave_do_corredor_motion_detection
name: CORREDOR
show_battery: false
gradient: false
lift: false
```

### 3. Presença mmWave com pulso e textos próprios

```yaml
type: custom:mw-occupancy-motion-card
entity: binary_sensor.presenca_humana_na_suite_occupancy
name: SUÍTE
pulse: true
text_detected: ALGUÉM AQUI
text_clear: VAZIO
```

### 4. Painel de presença da casa

```yaml
type: grid
columns: 2
square: false
cards:
  - type: custom:mw-occupancy-motion-card
    entity: binary_sensor.ocupacao_humana_na_sala_de_tv_occupancy
    name: SALA DE TV
  - type: custom:mw-occupancy-motion-card
    entity: binary_sensor.ocupacao_humana_na_sala_de_jantar_occupancy
    name: JANTAR
  - type: custom:mw-occupancy-motion-card
    entity: binary_sensor.ocupacao_humana_no_escritorio_occupancy
    name: ESCRITÓRIO
  - type: custom:mw-occupancy-motion-card
    entity: binary_sensor.ocupacao_humana_no_quarto_occupancy_2
    name: QUARTO
```

Mais exemplos em [`examples/`](examples/).

## Solução de problemas

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| "Custom element doesn't exist" | recurso não carregado | ⌘⇧R (o `?hacstag=` é fixo por versão). |
| Bateria em `--%` | sensor sem número ou não encontrado | Escolha no editor, ou `show_battery: false`. |
| Detectado/livre trocados | sensor invertido | `invert: true`. |
| Select de dispositivo não aparece | registro de dispositivos indisponível | Use direto o select de entidade. |
| HACS não mostra versão nova | commit ainda não chegou na `main` | O release só sai no merge para a `main`. |

## Desenvolvimento (DevOps)

```
feature/<assunto> ──PR──► develop ──PR──► release ──PR──► main ──► auto-release ──► HACS
```

Push na `main` tocando `dist/**` ou `hacs.json` dispara o bump semântico
(`BREAKING`/`!:` major, `feat` minor, resto patch), sincroniza a versão no
banner do JS, cria a tag e publica a Release — o HACS notifica. **Uma branch
por lote** (commit empurrado numa branch já mergeada fica órfão, fora de
qualquer release).

```bash
node --check dist/mw-occupancy-motion-card.js && node tools/probe.js
```

O probe instancia card e editor fora do navegador (25 verificações).

Commits em inglês, assinados (GPG), autoria
`MAYCON WILLIAN OLIVEIRA <visaodeempresa@gmail.com>`.

## Licença

MIT © MAYCON WILLIAN OLIVEIRA
