# Cohort fundadora — template de registro

> Onda 8 (preparação). `EXTERNAL_ACTIONS.md` #8: escolha e priorização
> da cohort é decisão comercial do founder, não iniciada aqui. Isto é só
> a ESTRUTURA de registro — nenhuma instituição real está listada.
>
> Deliberadamente um documento, não uma tabela no banco: é um artefato
> de planejamento comercial (o founder edita, decide, risca), não algo
> que o produto lê ou escreve em runtime. Se algum dia precisar virar
> dado operacional (ex.: dashboard de pipeline), promover pra uma tabela
> é trabalho de uma onda futura, com decisão explícita — não inventado aqui.

## Campos por candidato

| Campo | O que registrar |
|---|---|
| Instituição | Nome, cidade/estado |
| Segmento | Rede pública/privada, porte (nº de alunos+staff estimado) |
| Champion | Pessoa de contato interna que puxa a adoção (nome, papel, canal) |
| Status do contrato | Prospecção / Conversa iniciada / Proposta enviada / Assinado / Ativo |
| Seats contratados | Alunos + staff, plano (`starter`/`pro`/`rede`) |
| Data-alvo de início | Quando o onboarding deve começar |
| Modo de ativação | Assistido (via `admin_provision_pilot`, Onda 5E) ou autosserviço
  (só depois que checkout self-service estiver ligado — não antes) |
| Riscos conhecidos | Ex.: depende de aprovação de secretaria, época de férias escolares |
| Owner interno | Quem do time acompanha esta conta |

## Antes de qualquer instituição real entrar

1. Confirmar que ela concorda em ser identificada como piloto (consentimento comercial, não é o consentimento LGPD do estudante).
2. Confirmar que o onboarding vai por `SetupEscola.tsx`/Mission Control
   reais — nunca seed sintético reaproveitado com dado real dentro.
3. Se ativação for assistida (sem cobrança automática), usar
   `admin_provision_pilot` (Onda 5E) com motivo registrado — nunca
   simular um pagamento que não aconteceu.
4. Registrar o resultado do ciclo completo (onboarding → primeiro
   resultado → relatório) em `QUALITY_LEDGER.md` — é a prova que faltava
   pro item "1 ciclo completo da cohort" do gate de GA (`RELEASE_GATES.md`).

## Regra

Nenhuma linha deste template deve conter dado real até o founder
autorizar explicitamente a ativação de uma instituição específica.
