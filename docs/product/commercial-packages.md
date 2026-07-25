# Pacotes Comercializáveis

Plano Master Plus, Onda 1 Frente D. Cada item abaixo está ligado à rota/componente
real que o entrega — nada aqui foi inventado pra completar o texto comercial. Onde
não existe feature de software, está marcado como **serviço** (entrega humana do
piloto assistido) ou **GAP** (não implementado — não comercializar até existir).

Este documento é a referência que qualquer copy nova de landing/pricing/contratar
deve seguir. Claims específicos de conformidade/resultado continuam regidos por
`docs/product/claim-registry.md` — este arquivo é sobre **escopo do pacote**, não
sobre linguagem de risco.

---

## Pacote Escola Florescer — Piloto Institucional
Oferta A (Educação Positiva Institucional) — produto principal do 1º piloto pago.

| Item do checklist do plano | Entrega real | Rota/componente |
|---|---|---|
| Diagnóstico inicial delimitado | ✅ Software | `/diagnosticos` (`Diagnosticos.tsx`) |
| Jornadas de aprendizagem | ✅ Software | `/academia` (`Academia.tsx`) |
| Gamificação coletiva e ética | ✅ Software | `/scoreboard` (placar **coletivo** por turma — sem ranking individual), `/loja` |
| Missões e microações | ✅ Software | `/missoes`, `/missoes-coletivas`, `/praticas` |
| Dashboards institucionais | ✅ Software | `/dashboard`, `/turma` (`MinhaTurma.tsx`), `/painel-impacto` (`DashboardMultiNivel.tsx`) |
| Relatórios de evolução | ✅ Software | `/relatorios` (`Relatorios.tsx`) |
| Formação de gestores | 🤝 **Serviço** — entrega humana do piloto assistido, não uma tela do produto | — |
| Acompanhamento assistido | 🤝 **Serviço** — suporte próximo durante o piloto (ver `docs/product/testimonials-provenance.md` e canal WhatsApp já usado em `Contratar.tsx`) | — |

## Pacote Gestão Psicossocial — Implantação Assistida
Oferta B — **enquanto os gates metodológicos/jurídicos/operacionais não fecharem
(Onda 3), vender como serviço assistido habilitado por software, nunca como
automação de conformidade.** Ver `claim-registry.md` para a linguagem aprovada.

| Item do checklist do plano | Entrega real | Rota/componente |
|---|---|---|
| Mapeamento estruturado | ✅ Software | COPSOQ II via `/nr1-compliance`, `/diagnosticos` (`surveyId: 'copsoq-iii'` — identificador legado, instrumento real é COPSOQ II, ver `claim-registry.md`) |
| Resultados agregados (k-anon) | ✅ Software | `/gestao-psicossocial` (`PsychosocialDashboard.tsx`) — N≥5 aplicado no servidor |
| Priorização | ✅ Software | `NR1ActionPlanBoard.tsx` |
| Plano de ação | ✅ Software | `NR1ActionPlanBoard.tsx` |
| Registro de evidências | ✅ Software | `NR1EvidenceChain.tsx` |
| Acompanhamento | ✅ Software (parcial) + 🤝 Serviço | `/devolutivas` (`DevolutivasIA.tsx`) para acompanhamento assistido por IA; revisão humana continua serviço |
| Disclaimer metodológico e profissional | ✅ Já implementado, verificado | `TRANSPARENCY_NOTE` (`src/lib/nr1-compliance-data.ts:124`) — registrado como `verified` em `claimRegistry.ts` |

### Proibições reafirmadas para esta oferta (não vender como)

Não afirmar: garante conformidade NR-1, substitui profissional habilitado, produz
diagnóstico clínico, produz laudo automático suficiente, elimina risco fiscal ou
multas. Ver `claim-registry.md` para os 8 claims `forbidden` já corrigidos que
tocam exatamente esta oferta (blindagem jurídica, evite multas, conformidade
automática, pronto para fiscal/fiscalização, GRO/PGR completa).

---

## Núcleo compartilhado (usado pelos dois pacotes)

Identidade/auth, tenants/escolas, papéis (RBAC via `hasRole`/`SIDEBAR_SECTIONS`),
assinatura (`pricing-data.ts`), analytics de aquisição (`/admin/analytics`),
governança de IA (`ai-guard.ts`), onboarding (`/onboarding`, `/setup/escola`),
admin (`/admin/*`).

## Não fazer

Não criar tela nova só para "completar" um item da tabela acima. Se um item virar
🤝 Serviço, isso é uma decisão de escopo válida — o plano explicitamente distingue
"software" de "implantação assistida". Um item some da lista de venda ativa (não
comercializado) se ficar **GAP** — nenhum apareceu nesta auditoria.
