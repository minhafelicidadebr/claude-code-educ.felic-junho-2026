# Glossário canônico — Plano Master Plus, Onda 7K

> Curto de propósito. Descreve o que cada termo já significa no código
> real (não uma proposta nova) — serve pra manter a copy consistente
> entre telas, não pra renomear nada existente.

| Termo | O que é neste produto | Onde vive |
|---|---|---|
| **Instrumento** | Um questionário validado (PERMA+V, VIA-Strengths, COPSOQ II). Mede algo, não julga ninguém. | `docs/instrumentos/`, `copsoq-data.ts` |
| **Diagnóstico** | O resultado de UM instrumento aplicado a UMA pessoa ou grupo agregado (nunca "laudo"). | `diagnostic_results`, `/diagnosticos` |
| **Check-in** | Registro rápido e recorrente de humor/energia — não é um instrumento validado, é pulso diário. | `/checkin` |
| **Temporada** | Ciclo narrativo da plataforma inteira (não por escola) — janela de tempo com um capítulo. | `seasons` (global, RLS admin-only) |
| **Campanha** | Uso equivalente a "participação da escola na temporada ativa" — não é uma tabela própria; é a temporada vista do lado da escola. | `first_campaign_published` (onboarding) |
| **Missão** | Unidade de gamificação (XP, badges) — nunca usada pra medir bem-estar nem pra ranquear pessoas. | `/missoes`, `collective_missions` |
| **Ação** | Item do Plano de Ação NR-1 — responsável (papel, nunca nome), prazo, evidência esperada. | `nr1_action_plans` |
| **Evidência** | Anexo/registro que comprova que uma ação aconteceu — sem isso, a ação não pode ser marcada concluída (regra de banco, Onda 7C). | `nr1_action_evidences`, `evidence_items` (mais genérico, outro escopo) |
| **Relatório** | Documento (tela ou PDF) que soma diagnósticos + ações + evidências num período — nunca chamado de laudo/certificação/parecer profissional. | `/relatorios`, `pdf-report-generator.ts` |
| **Pesquisa** | Não usado neste produto para os instrumentos científicos — evitar como sinônimo de "diagnóstico" pra não confundir com pesquisa acadêmica externa. | — |

## Regra de uso

Ao escrever copy nova: usar o termo desta tabela, não um sinônimo. Se
nenhum termo cobrir o conceito, é sinal de que talvez o conceito não
devesse existir ainda (checar se não é melhor reaproveitar um já
existente antes de inventar um nome novo).
