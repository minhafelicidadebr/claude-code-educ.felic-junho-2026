# Colégio Aurora — o roteiro por trás dos dados

Tenant de demonstração do Game da Felicidade. Brasília-DF, fundado em 1987,
480 alunos (Fund. II + Médio, 16 turmas), 36 funcionários (24 docentes,
12 administrativo). Todos os nomes são gerados por `faker` com seed fixo
(`20260705`) — nenhuma pessoa real.

Este documento existe para o time comercial contar a história certa na
demo. Os números abaixo nascem dos dados gerados, não são inventados à
parte — rodar `bun run seed:aurora` produz exatamente esta curva.

## O arco dos 12 meses (jul/2025 → jun/2026)

**M1–M2 · Implantação.** Adesão sobe de ~40% para ~65%. O índice de
florescimento da escola começa modesto (~6,1 em 10). Sinal de atenção
específico: a dimensão **Relacionamentos** da turma **8ªB** está
visivelmente abaixo da média da escola — um conflito latente que ainda
ninguém nomeou.

**M3 · Semana de provas.** Emoções Positivas e Vitalidade caem em todo o
Ensino Médio (1ª a 3ª série) — o efeito clássico de período de avaliação.
Três alertas coletivos disparam no painel da coordenação. A 8ªB continua
com Relacionamentos baixo.

**M4–M5 · Intervenção.** A coordenação roda círculos restaurativos na
8ªB junto com uma missão coletiva de gratidão. **Relacionamentos da 8ªB
sobe ~14%** frente ao ponto mais baixo de M3 — esta é a curva que o
vendedor mostra: "isto foi um conflito real de turma, vejam a
intervenção e a recuperação".

**M6 · Férias (dez/jan).** Engajamento despenca para ~20-30% do
potencial de cada aluno — a plataforma não esconde as férias, mostra a
realidade. Streaks são protegidas pelo mecanismo de streak repair (não
há dados de compra de reparo neste seed v1, mas o dado de streak
descontínuo é real e honesto).

**M7–M9 · Retomada + Expedição Ikigai.** O melhor trimestre do ano —
adesão chega a ~78-100% do potencial de cada arquétipo de aluno. A
temporada "Expedição Ikigai" traz uma boss battle escolar contra o
antagonista "Ansiedade do Recreio": **11 das 16 turmas** participam o
suficiente para serem contadas como concluintes.

**M10 · Pré-ENEM.** Estresse sobe especificamente nas turmas de
**3ª série (A e B)** — Emoções Positivas e Vitalidade caem só nelas, não
na escola inteira. Esta especificidade é o argumento de credibilidade:
"o sistema detecta estresse onde ele está, não na média".

**M11–M12 · Consolidação.** A segunda onda COPSOQ (M11, staff) mostra
melhora de ~0,4 desvio exatamente nos 3 fatores que o plano de ação
trabalhou (comunidade, liderança, demandas) — os outros 4 fatores ficam
estáveis, porque "melhora uniforme em tudo pareceria fraude". O
inventário NR-1 termina com **8 dos 9 riscos** psicossociais tratados
(só 1 em backlog). A escola atinge os 7 critérios do nível **Bronze** da
certificação Escola que Floresce™.

## Roteiro comercial (demo de ~12 minutos)

1. **Painel executivo** → mostrar o índice de florescimento subindo ao
   longo do ano.
2. **Zoom na 8ªB** → "isto foi um conflito real de turma — vejam a
   intervenção em M4-M5 e a curva de recuperação de Relacionamentos".
3. **Pré-ENEM (M10)** → "o sistema detecta estresse onde ele está, não
   na média da escola — só as turmas de 3ª série sentem isso".
4. **Inventário NR-1** → "isto é exatamente o que você apresenta a um
   auditor do MTE: 8 de 9 riscos com plano, evidência e trilha de
   auditoria".
5. **Fechar no critério Bronze atingido** → "sua escola pode estar aqui
   em 12 meses".

## O que este seed NÃO inclui (limitações honestas da v1)

- Não cria dados de `streak_repairs` nem `daily_login_bonus` — a queda
  de engajamento em M6 é real nos check-ins, mas o mecanismo de reparo
  de streak não tem uso simulado neste seed.
- `verifiable_credentials.proof_jwt` é um placeholder determinístico,
  **não** uma credencial criptograficamente assinada — não usar como
  exemplo de payload real de produção.
- As 2 dimensões PERMA+V sem coluna própria em `check_ins`
  (Significado/M e Realização/A) não têm série diária — só aparecem via
  `diagnostic_results` (COPSOQ) e nas 40 conversas de IA.
- A "boss battle" é um evento único de escola (o schema `boss_battles`
  não é por turma); a contagem "11 de 16 turmas concluintes" é calculada
  por participação agregada dos alunos de cada turma, não por 16 boss
  battles separadas.
