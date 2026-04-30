# RAG · Matriz Cruzada COPSOQ II × Playbook 2.0 × NR-1 FRPRT

> Tecido conjuntivo entre os 3 frameworks. Esta matriz é a **fonte única de verdade** para qualquer cálculo de driver score, recomendação cruzada ou geração de plano de ação.
> Uso: importar via `src/lib/driver-copsoq-nr1-map.ts` (a ser criado na Fase P2-A).

---

## Estrutura de um nó da matriz

```typescript
interface MatrixNode {
  copsoqSubscaleId: string;       // ex: "exigencias_quantitativas"
  copsoqSubscaleName: string;     // ex: "Exigências quantitativas"
  copsoqDomain: string;           // ex: "Exigências no trabalho"
  invertScale: boolean;           // true para subescalas de recurso (apoio, autonomia, etc.)
  drivers: Array<{
    driverId: number;             // 1-12
    driverName: string;
    weight: number;               // 0-1, soma por driver = 1.0 ao agregar todas as subescalas
  }>;
  frprtNR1: string;               // Fator de Risco Psicossocial Relacionado ao Trabalho
  frprtCategory:
    | 'sobrecarga'
    | 'autonomia'
    | 'relacional'
    | 'reconhecimento'
    | 'organizacao'
    | 'resultado';
  questSuggestion: string;        // ação curta para colaborador
  interventionSuggestion: string; // ação organizacional para gestor
}
```

---

## Matriz completa (26 subescalas COPSOQ II Curta + Média)

### Domínio 1 · Exigências no trabalho

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest (colaborador) | Intervenção (gestor) |
|---|---|---|---|---|---|---|
| Exigências quantitativas | Não | Energia(0.6) Flexibilidade(0.4) | Sobrecarga de trabalho | sobrecarga | "Bloqueio de 2h sem reunião na agenda" | Revisão de carga e redistribuição (30d) |
| Ritmo de trabalho | Não | Energia(0.7) Autonomia(0.3) | Pressão temporal | sobrecarga | "Técnica Pomodoro nas correções" | Buffer de 20% no planejamento (45d) |
| Exigências cognitivas | Não | Aprendizado(0.5) Energia(0.5) | Sobrecarga cognitiva | sobrecarga | "Pausa de 10min a cada bloco de aula" | Materiais de apoio padronizados (60d) |
| Exigências emocionais | Não | Suporte(0.6) Energia(0.4) | Sobrecarga emocional | sobrecarga | "Diário de descompressão semanal" | Supervisão psicossocial mensal (60d) |
| Esconder emoções | Não | Suporte(0.5) Confiança(0.5) | Trabalho emocional | sobrecarga | "Conversar com colega de confiança" | Espaços de fala protegidos (90d) |

### Domínio 2 · Organização do trabalho e conteúdo

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest | Intervenção |
|---|---|---|---|---|---|---|
| Influência no trabalho | **Sim** (recurso) | Autonomia(0.7) Flexibilidade(0.3) | Baixa autonomia | autonomia | "Sugerir 1 melhoria na rotina semanal" | Co-design do calendário (45d) |
| Possibilidades de desenvolvimento | **Sim** | Aprendizado(0.7) Conquista(0.3) | Falta de desenvolvimento | autonomia | "Inscrever-se em 1 trilha do app" | Plano de desenvolvimento individual (90d) |
| Significado do trabalho | **Sim** | Propósito(1.0) | Ausência de sentido | reconhecimento | "Anotar 1 impacto positivo da semana" | Storytelling de ex-alunos em reuniões (30d) |
| Compromisso com o trabalho | **Sim** | Pertencimento(0.5) Propósito(0.5) | Baixo engajamento | reconhecimento | "Compartilhar 1 conquista com a equipe" | Rituais de celebração mensais (45d) |

### Domínio 3 · Relações sociais e liderança

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest | Intervenção |
|---|---|---|---|---|---|---|
| Previsibilidade | **Sim** | Confiança(0.6) Suporte(0.4) | Falta de previsibilidade | organizacao | "Pedir agenda da semana antecipada" | Calendário fixo + comunicado semanal (30d) |
| Recompensas (reconhecimento) | **Sim** | Reconhecimento(0.8) Salário Justo(0.2) | Baixo reconhecimento | reconhecimento | "Reconhecer 1 colega esta semana" | Programa Reconhecimento Mensal (45d) |
| Clareza de papel | **Sim** | Suporte(0.5) Confiança(0.5) | Conflito de papel | organizacao | "Revisar descrição do cargo" | Workshop de clareza de funções (60d) |
| Conflitos de papel | Não | Confiança(0.6) Suporte(0.4) | Conflito de papel | organizacao | "Mapear demandas conflitantes" | Mediação de prioridades pela liderança (45d) |
| Qualidade da liderança | **Sim** | Confiança(0.7) Suporte(0.3) | Liderança inadequada | relacional | "Solicitar 1:1 quinzenal" | Treinamento "Liderança que apoia" (90d) |
| Apoio social superiores | **Sim** | Suporte(1.0) | Baixo apoio social | relacional | "Compartilhar 1 dificuldade no 1:1" | Mentoria reversa direção-equipe (60d) |
| Apoio social colegas | **Sim** | Suporte(0.7) Pertencimento(0.3) | Baixo apoio social | relacional | "Almoço com colega novo da escola" | Grupos de codocência por área (45d) |
| Comunidade social | **Sim** | Pertencimento(1.0) | Isolamento social | relacional | "Participar de 1 evento coletivo" | Café coletivo semanal + rituais (30d) |

### Domínio 4 · Valores no local de trabalho

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest | Intervenção |
|---|---|---|---|---|---|---|
| Confiança vertical | **Sim** | Confiança(1.0) | Baixa confiança | relacional | "Trazer 1 sugestão à direção" | Fórum aberto trimestral (90d) |
| Confiança horizontal | **Sim** | Pertencimento(0.5) Confiança(0.5) | Baixa confiança | relacional | "Conversa franca com colega" | Treinamento de comunicação não-violenta (60d) |
| Justiça e respeito | **Sim** | Inclusão(0.7) Confiança(0.3) | Injustiça organizacional | organizacao | "Reportar 1 prática injusta no canal seguro" | Comitê de ética e revisão de políticas (90d) |

### Domínio 5 · Interface trabalho-indivíduo

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest | Intervenção |
|---|---|---|---|---|---|---|
| Insegurança laboral | Não | Confiança(0.5) Salário Justo(0.5) | Insegurança laboral | organizacao | "Conversar com RH sobre plano de carreira" | Comunicação clara de planos de futuro (45d) |
| Conflito trabalho-família | Não | Flexibilidade(0.7) Suporte(0.3) | Conflito trabalho-família | sobrecarga | "Bloquear 1 noite/semana sem trabalho" | Política de não-resposta após 19h (30d) |

### Domínio 6 · Saúde e bem-estar (resultados)

| Subescala | Inverter? | Drivers (peso) | FRPRT NR-1 | Categoria | Quest | Intervenção |
|---|---|---|---|---|---|---|
| Satisfação no trabalho | **Sim** | Conquista(0.4) Propósito(0.4) Reconhecimento(0.2) | (resultado) | resultado | (acompanhamento) | (acompanhamento) |
| Saúde geral | **Sim** | Energia(1.0) | (resultado) | resultado | "Check-up anual + atividade física" | Programa de saúde ocupacional (90d) |
| Burnout | Não | Energia(1.0) | Burnout | sobrecarga | "Respiração 4-4-6 + buscar SESMT" | Avaliação clínica + redução de carga (imediato) |
| Stress | Não | Energia(1.0) | Estresse crônico | sobrecarga | "Prática de mindfulness diária" | Programa de gestão de estresse (60d) |
| Sintomas depressivos | Não | Energia(0.6) Suporte(0.4) | (sinal de alerta) | resultado | **CVV 188** + apoio profissional | Encaminhamento ao médico do trabalho (imediato) |

---

## Regras de cálculo

### 1. Score por subescala (0-100)
```
score_subescala = (média_likert / 5) × 100
se invertScale: score_subescala = 100 - score_subescala
```

### 2. Tercil
```
🟢 Verde   : 1.00 ≤ média ≤ 2.33
🟡 Amarelo : 2.34 ≤ média ≤ 3.66
🔴 Vermelho: 3.67 ≤ média ≤ 5.00
```
(Para subescalas de recurso, inverter os tercis: 🟢 = média alta, 🔴 = média baixa.)

### 3. Score por driver Playbook (0-100)
```
Para cada driver d:
  numerador   = Σ (score_subescala_i × weight_i,d)  para toda subescala i que mapeia para d
  denominador = Σ (weight_i,d) para toda subescala i que mapeia para d
  driver_score_d = numerador / denominador
```

### 4. Score global de bem-estar (CWI — Composite Wellbeing Index)
```
CWI = média ponderada dos 12 driver_scores
Pesos sugeridos: todos 1/12 (igual)
Ajustável por configuração da organização
```

### 5. Mapeamento para Inventário de Risco NR-1
```
Para cada subescala com média ≥ 3.67 (vermelho) E categoria ≠ resultado:
  criar item no risk_inventory com:
    - copsoqSubscale: <id>
    - frprtNR1: <FRPRT NR-1>
    - severidade: f(magnitude do score)
    - probabilidade: f(% de respondentes em vermelho)
    - nivelRisco: matriz 5×5
    - intervencao: <Intervenção sugerida>
    - motorGRO: 3 (Transformar)
```

---

## Restrições de uso (LGPD)

- **N≥5**: nunca exibir score agregado de subgrupo com menos de 5 respondentes.
- **Anonimização**: nunca vincular resposta individual a nome/cargo identificável.
- **Consentimento**: registrar `consent_records` antes de qualquer aplicação.
- **Direito ao esquecimento**: respeitar `lgpd_anonymize_user`.

---

**Versão**: 1.0 · 2026-04-30 · Comitê Interdisciplinar
