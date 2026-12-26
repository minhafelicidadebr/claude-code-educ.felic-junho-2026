# Ações humanas pendentes

Lista do que **só a proprietária (ou alguém da equipe) pode fazer**. O agente não executa estes itens; ele lembra e prepara. Marque `[x]` quando concluir e anote a data.

Atualizada em 23/11/2026.

## Conferências no app

- [ ] **HA1 — Conferir a ficha de usuário em `AdminUsers`** (commit `60a8320`). Logada com a sua conta admin:
  1. abra **Usuários**, edite o **nome** de outra pessoa e salve → deve aparecer **"Nada foi gravado"** (o banco não deixa admin alterar perfil alheio);
  2. troque só o **papel** de uma conta de teste e salve → deve aparecer **"Perfil atualizado"**, e o papel novo deve aparecer ao reabrir a ficha.
  Se algo diferente acontecer, avise o agente com a mensagem exibida (sem e-mail).
- [ ] **HA2 — Leitor de tela, dispositivo físico e movimento reduzido** na demonstração `/demo/sua-semana` (Onda 2): NVDA/VoiceOver, um celular real e a opção "reduzir movimento" do sistema ligada. Zoom 200% já verificado pelo agente (23/11).

## Segurança (H1 e C0)

- [ ] **HA3 — Revisar acessos** ao workspace do Lovable e ao repositório no GitHub; remover quem não precisa (H1 HQ3).
- [ ] **HA4 — Perguntar à equipe** quem desbaniu a conta demo e devolveu o papel depois de 09/07/2026, e quem renomeou o perfil dela (H1 HQ2).
- [ ] **HA5 — Regra para a equipe:** ninguém reexecuta migrations antigas no editor SQL (a `20260529181632` restauraria a senha do repositório).
- [ ] **HA6 — Conferir backup/PITR** do projeto no painel (K3).

## Decisões

- [ ] **HA7 — PB1–PB4 e T5** (exclusão e edição de escolas; trava de troca de escola): ver `docs/security/PA1_T5_DECISOES.md`.
- [ ] **HA8 — Retenção da trilha de auditoria** (LGPD): ver `docs/security/H1_PAUTA_DECISAO.md` §9.
- [ ] **HA9 — PQ2–PQ5** do procedimento de contas (gestor esperando? quem cria contas? Site URL? fluxo de senha?): ver `docs/security/Q4C_PROCEDIMENTO_CRIACAO_CONTA.md`.

## Destravador principal

- [ ] **HA10 — Criar o projeto Supabase de homologação (staging)** seguindo [`HOMOLOGACAO_PASSO_A_PASSO.md`](HOMOLOGACAO_PASSO_A_PASSO.md). Sem ele, H2 segue BLOCKED e nenhuma proposta SQL (C0 etapa 1, D2-B, PA1, T4/T5, trilha de auditoria) pode ser provada nem aplicada.
