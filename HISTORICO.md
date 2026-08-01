# Histórico — mw-ha-occupancy-motion-card

## 2026-08-01 — nascimento (v0.1.0)

Pedido: um card de ocupação humana e movimento com a mesma ideia do card de
porta/janela, **mas componente totalmente separado** — o design dos dois deve
poder divergir sem que um quebre o outro.

Decisões:

- **Cópia, não biblioteca.** Nada é compartilhado com o
  `mw-ha-door-window-card`: repositório, elemento, editor e CSS próprios. O
  custo de duplicar é menor que o de acoplar dois cards que vão divergir.
- **Paleta âmbar/ardósia** em vez de verde/vermelho — presença não é
  "aberto/fechado", e o painel fica legível quando os dois cards convivem.
- **Cor do estado por estado** (`color_state_detected` / `color_state_clear`):
  o âmbar pede texto escuro, a ardósia pede texto claro. Uma cor só
  reprovaria em um dos dois.
- **Sensor extra** (`extra_entity`) ao lado do estado, com a unidade da
  própria entidade — os sensores de presença quase sempre trazem lux, e
  mmWave ainda traz distância.
- **`pulse` desligado por padrão**: bonito num card, ruído numa parede deles.
- Classes aceitas: `occupancy`, `motion`, `presence`, `moving`.
- Já nasce com as armadilhas do irmão resolvidas: `— nenhum —` desliga a
  descoberta automática, campo escondido do esquema não some do YAML, e o
  primeiro release sai por tag assinada (o primeiro push de um repositório
  novo não dispara workflow).
