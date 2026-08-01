# Plano — mw-ha-occupancy-motion-card

Card de ocupação humana / movimento, feito na fábrica de cards MW
(arquivo único, sem build; editor `<ha-form>`; HACS tipo Dashboard).

**Componente separado de propósito.** Nasceu da ideia do
`mw-ha-door-window-card`, mas não compartilha nada com ele: as decisões de
design dos dois vão divergir, e nenhuma mudança aqui pode quebrar o de porta.

## Entrega 1 — v0.1.0 (fechada)

- [x] Card `custom:mw-occupancy-motion-card`: grade `i n b` / `i s b`, vidro,
      cores por estado, bateria girada 90°.
- [x] Paleta própria: âmbar ao detectar, ardósia quando livre, com cor do
      texto do estado **por estado** (contraste nos dois fundos).
- [x] Editor visual: dispositivo → entidade → bateria → **sensor extra**.
- [x] Sensor extra ao lado do estado, com unidade (`Detectado · 128 lx`).
- [x] `pulse` opcional (só enquanto detectado).
- [x] Descoberta automática da bateria; `— nenhum —` desliga de verdade.
- [x] Probe headless (25 verificações) no CI.
- [x] DevOps `feature/** → develop → release → main` + auto-release.
- [x] README com tabelas e 4 exemplos + `examples/`.

## Próximas (só com pedido do dono)

- [ ] "Detectado há X" com limiar: pintar diferente quando parado há muito.
- [ ] Contagem de alvos dos mmWave (`target_count`) como badge.
- [ ] Modo lista (vários ambientes num card só).
- [ ] Histórico curto (barrinha das últimas 2 h) no rodapé do card.
- [ ] Divergir a geometria do card de porta, se o design pedir.

## Regras deste repositório

- Nunca commitar direto na `main`; merge é do dono.
- Versão no banner `console.info` não se mexe à mão — quem sobe é o workflow.
- Um lote de trabalho = uma branch nova.
- `memoria-ia/` é ignorada pelo git — memória de IA não vai para o público.
