// ============================================
// ACADEMIA DA FELICIDADE - COURSE DATA
// Conteúdo educacional completo baseado em PERMA+V
// Vídeos TED Talks validados com fontes científicas
// Design Instrucional Premium com Narrativa Científica
// ============================================

export type ContentType = 'VIDEO' | 'ARTICLE' | 'QUIZ' | 'EXERCISE' | 'REFLECTION';
export type PillarType = 'P' | 'E' | 'R' | 'M' | 'A' | 'V' | 'FOUNDATION';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  source?: string; // Citação da fonte científica
}

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  description: string;
  duration: string;
  xpReward: number;
  videoUrl?: string;
  articleContent?: string;
  quizQuestions?: QuizQuestion[];
  exerciseInstructions?: string;
  reflectionPrompts?: string[];
  scientificSource?: string; // Fonte científica para rastreabilidade
}

export interface Module {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  pillar: PillarType;
  icon: string;
  coverGradient: string;
  contents: ContentItem[];
  unlockAfter?: string;
  xpTotal: number;
  estimatedTime: string;
}

export interface Course {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  pillar: PillarType;
  icon: string;
  modules: Module[];
  totalXp: number;
  totalTime: string;
  difficulty: 'INICIANTE' | 'INTERMEDIÁRIO' | 'AVANÇADO';
  featured?: boolean;
}

// ============================================
// PILLAR CONFIGURATION
// ============================================
export const PILLAR_CONFIG: Record<PillarType, {
  name: string;
  fullName: string;
  description: string;
  color: string;
  bgColor: string;
  gradient: string;
  icon: string;
}> = {
  FOUNDATION: {
    name: 'Fundamentos',
    fullName: 'Fundamentos da Ciência da Felicidade',
    description: 'Base teórica sobre psicologia positiva e bem-estar',
    color: 'text-slate-400',
    bgColor: 'bg-slate-500/10',
    gradient: 'from-slate-600 to-slate-800',
    icon: 'BookOpen'
  },
  P: {
    name: 'Emoções Positivas',
    fullName: 'Positive Emotions - Emoções Positivas',
    description: 'Cultive alegria, gratidão, esperança e outras emoções que expandem sua mente',
    color: 'text-perma-p',
    bgColor: 'bg-perma-p/10',
    gradient: 'from-yellow-500 to-amber-600',
    icon: 'Sun'
  },
  E: {
    name: 'Engajamento',
    fullName: 'Engagement - Engajamento e Flow',
    description: 'Descubra atividades que te absorvem completamente e entre no estado de flow',
    color: 'text-perma-e',
    bgColor: 'bg-perma-e/10',
    gradient: 'from-orange-500 to-red-500',
    icon: 'Zap'
  },
  R: {
    name: 'Relacionamentos',
    fullName: 'Relationships - Relacionamentos Positivos',
    description: 'Construa conexões profundas e significativas que nutrem seu bem-estar',
    color: 'text-perma-r',
    bgColor: 'bg-perma-r/10',
    gradient: 'from-rose-500 to-pink-600',
    icon: 'Heart'
  },
  M: {
    name: 'Significado',
    fullName: 'Meaning - Propósito e Significado',
    description: 'Encontre sentido maior conectando-se a algo além de você mesmo',
    color: 'text-perma-m',
    bgColor: 'bg-perma-m/10',
    gradient: 'from-emerald-500 to-teal-600',
    icon: 'Compass'
  },
  A: {
    name: 'Realização',
    fullName: 'Accomplishment - Realização e Conquistas',
    description: 'Estabeleça e alcance metas que tragam senso de competência e maestria',
    color: 'text-perma-a',
    bgColor: 'bg-perma-a/10',
    gradient: 'from-blue-500 to-indigo-600',
    icon: 'Trophy'
  },
  V: {
    name: 'Vitalidade',
    fullName: 'Vitality - Saúde e Vitalidade',
    description: 'Cuide do corpo para potencializar a mente através de sono, exercício e nutrição',
    color: 'text-perma-v',
    bgColor: 'bg-perma-v/10',
    gradient: 'from-green-500 to-lime-500',
    icon: 'Activity'
  }
};

// ============================================
// COURSE 1: FUNDAMENTOS DA FELICIDADE
// Baseado nos "Pais Fundadores" da Psicologia Positiva
// ============================================
const COURSE_FOUNDATIONS: Course = {
  id: 'foundations',
  title: 'Fundamentos da Ciência da Felicidade',
  subtitle: 'A Nova Era da Psicologia Positiva',
  description: 'Descubra o que a ciência realmente sabe sobre felicidade através das palestras TED dos maiores pesquisadores do mundo. Conheça Martin Seligman, Mihaly Csikszentmihalyi, Dan Gilbert e os dados do maior estudo sobre felicidade já realizado.',
  pillar: 'FOUNDATION',
  icon: 'BookOpen',
  difficulty: 'INICIANTE',
  featured: true,
  totalXp: 2500,
  totalTime: '4h 30min',
  modules: [
    {
      id: 'found-m1',
      title: 'A Nova Era da Psicologia Positiva',
      subtitle: 'Martin Seligman e a Revolução Científica',
      description: 'O fundador da Psicologia Positiva apresenta os três caminhos para a felicidade e por que a psicologia precisava mudar seu foco de doenças para o florescimento humano.',
      pillar: 'FOUNDATION',
      icon: 'Lightbulb',
      coverGradient: 'from-purple-600 to-indigo-700',
      xpTotal: 400,
      estimatedTime: '45 min',
      contents: [
        {
          id: 'found-m1-c1',
          type: 'VIDEO',
          title: 'Martin Seligman: A Nova Era da Psicologia Positiva',
          description: 'O fundador do movimento explica por que a psicologia passou 60 anos focada apenas na doença e como podemos viver vidas mais plenas.',
          duration: '24 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=9FBxfd7DL3E',
          scientificSource: 'TED2004 - Martin Seligman, University of Pennsylvania'
        },
        {
          id: 'found-m1-c2',
          type: 'ARTICLE',
          title: 'Os Três Caminhos Para a Felicidade',
          description: 'Seligman propõe que existem três rotas distintas para uma vida satisfatória. Descubra qual é mais poderosa.',
          duration: '8 min',
          xpReward: 50,
          scientificSource: 'Seligman, M. E. P. (2011). Flourish: A Visionary New Understanding of Happiness and Well-being',
          articleContent: `# Os Três Caminhos Para a Felicidade Segundo Martin Seligman

Martin Seligman, considerado o pai da Psicologia Positiva, revolucionou nossa compreensão do bem-estar ao identificar três caminhos distintos para a felicidade.

## 🌟 A Vida Agradável (Pleasant Life)

O primeiro caminho foca em **maximizar emoções positivas e prazer**:
- Buscar experiências prazerosas
- Cultivar alegria, gratidão e contentamento
- Aproveitar os prazeres sensoriais

**Limitação científica:** Pesquisas mostram que este caminho tem a menor correlação com satisfação de vida a longo prazo (Seligman et al., 2005).

## 🎯 A Vida Engajada (Engaged Life)

O segundo caminho envolve o **estado de Flow** (Csikszentmihalyi, 1990):
- Usar suas "Forças de Assinatura" (Signature Strengths)
- Estar completamente absorvido em atividades desafiadoras
- Perder a noção do tempo fazendo o que ama

**Descoberta chave:** O engajamento através das forças pessoais prediz bem-estar mais fortemente que o prazer.

## 💫 A Vida Significativa (Meaningful Life)

O terceiro e mais poderoso caminho:
- Colocar suas forças a serviço de algo maior que você
- Pertencer a instituições positivas (família, comunidade, causas)
- Criar legado e impacto

> "A vida plena é aquela que usa as suas forças de assinatura a serviço de algo maior que você mesmo." — Martin Seligman

## A Descoberta Crucial

Pesquisas com milhares de participantes revelaram:
- **Prazer isolado** tem pouca correlação com satisfação de vida
- **Engajamento + Significado** são os pilares robustos do florescimento
- A combinação dos três maximiza o bem-estar

**Fonte:** Seligman, M. E. P., Rashid, T., & Parks, A. C. (2006). Positive Psychotherapy. American Psychologist, 61(8), 774-788.`
        },
        {
          id: 'found-m1-c3',
          type: 'EXERCISE',
          title: 'Identifique Suas Forças de Assinatura',
          description: 'Exercício baseado na pesquisa de Seligman para descobrir suas principais forças de caráter.',
          duration: '15 min',
          xpReward: 70,
          scientificSource: 'VIA Character Strengths Survey - Peterson & Seligman (2004)',
          exerciseInstructions: `## Descobrindo Suas Forças de Assinatura

**Base Científica:** Martin Seligman e Christopher Peterson identificaram 24 forças de caráter universais. Pesquisas mostram que usar suas "Forças de Assinatura" (as 3-5 principais) aumenta significativamente o bem-estar.

### Parte 1: Identificação Rápida

Para cada pergunta, reflita honestamente:

**1. Quando você perde a noção do tempo fazendo algo, o que está fazendo?**
_________________________________

**2. O que as pessoas frequentemente elogiam em você?**
_________________________________

**3. O que você fazia naturalmente bem quando criança?**
_________________________________

**4. O que energiza você em vez de drenar sua energia?**
_________________________________

---

### Parte 2: Mapeamento de Forças

Baseado nas suas respostas, identifique 3 possíveis Forças de Assinatura:

| Força 1 | Força 2 | Força 3 |
|---------|---------|---------|
| _______ | _______ | _______ |

---

### Parte 3: Plano de Uso

Escolha UMA força e responda:

**Esta semana, como posso usar esta força de uma forma NOVA?**
_________________________________

**Onde posso aplicá-la a serviço de algo maior que eu?**
_________________________________

---

**📚 Próximo Passo:** Complete o teste VIA Character Strengths (gratuito) em viacharacter.org para validar cientificamente suas forças.

> "A vida boa consiste em usar suas forças todos os dias para produzir felicidade autêntica e gratificação abundante." — Seligman (2002)`
        },
        {
          id: 'found-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Fundamentos da Psicologia Positiva',
          description: 'Verifique seu entendimento sobre os conceitos de Martin Seligman.',
          duration: '7 min',
          xpReward: 60,
          quizQuestions: [
            {
              id: 'fp-q1',
              question: 'Segundo Seligman, qual caminho tem a MENOR correlação com satisfação de vida a longo prazo?',
              options: [
                'A Vida Engajada (Flow)',
                'A Vida Agradável (Prazer)',
                'A Vida Significativa (Propósito)',
                'Todos têm correlação igual'
              ],
              correctIndex: 1,
              explanation: 'Seligman descobriu que a busca pelo prazer (hedonismo) isoladamente tem pouca correlação com satisfação de vida duradoura.',
              source: 'Seligman, M. E. P. (2002). Authentic Happiness'
            },
            {
              id: 'fp-q2',
              question: 'O que são "Forças de Assinatura" (Signature Strengths)?',
              options: [
                'Habilidades técnicas aprendidas na escola',
                'Características de personalidade que você usa naturalmente e que te energizam',
                'Talentos artísticos inatos',
                'Competências profissionais desenvolvidas no trabalho'
              ],
              correctIndex: 1,
              explanation: 'Forças de Assinatura são traços positivos de caráter que você usa naturalmente, que te energizam quando usadas e que refletem quem você realmente é.',
              source: 'Peterson, C., & Seligman, M. E. P. (2004). Character Strengths and Virtues'
            },
            {
              id: 'fp-q3',
              question: 'Por que Seligman critica a psicologia tradicional?',
              options: [
                'Porque ela é muito cara',
                'Porque focou 60 anos apenas na doença e negligenciou o florescimento',
                'Porque usa medicamentos demais',
                'Porque não é baseada em ciência'
              ],
              correctIndex: 1,
              explanation: 'Seligman argumenta que a psicologia deveria ser tão preocupada com a força quanto com a fraqueza, construindo as melhores coisas da vida além de reparar as piores.',
              source: 'TED Talk 2004 - Martin Seligman'
            }
          ]
        },
        {
          id: 'found-m1-c5',
          type: 'REFLECTION',
          title: 'Reflexão: Seu Caminho Atual',
          description: 'Avalie qual dos três caminhos você tem priorizado na sua vida.',
          duration: '10 min',
          xpReward: 40,
          reflectionPrompts: [
            'Dos três caminhos (Prazer, Engajamento, Significado), qual você tem priorizado ultimamente? Por quê?',
            'Onde você poderia colocar suas forças a serviço de algo maior que você mesmo?',
            'Como seria sua vida daqui a 5 anos se você investisse mais no caminho do Significado?'
          ]
        }
      ]
    },
    {
      id: 'found-m2',
      title: 'Flow: O Segredo da Felicidade',
      subtitle: 'Mihaly Csikszentmihalyi e a Experiência Ótima',
      description: 'O descobridor do estado de Flow explica por que as pessoas mais felizes são aquelas que conseguem se perder completamente no que fazem.',
      pillar: 'FOUNDATION',
      icon: 'Zap',
      coverGradient: 'from-orange-500 to-red-600',
      xpTotal: 420,
      estimatedTime: '50 min',
      contents: [
        {
          id: 'found-m2-c1',
          type: 'VIDEO',
          title: 'Mihaly Csikszentmihalyi: Flow, o Segredo da Felicidade',
          description: 'O psicólogo que estudou milhares de pessoas criativas revela o estado mental onde a existência se torna mágica.',
          duration: '19 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=fXIeFJCqsPs',
          scientificSource: 'TED2004 - Mihaly Csikszentmihalyi, Claremont Graduate University'
        },
        {
          id: 'found-m2-c2',
          type: 'ARTICLE',
          title: 'A Neurociência do Flow',
          description: 'Por que o sistema nervoso só processa 110 bits por segundo e como isso explica a perda do "eu" no Flow.',
          duration: '10 min',
          xpReward: 55,
          scientificSource: 'Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience',
          articleContent: `# A Neurociência do Estado de Flow

Mihaly Csikszentmihalyi (pronuncia-se "tchik-sent-mi-rai") passou décadas estudando quando as pessoas se sentem mais vivas. A resposta surpreendeu até ele.

## 🧠 O Limite de 110 Bits

O sistema nervoso humano não consegue processar mais de **110 bits de informação por segundo**. Para contexto:
- Ouvir e compreender uma pessoa falando = ~60 bits/segundo
- Por isso é difícil ouvir duas pessoas ao mesmo tempo

### O Que Acontece no Flow:

Quando você está em Flow, **toda** essa capacidade de 110 bits está sendo usada na tarefa. Resultado:
- Não sobra capacidade para processar o "eu"
- A autoconsciência desaparece
- O tempo se distorce
- A existência se torna puramente experiência

> "Você está num estado de êxtase a tal ponto que sente que quase não existe. Minha mão parece não pertencer a mim. Eu apenas sento lá e assisto em um estado de admiração." — Compositor entrevistado por Csikszentmihalyi

## ⚖️ O Equilíbrio Mágico

Flow ocorre no equilíbrio exato entre **desafio** e **habilidade**:

| Situação | Estado |
|----------|--------|
| Desafio alto + Habilidade baixa | **Ansiedade** |
| Desafio baixo + Habilidade alta | **Tédio** |
| Desafio alto + Habilidade alta | **FLOW** ✨ |
| Desafio baixo + Habilidade baixa | **Apatia** |

## 💰 O Paradoxo do Dinheiro

Csikszentmihalyi descobriu que:
- O dinheiro **não compra felicidade** acima de um nível básico de segurança
- A falta dele traz miséria, mas o excesso não garante bem-estar
- As experiências de Flow são **gratuitas** e disponíveis a todos

## 📊 Onde Encontramos Flow?

Pesquisas mostram que Flow acontece mais frequentemente em:
1. Trabalho desafiador (não rotineiro)
2. Hobbies que exigem habilidade
3. Esportes e atividades físicas
4. Criação artística
5. Conversas profundas

**O Paradoxo:** Pessoas relatam mais Flow no trabalho do que no lazer passivo (TV), mas quando perguntadas onde preferem estar, dizem "em casa relaxando".

> "Buscamos o que é fácil, não o que nos faz florescer." — Csikszentmihalyi

**Fonte:** Csikszentmihalyi, M. (1997). Finding Flow: The Psychology of Engagement with Everyday Life`
        },
        {
          id: 'found-m2-c3',
          type: 'EXERCISE',
          title: 'Mapeando Suas Experiências de Flow',
          description: 'Identifique atividades e condições que te colocam no estado de experiência ótima.',
          duration: '12 min',
          xpReward: 65,
          exerciseInstructions: `## Protocolo de Mapeamento de Flow

**Base Científica:** Csikszentmihalyi usou o método ESM (Experience Sampling Method) para estudar quando as pessoas entram em Flow. Vamos aplicar uma versão simplificada.

### Parte 1: Identificação de Experiências

Pense nas últimas 2 semanas. Liste 3 momentos em que você estava tão absorvido que **perdeu a noção do tempo**:

**Momento 1:**
- Atividade: _______________________
- Duração estimada: _______________________
- Desafio envolvido: _______________________

**Momento 2:**
- Atividade: _______________________
- Duração estimada: _______________________
- Desafio envolvido: _______________________

**Momento 3:**
- Atividade: _______________________
- Duração estimada: _______________________
- Desafio envolvido: _______________________

---

### Parte 2: Análise de Padrões

O que essas 3 atividades têm em **comum**?
_________________________________

Qual **habilidade** você estava usando em todas elas?
_________________________________

---

### Parte 3: O Gráfico Desafio × Habilidade

Para sua atividade principal (trabalho/estudo), marque:

⬜ **Apatia** - Desafio baixo, não uso minhas habilidades
⬜ **Tédio** - Muito fácil para minhas capacidades
⬜ **Flow** - Desafiador, mas consigo dar conta
⬜ **Ansiedade** - Além das minhas capacidades atuais

---

### Parte 4: Plano de Ação

Se você está em **Tédio**: Como aumentar o desafio?
_________________________________

Se você está em **Ansiedade**: Como desenvolver a habilidade necessária?
_________________________________

**Compromisso desta semana:**
"Vou criar uma oportunidade de Flow fazendo: _______________________"`
        },
        {
          id: 'found-m2-c4',
          type: 'QUIZ',
          title: 'Teste: Compreensão do Flow',
          description: 'Verifique seu entendimento sobre o estado de experiência ótima.',
          duration: '6 min',
          xpReward: 55,
          quizQuestions: [
            {
              id: 'flow-q1',
              question: 'Por que a autoconsciência desaparece durante o Flow?',
              options: [
                'Porque o cérebro desliga temporariamente',
                'Porque toda capacidade de processamento (110 bits/s) é usada na tarefa',
                'Porque a pessoa fica em transe hipnótico',
                'Porque o Flow é uma forma de meditação'
              ],
              correctIndex: 1,
              explanation: 'O sistema nervoso tem capacidade limitada de processamento. Durante o Flow, toda essa capacidade é direcionada à tarefa, não sobrando "espaço" para processar o eu.',
              source: 'Csikszentmihalyi, M. (1990). Flow'
            },
            {
              id: 'flow-q2',
              question: 'O que caracteriza o "sweet spot" do Flow?',
              options: [
                'Relaxamento total sem nenhum esforço',
                'Equilíbrio entre desafio alto e habilidade alta',
                'Prazer sensorial intenso',
                'Competição com outras pessoas'
              ],
              correctIndex: 1,
              explanation: 'Flow ocorre quando o desafio está levemente acima da sua habilidade atual - nem tão fácil (tédio) nem impossível (ansiedade).',
              source: 'Csikszentmihalyi, M. (1997). Finding Flow'
            },
            {
              id: 'flow-q3',
              question: 'Segundo Csikszentmihalyi, qual a relação entre dinheiro e felicidade?',
              options: [
                'Mais dinheiro sempre significa mais felicidade',
                'Dinheiro não importa absolutamente nada',
                'A falta traz miséria, mas o excesso não garante bem-estar',
                'Apenas pessoas ricas conseguem entrar em Flow'
              ],
              correctIndex: 2,
              explanation: 'Csikszentmihalyi descobriu que o dinheiro não compra felicidade acima de um nível básico de segurança. As experiências de Flow são gratuitas.',
              source: 'TED Talk 2004 - Csikszentmihalyi'
            }
          ]
        }
      ]
    },
    {
      id: 'found-m3',
      title: 'O Maior Estudo Sobre Felicidade',
      subtitle: 'Lições de 85 Anos de Pesquisa em Harvard',
      description: 'Robert Waldinger apresenta as conclusões definitivas do estudo que acompanhou vidas por quase um século: o que realmente faz uma vida boa?',
      pillar: 'FOUNDATION',
      icon: 'Heart',
      coverGradient: 'from-rose-500 to-pink-600',
      xpTotal: 400,
      estimatedTime: '45 min',
      contents: [
        {
          id: 'found-m3-c1',
          type: 'VIDEO',
          title: 'Robert Waldinger: O Que Faz Uma Vida Boa?',
          description: 'O diretor do Estudo de Harvard revela a conclusão empírica de 85 anos: bons relacionamentos nos mantêm mais felizes e saudáveis.',
          duration: '13 min',
          xpReward: 75,
          videoUrl: 'https://www.youtube.com/watch?v=8KkKuTCFvzI',
          scientificSource: 'TED2015 - Robert Waldinger, Harvard Study of Adult Development'
        },
        {
          id: 'found-m3-c2',
          type: 'ARTICLE',
          title: 'As 3 Grandes Lições do Estudo de Harvard',
          description: 'O que 724 homens acompanhados por 85 anos nos ensinaram sobre felicidade, saúde e longevidade.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Vaillant, G. E. (2012). Triumphs of Experience: The Men of the Harvard Grant Study',
          articleContent: `# As 3 Grandes Lições do Estudo de Harvard Sobre Felicidade

O **Harvard Study of Adult Development** é o estudo longitudinal mais longo da história. Iniciado em 1938, acompanhou 724 homens (e posteriormente suas esposas e descendentes) por mais de 85 anos.

## 📊 Os Dados São Inequívocos

> "A mensagem mais clara que tiramos deste estudo de 75 anos é esta: **Bons relacionamentos nos mantêm mais felizes e mais saudáveis. Ponto final.**" — Robert Waldinger

---

## Lição #1: Conexões Sociais São Vitais

**Descoberta:** Pessoas com fortes laços sociais:
- Vivem mais
- Têm melhor saúde física
- Experimentam maior bem-estar psicológico

**Alerta:** A solidão é **tóxica**:
- Pessoas solitárias têm declínio de saúde mais cedo
- A função cerebral diminui mais rapidamente
- O risco de morte prematura aumenta significativamente

> Solidão é tão prejudicial quanto fumar 15 cigarros por dia.

---

## Lição #2: Qualidade > Quantidade

**Descoberta:** Não é o número de amigos ou se você está casado que importa. É a **qualidade** dos relacionamentos próximos.

**Dados concretos:**
- Pessoas em relacionamentos conflituosos tinham saúde pior aos 80 anos
- Pessoas em casamentos felizes aos 50 tinham a melhor saúde aos 80
- Relacionamentos calorosos são **protetores**

---

## Lição #3: Relacionamentos Protegem o Cérebro

**Descoberta surpreendente:** Bons relacionamentos protegem não apenas o corpo, mas também a **memória**:
- Pessoas de 80+ anos em relacionamentos de confiança mantinham memórias mais nítidas
- Aquelas em relacionamentos onde "não podiam contar com o parceiro" experimentavam declínio cognitivo mais precoce

---

## 🎯 O Que Isso Significa Para Você?

Os homens mais felizes do estudo aos 80 anos não eram os mais ricos, famosos ou realizados profissionalmente.

Eram aqueles que, aos 50, haviam **investido ativamente** em seus relacionamentos.

> "As pessoas mais felizes aos 80 foram as que aos 50 investiram ativamente em seus relacionamentos." — Robert Waldinger

**Fonte:** Waldinger, R. J., & Schulz, M. S. (2023). The Good Life: Lessons from the World's Longest Scientific Study of Happiness`
        },
        {
          id: 'found-m3-c3',
          type: 'EXERCISE',
          title: 'Auditoria de Relacionamentos',
          description: 'Avalie a qualidade das suas conexões principais usando critérios do estudo de Harvard.',
          duration: '15 min',
          xpReward: 70,
          exerciseInstructions: `## Auditoria de Relacionamentos (Baseada no Estudo de Harvard)

O estudo mostrou que a **qualidade** dos relacionamentos importa mais que a quantidade. Use este exercício para avaliar suas conexões.

### Parte 1: Seus 5 Relacionamentos Mais Próximos

Liste as 5 pessoas com quem você passa mais tempo:

1. _______________
2. _______________
3. _______________
4. _______________
5. _______________

---

### Parte 2: Avaliação de Qualidade (1-5)

Para CADA pessoa, responda honestamente:

**Pessoa 1: _______________**
- Posso contar com ela em tempos difíceis? ___/5
- Posso ser eu mesmo(a) sem julgamento? ___/5
- As interações são mais positivas que negativas? ___/5
- Há reciprocidade (dou e recebo)? ___/5
- **Total:** ___/20

[Repita para cada pessoa]

---

### Parte 3: Análise

**Relacionamentos mais fortes (15+):** _______________

**Relacionamentos que precisam de atenção (<10):** _______________

---

### Parte 4: Ação Concreta

Escolha UM relacionamento importante que você quer fortalecer:
_______________

Uma ação específica que farei esta semana:
_______________

**Lembre-se:** Pesquisas mostram que pequenos gestos consistentes (não grandes eventos raros) constroem relacionamentos fortes.

> "Não é o número de amigos, é se você tem alguém com quem contar quando precisar." — Waldinger`
        },
        {
          id: 'found-m3-c4',
          type: 'QUIZ',
          title: 'Teste: Ciência dos Relacionamentos',
          description: 'Verifique seu entendimento sobre as descobertas do Estudo de Harvard.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'harv-q1',
              question: 'Qual foi a principal conclusão do Estudo de Harvard após 85 anos?',
              options: [
                'Pessoas ricas são mais felizes',
                'Bons relacionamentos nos mantêm felizes e saudáveis',
                'O sucesso profissional é o que mais importa',
                'A genética determina a felicidade'
              ],
              correctIndex: 1,
              explanation: 'A mensagem mais clara do estudo é que bons relacionamentos são o maior preditor de felicidade e saúde.',
              source: 'Waldinger, R. J. - TED 2015'
            },
            {
              id: 'harv-q2',
              question: 'Segundo o estudo, qual aspecto dos relacionamentos importa mais?',
              options: [
                'A quantidade de amigos',
                'Se a pessoa é casada ou solteira',
                'A qualidade das conexões próximas',
                'O status social dos amigos'
              ],
              correctIndex: 2,
              explanation: 'Não é o número de amigos ou o estado civil que importa, mas a qualidade dos relacionamentos - se você pode contar com a pessoa.',
              source: 'Harvard Study of Adult Development'
            }
          ]
        }
      ]
    },
    {
      id: 'found-m4',
      title: 'A Felicidade Sintética',
      subtitle: 'Dan Gilbert e o Sistema Imunológico Psicológico',
      description: 'O psicólogo de Harvard revela que temos a capacidade de criar felicidade mesmo quando não conseguimos o que queremos - e essa felicidade é tão real quanto a outra.',
      pillar: 'FOUNDATION',
      icon: 'Brain',
      coverGradient: 'from-cyan-500 to-blue-600',
      xpTotal: 380,
      estimatedTime: '42 min',
      contents: [
        {
          id: 'found-m4-c1',
          type: 'VIDEO',
          title: 'Dan Gilbert: A Surpreendente Ciência da Felicidade',
          description: 'Você não precisa conseguir tudo que quer para ser feliz. Gilbert explica por que nosso "sistema imunológico psicológico" pode criar bem-estar real.',
          duration: '21 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=LTO_dZUvbJA',
          scientificSource: 'TED2004 - Dan Gilbert, Harvard University'
        },
        {
          id: 'found-m4-c2',
          type: 'ARTICLE',
          title: 'Felicidade Natural vs Felicidade Sintética',
          description: 'Por que a sociedade desvaloriza a felicidade que criamos - e por que está errada.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Gilbert, D. (2006). Stumbling on Happiness',
          articleContent: `# Felicidade Natural vs Felicidade Sintética

Dan Gilbert, psicólogo de Harvard, desafia uma das crenças mais arraigadas da nossa cultura: que precisamos conseguir o que queremos para sermos felizes.

## 🧬 O Sistema Imunológico Psicológico

Assim como temos um sistema imunológico físico que nos protege de doenças, temos um **sistema imunológico psicológico** que nos protege de sofrimento prolongado.

Este sistema é capaz de criar **felicidade sintética** - a felicidade que fabricamos quando não obtemos o que desejávamos.

## A Grande Descoberta

Gilbert e equipe demonstraram em múltiplos estudos:

> "A felicidade sintética é neurobiologicamente **tão real** quanto a felicidade natural."

Não é ilusão. Não é consolo. É felicidade genuína.

---

## O Viés de Impacto

Somos péssimos em prever como nos sentiremos no futuro (**affective forecasting**):

- Superestimamos a **duração** do sofrimento
- Superestimamos a **intensidade** do impacto
- Subestimamos nossa capacidade de adaptação

**Exemplo:** Pessoas acreditam que ficarão devastadas por anos se perderem o emprego. Na realidade, a maioria se adapta em meses.

---

## O Paradoxo da Liberdade

**Descoberta contraintuitiva:** A liberdade de escolha é **inimiga** da felicidade sintética.

Quando você pode mudar de decisão:
- Fica eternamente questionando
- Nunca se compromete de verdade
- O sistema imunológico psicológico não "fecha o caso"

Quando você está "preso" a uma decisão:
- O sistema imunológico psicológico entra em ação
- Você encontra razões para amar o que tem
- A satisfação aumenta

> "O sistema imunológico psicológico funciona melhor quando não temos opção de escapar." — Dan Gilbert

---

## O Preconceito Cultural

Nossa sociedade trata a felicidade sintética como "inferior" - consolação para perdedores.

**Mas a ciência mostra:**
- Ganhadores de loteria e paraplégicos têm níveis similares de felicidade 1 ano depois do evento
- Liberdade excessiva de escolha reduz satisfação
- "Contentamento" não é resignação - é sabedoria

**Fonte:** Gilbert, D. T., & Ebert, J. E. J. (2002). Decisions and revisions: The affective forecasting of changeable outcomes. Journal of Personality and Social Psychology, 82(4), 503-514.`
        },
        {
          id: 'found-m4-c3',
          type: 'REFLECTION',
          title: 'Reflexão: Suas Previsões Emocionais',
          description: 'Analise situações onde você superestimou o impacto emocional negativo de eventos.',
          duration: '10 min',
          xpReward: 45,
          reflectionPrompts: [
            'Pense em algo que você muito temeu que acontecesse e aconteceu. Foi tão devastador quanto você previu? Por quanto tempo durou o impacto?',
            'Você consegue identificar algo que "não deu certo" na sua vida mas que hoje você vê como positivo?',
            'Como seria sua vida se você confiasse mais na sua capacidade de se adaptar a resultados inesperados?'
          ]
        },
        {
          id: 'found-m4-c4',
          type: 'QUIZ',
          title: 'Teste: Psicologia da Felicidade Sintética',
          description: 'Verifique seu entendimento sobre as descobertas de Dan Gilbert.',
          duration: '5 min',
          xpReward: 45,
          quizQuestions: [
            {
              id: 'dg-q1',
              question: 'O que é "felicidade sintética" segundo Dan Gilbert?',
              options: [
                'Felicidade falsa ou de consolo',
                'Felicidade criada por drogas ou substâncias',
                'Felicidade genuína que criamos quando não conseguimos o que queríamos',
                'Felicidade superficial das redes sociais'
              ],
              correctIndex: 2,
              explanation: 'A felicidade sintética é real e genuína - é a felicidade que nosso sistema imunológico psicológico cria quando não obtemos o resultado desejado.',
              source: 'Gilbert, D. (2006). Stumbling on Happiness'
            },
            {
              id: 'dg-q2',
              question: 'Por que a liberdade de escolha pode ser inimiga da felicidade?',
              options: [
                'Porque escolher é cansativo',
                'Porque quando podemos mudar de decisão, nunca nos comprometemos de verdade',
                'Porque ter opções é estressante',
                'Porque liberdade não existe de verdade'
              ],
              correctIndex: 1,
              explanation: 'Quando podemos reverter decisões, o sistema imunológico psicológico não "fecha o caso" e não cria satisfação com o que temos.',
              source: 'Gilbert & Ebert (2002). Decisions and revisions'
            }
          ]
        }
      ]
    },
    {
      id: 'found-m5',
      title: 'Viktor Frankl e a Busca por Sentido',
      subtitle: 'Como Encontrar Significado em Qualquer Circunstância',
      description: 'O legado do psiquiatra que sobreviveu a Auschwitz e provou que encontrar sentido é essencial até nas piores circunstâncias humanas.',
      pillar: 'FOUNDATION',
      icon: 'Compass',
      coverGradient: 'from-emerald-500 to-teal-600',
      xpTotal: 350,
      estimatedTime: '38 min',
      contents: [
        {
          id: 'found-m5-c1',
          type: 'VIDEO',
          title: 'O Legado de Viktor Frankl',
          description: 'Como um sobrevivente do Holocausto revolucionou a psicologia com a Logoterapia - a terapia do sentido.',
          duration: '15 min',
          xpReward: 70,
          videoUrl: 'https://www.youtube.com/watch?v=fD1512_XJEw',
          scientificSource: 'Frankl, V. E. (1946). Em Busca de Sentido'
        },
        {
          id: 'found-m5-c2',
          type: 'ARTICLE',
          title: 'Os 3 Caminhos para o Sentido',
          description: 'Frankl identificou três fontes universais de significado acessíveis a qualquer pessoa.',
          duration: '10 min',
          xpReward: 55,
          scientificSource: 'Frankl, V. E. (1946). Man\'s Search for Meaning',
          articleContent: `# Os 3 Caminhos Para o Sentido Segundo Viktor Frankl

Viktor Frankl (1905-1997) foi um psiquiatra austríaco que sobreviveu a quatro campos de concentração nazistas, incluindo Auschwitz. Ele perdeu sua esposa, pais e irmão no Holocausto.

De sua experiência extrema, nasceu uma das teorias mais poderosas da psicologia: a **Logoterapia** - a terapia do sentido.

> "Quem tem um 'por que' viver pode suportar quase qualquer 'como'." — Nietzsche, citado por Frankl

---

## A Tese Central de Frankl

A principal força motivadora do ser humano não é o prazer (Freud) nem o poder (Adler), mas a **busca por sentido**.

Quando não encontramos sentido, experimentamos um "vazio existencial" que tentamos preencher com:
- Consumismo
- Vícios
- Depressão
- Agressão

---

## Os 3 Caminhos Para o Sentido

Frankl identificou três fontes universais de significado:

### 1. 🎨 Valores Criativos (Criando algo)
Criar algo ou realizar trabalho significativo:
- Arte, escrita, música
- Construir um negócio
- Ensinar, cuidar
- Qualquer contribuição única

### 2. 💝 Valores Experienciais (Experimentando algo)
Encontrar significado através de experiências:
- Amor e conexão com outros
- Beleza na arte e natureza
- Momentos de transcendência
- Apreciação profunda

### 3. 🔥 Valores Atitudinais (Transformando sofrimento)
Encontrar sentido mesmo no sofrimento inevitável:
- Escolher como responder à dor
- Transformar tragédia em crescimento
- Manter dignidade em circunstâncias impossíveis

> "Quando não podemos mudar uma situação, somos desafiados a mudar a nós mesmos." — Viktor Frankl

---

## A Liberdade Última

Mesmo em Auschwitz, Frankl observou:

> "Tudo pode ser tirado de um homem, exceto uma coisa: a última das liberdades humanas - escolher sua atitude em qualquer conjunto de circunstâncias."

Esta é a descoberta central: **sempre** temos liberdade de escolher nossa resposta.

---

## O "M" do PERMA

O pilar **Meaning** (Significado) do modelo PERMA de Seligman é uma homenagem direta ao trabalho de Viktor Frankl.

A pesquisa moderna confirma: pessoas com forte senso de propósito vivem mais, são mais resilientes e experimentam maior bem-estar.

**Fonte:** Steger, M. F. (2012). Experiencing meaning in life: Optimal functioning at the nexus of well-being, psychopathology, and spirituality.`
        },
        {
          id: 'found-m5-c3',
          type: 'EXERCISE',
          title: 'Descobrindo Suas Fontes de Sentido',
          description: 'Exercício baseado na Logoterapia para identificar suas fontes pessoais de significado.',
          duration: '12 min',
          xpReward: 65,
          exerciseInstructions: `## Descobrindo Suas Fontes de Sentido (Baseado em Viktor Frankl)

Frankl ensinou que o sentido não pode ser dado, mas pode ser **descoberto**. Use este exercício para explorar suas fontes pessoais.

### Caminho 1: Valores Criativos
**O que você cria ou contribui para o mundo?**

O que você faz que deixa o mundo um pouco melhor?
_________________________________

Se você morresse amanhã, que "obra" deixaria inacabada?
_________________________________

O que você faria mesmo sem receber nada em troca?
_________________________________

---

### Caminho 2: Valores Experienciais
**O que você experimenta com profundidade?**

Quem você ama profundamente?
_________________________________

Que experiências te enchem de significado?
_________________________________

Quando você se sente mais vivo(a)?
_________________________________

---

### Caminho 3: Valores Atitudinais
**Como você transforma adversidade?**

Que dificuldade você enfrentou que te fortaleceu?
_________________________________

O que essa experiência te ensinou que não aprenderia de outra forma?
_________________________________

---

### Síntese: Seu Propósito

Complete a frase (pode não ser perfeita - é um começo):

"Minha vida tem significado quando eu _________________________________ 
para _________________________________ 
porque _________________________________."

> "Aqueles que têm um 'porquê' podem suportar qualquer 'como'." — Viktor Frankl`
        },
        {
          id: 'found-m5-c4',
          type: 'QUIZ',
          title: 'Teste: Logoterapia e Busca por Sentido',
          description: 'Verifique seu entendimento sobre as ideias de Viktor Frankl.',
          duration: '5 min',
          xpReward: 45,
          quizQuestions: [
            {
              id: 'vf-q1',
              question: 'Segundo Frankl, qual é a principal força motivadora do ser humano?',
              options: [
                'Busca por prazer (Freud)',
                'Busca por poder (Adler)',
                'Busca por sentido',
                'Busca por segurança'
              ],
              correctIndex: 2,
              explanation: 'Frankl argumentou que a motivação primária humana é a busca por significado, não prazer ou poder.',
              source: 'Frankl, V. E. (1946). Em Busca de Sentido'
            },
            {
              id: 'vf-q2',
              question: 'Quais são os 3 caminhos para o sentido identificados por Frankl?',
              options: [
                'Trabalho, família e lazer',
                'Valores criativos, experienciais e atitudinais',
                'Dinheiro, fama e poder',
                'Prazer, engajamento e relacionamentos'
              ],
              correctIndex: 1,
              explanation: 'Frankl identificou três fontes de sentido: criar algo, experimentar algo (amor, beleza) e transformar sofrimento em crescimento.',
              source: 'Frankl, V. E. (1946). Man\'s Search for Meaning'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 2: EMOÇÕES POSITIVAS (P)
// Baseado em pesquisas de gratidão e emoções
// ============================================
const COURSE_POSITIVE_EMOTIONS: Course = {
  id: 'positive-emotions',
  title: 'Cultivando Emoções Positivas',
  subtitle: 'A Ciência da Gratidão e do Bem-Estar',
  description: 'Aprenda técnicas cientificamente validadas para cultivar gratidão, esperança, alegria e outras emoções que expandem sua mente e constroem recursos duradouros.',
  pillar: 'P',
  icon: 'Sun',
  difficulty: 'INICIANTE',
  totalXp: 1800,
  totalTime: '3h 15min',
  modules: [
    {
      id: 'pe-m1',
      title: 'Quer Ser Feliz? Seja Grato',
      subtitle: 'David Steindl-Rast e a Inversão Lógica',
      description: 'O monge e estudioso que propõe: não é a felicidade que nos torna gratos, é a gratidão que nos torna felizes.',
      pillar: 'P',
      icon: 'Heart',
      coverGradient: 'from-yellow-500 to-amber-600',
      xpTotal: 380,
      estimatedTime: '42 min',
      contents: [
        {
          id: 'pe-m1-c1',
          type: 'VIDEO',
          title: 'David Steindl-Rast: Quer Ser Feliz? Seja Grato',
          description: 'O monge beneditino explica por que gratidão é o caminho para a felicidade, não o resultado dela.',
          duration: '15 min',
          xpReward: 75,
          videoUrl: 'https://www.youtube.com/watch?v=UtBsl3j0YRQ',
          scientificSource: 'TED2013 - David Steindl-Rast'
        },
        {
          id: 'pe-m1-c2',
          type: 'ARTICLE',
          title: 'O Método Pare-Olhe-Siga',
          description: 'Uma técnica simples de Steindl-Rast para cultivar gratidão momento a momento.',
          duration: '8 min',
          xpReward: 50,
          scientificSource: 'Steindl-Rast, D. (2013). Gratefulness.org',
          articleContent: `# O Método Pare-Olhe-Siga (Stop-Look-Go)

David Steindl-Rast, monge beneditino e estudioso interreligioso, oferece uma inversão poderosa:

> "Não é a felicidade que nos torna gratos. É a **gratidão** que nos torna felizes."

Se você acha que é a felicidade que te faz grato, pense novamente.

---

## 🎁 A Oportunidade Dentro de Cada Presente

Steindl-Rast define gratidão não como um sentimento passivo, mas como uma **prática ativa** de reconhecer que cada momento é um "presente" (gift) gratuito.

A palavra inglesa "gift" captura bem: presente = algo dado gratuitamente.

**A oportunidade é o presente dentro de cada presente.**

---

## 🛑 O Método Pare-Olhe-Siga

Para cultivar gratidão no dia a dia:

### 1. PARE (Stop)
Interrompa o piloto automático. Pause.
- Respire fundo
- Saia do modo "fazer"
- Entre no modo "estar"

### 2. OLHE (Look)
Observe o momento presente com atenção plena.
- O que há de bom aqui?
- Que oportunidade este momento oferece?
- O que posso apreciar que normalmente ignoro?

### 3. SIGA (Go)
Aja de acordo com a gratidão.
- Aproveite a oportunidade
- Expresse agradecimento
- Viva plenamente este momento

---

## 🌍 Gratidão e Suficiência

Steindl-Rast faz uma conexão poderosa:

> "Uma sociedade grata é uma sociedade que consome menos e compartilha mais."

A gratidão gera sensação de **suficiência** - de ter o bastante. Isso naturalmente reduz o impulso consumista e promove a generosidade.

---

## 🔥 Gratidão no Sofrimento

Uma pergunta difícil: podemos ser gratos em circunstâncias terríveis?

Steindl-Rast responde: **Não somos gratos PELA dor**, mas podemos ser gratos **PELA OPORTUNIDADE** que a dor oferece:
- Oportunidade de mostrar coragem
- Oportunidade de crescer
- Oportunidade de ajudar outros

> "Em cada momento, não importa quão difícil, há uma oportunidade. Ser grato pela oportunidade é ser grato o suficiente."

**Fonte:** Steindl-Rast, D. (2013). TED Talk: Want to be happy? Be grateful`
        },
        {
          id: 'pe-m1-c3',
          type: 'EXERCISE',
          title: 'Prática de Gratidão de 21 Dias',
          description: 'Inicie o protocolo científico de Robert Emmons para criar um hábito de gratidão.',
          duration: '10 min',
          xpReward: 65,
          scientificSource: 'Emmons, R. A., & McCullough, M. E. (2003). Counting blessings versus burdens',
          exerciseInstructions: `## Protocolo de Gratidão de 21 Dias (Robert Emmons)

**Base Científica:** Robert Emmons, da UC Davis, é o maior pesquisador de gratidão do mundo. Seus estudos mostram que a prática consistente de gratidão aumenta a felicidade em ~25%.

### As Regras do Protocolo:

1. **Duração:** 21 dias consecutivos
2. **Momento:** 5 minutos antes de dormir
3. **Método:** Escrever (não apenas pensar)

---

### Hoje: Seu Primeiro Dia

**3 coisas boas que aconteceram hoje:**

**1.** O que aconteceu:
_________________________________

Por que isso aconteceu (qual foi sua contribuição ou a de outros)?
_________________________________

Como me senti?
_________________________________

---

**2.** O que aconteceu:
_________________________________

Por que isso aconteceu?
_________________________________

Como me senti?
_________________________________

---

**3.** O que aconteceu:
_________________________________

Por que isso aconteceu?
_________________________________

Como me senti?
_________________________________

---

### Dica Científica:

❌ **Errado:** "Sou grato pela minha família"
✅ **Certo:** "Sou grato pelo abraço que minha filha me deu quando cheguei em casa, porque ela sentiu minha falta"

A **especificidade** e a reflexão sobre **por que** aconteceu amplificam os benefícios.

---

### Compromisso:

"Comprometo-me a fazer este exercício por 21 dias consecutivos."

⬜ Aceito o compromisso

> "A gratidão é a memória do coração." — Jean-Baptiste Massieu`
        },
        {
          id: 'pe-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Ciência da Gratidão',
          description: 'Verifique seu entendimento sobre as pesquisas de gratidão.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'grat-q1',
              question: 'Segundo David Steindl-Rast, qual é a relação entre felicidade e gratidão?',
              options: [
                'A felicidade nos torna gratos',
                'A gratidão nos torna felizes',
                'São coisas independentes',
                'Só pessoas ricas podem ser gratas'
              ],
              correctIndex: 1,
              explanation: 'Steindl-Rast propõe uma inversão: não é a felicidade que nos torna gratos, mas a gratidão que nos torna felizes.',
              source: 'TED2013 - David Steindl-Rast'
            },
            {
              id: 'grat-q2',
              question: 'Segundo pesquisas de Robert Emmons, praticar gratidão por 21 dias pode aumentar a felicidade em aproximadamente:',
              options: ['5%', '10%', '25%', '50%'],
              correctIndex: 2,
              explanation: 'Estudos de Emmons mostraram aumento de cerca de 25% nos níveis de bem-estar reportados após práticas regulares de gratidão.',
              source: 'Emmons & McCullough (2003)'
            }
          ]
        }
      ]
    },
    {
      id: 'pe-m2',
      title: 'Agilidade Emocional',
      subtitle: 'Susan David e a Coragem de Sentir',
      description: 'Por que a "positividade tóxica" é prejudicial e como aceitar todas as emoções é o verdadeiro caminho para o florescimento.',
      pillar: 'P',
      icon: 'Sparkles',
      coverGradient: 'from-rose-500 to-pink-600',
      xpTotal: 400,
      estimatedTime: '48 min',
      contents: [
        {
          id: 'pe-m2-c1',
          type: 'VIDEO',
          title: 'Susan David: O Dom e o Poder da Coragem Emocional',
          description: 'A psicóloga de Harvard explica por que suprimir emoções difíceis nos torna frágeis, e como a agilidade emocional nos torna resilientes.',
          duration: '17 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=NDQ1Mi5I4rg',
          scientificSource: 'TED2017 - Susan David, Harvard Medical School'
        },
        {
          id: 'pe-m2-c2',
          type: 'ARTICLE',
          title: 'Emoções São Dados, Não Diretrizes',
          description: 'Como tratar emoções como informações valiosas sobre nossos valores, não como ordens a serem obedecidas.',
          duration: '10 min',
          xpReward: 55,
          scientificSource: 'David, S. (2016). Emotional Agility: Get Unstuck, Embrace Change, and Thrive',
          articleContent: `# Emoções São Dados, Não Diretrizes

Susan David, psicóloga da Harvard Medical School, critica a cultura da "positividade tóxica" e introduz um conceito revolucionário: **Agilidade Emocional**.

## 🚫 O Problema da Positividade Tóxica

Nossa cultura tem uma obsessão por "ser positivo a todo custo":
- "Olhe pelo lado bom!"
- "Tudo acontece por uma razão"
- "Não pense nisso"
- "Seja forte"

**O problema científico:** Quando empurramos de lado emoções difíceis, perdemos a capacidade de desenvolver habilidades para lidar com o mundo **como ele é**, não como desejamos que ele seja.

> "A positividade forçada é ineficaz. [...] Quando empurramos de lado emoções difíceis para abraçar uma falsa positividade, perdemos nossa capacidade de desenvolver habilidades para lidar com o mundo como ele é." — Susan David

---

## 🎯 A Inversão de Perspectiva

Susan David propõe:

| Visão Tradicional | Agilidade Emocional |
|-------------------|---------------------|
| Emoções são **diretrizes** (ordens a obedecer) | Emoções são **dados** (informações) |
| Emoções negativas são ruins | Todas as emoções são úteis |
| Devemos suprimir a dor | Devemos aceitar e aprender com ela |
| Ser "positivo" a todo custo | Ser **autêntico** e flexível |

---

## 🔑 O Princípio Central

> "Emoções são dados, não diretrizes."

Isso significa:
- **Sentir medo** não significa que você deve fugir (dado: "algo parece ameaçador")
- **Sentir raiva** não significa que você deve agredir (dado: "algo parece injusto")
- **Sentir tristeza** não significa que você está quebrado (dado: "algo que você valoriza foi perdido")

As emoções **sinalizam seus valores**. Prestamos atenção nelas, não obedecemos cegamente.

---

## 💪 Coragem, Não Ausência de Medo

> "Coragem não é a ausência de medo; é caminhar o seu 'porquê' com o medo ao seu lado."

Você não precisa esperar o medo passar para agir. Você age **junto** com o medo, guiado pelos seus valores.

---

## 🔄 Os 4 Passos da Agilidade Emocional

1. **Mostrar-se (Show Up):** Enfrentar suas emoções com curiosidade e bondade
2. **Sair do Piloto Automático (Step Out):** Observar emoções sem ser dominado por elas
3. **Caminhar seu "Porquê" (Walk Your Why):** Agir de acordo com seus valores, não com suas emoções temporárias
4. **Seguir em Frente (Move On):** Fazer pequenos ajustes e continuar

**Fonte:** David, S. (2016). Emotional Agility: Get Unstuck, Embrace Change, and Thrive in Work and Life`
        },
        {
          id: 'pe-m2-c3',
          type: 'EXERCISE',
          title: 'Decodificando Suas Emoções',
          description: 'Pratique tratar emoções como dados que revelam seus valores.',
          duration: '12 min',
          xpReward: 65,
          exerciseInstructions: `## Decodificando Suas Emoções (Baseado em Susan David)

**Princípio:** Emoções são mensageiros que carregam informações sobre nossos valores. Este exercício te ajuda a "traduzir" emoções em insights.

### Parte 1: Identifique uma Emoção Recente

Pense em uma emoção intensa que você sentiu recentemente (positiva ou negativa):

**A emoção:** _______________________

**A situação:** _______________________

---

### Parte 2: Decodificação

**Se a emoção é RAIVA, pergunte:**
"O que parece injusto aqui? Que valor meu foi violado?"
_________________________________

**Se a emoção é MEDO, pergunte:**
"O que estou tentando proteger? O que importa para mim?"
_________________________________

**Se a emoção é TRISTEZA, pergunte:**
"O que perdi ou estou perdendo? O que isso revela sobre o que valorizo?"
_________________________________

**Se a emoção é ANSIEDADE, pergunte:**
"O que me preocupa? O que isso diz sobre o que me importa?"
_________________________________

---

### Parte 3: De Dados a Ação

**O valor que essa emoção revela:**
_________________________________

**Uma ação alinhada com esse valor (não com a emoção bruta):**
_________________________________

---

### Reflexão Final

> "Não sou minhas emoções. Eu **tenho** emoções. Elas são dados sobre o que me importa."

Qual é a diferença entre:
- "Eu estou ansioso" vs "Estou notando ansiedade"?
_________________________________

**Fonte:** David, S. (2016). Emotional Agility`
        },
        {
          id: 'pe-m2-c4',
          type: 'QUIZ',
          title: 'Teste: Agilidade Emocional',
          description: 'Verifique seu entendimento sobre as ideias de Susan David.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'ea-q1',
              question: 'O que Susan David critica como "positividade tóxica"?',
              options: [
                'Ser uma pessoa gentil',
                'Suprimir emoções difíceis em nome de "ser positivo"',
                'Praticar gratidão',
                'Ter uma visão otimista da vida'
              ],
              correctIndex: 1,
              explanation: 'A positividade tóxica é a supressão de emoções difíceis em nome de manter uma fachada positiva. Isso nos torna frágeis, não resilientes.',
              source: 'TED2017 - Susan David'
            },
            {
              id: 'ea-q2',
              question: 'O que significa dizer que "emoções são dados, não diretrizes"?',
              options: [
                'Devemos ignorar nossas emoções',
                'Emoções são informações sobre nossos valores, não ordens a obedecer',
                'Emoções são sempre erradas',
                'Devemos agir imediatamente em qualquer emoção'
              ],
              correctIndex: 1,
              explanation: 'Emoções são sinais sobre o que valorizamos. Devemos prestar atenção nelas, mas não obedecer cegamente - devemos agir de acordo com nossos valores.',
              source: 'David, S. (2016). Emotional Agility'
            }
          ]
        }
      ]
    },
    {
      id: 'pe-m3',
      title: 'Você Não É Refém Das Suas Emoções',
      subtitle: 'Lisa Feldman Barrett e a Teoria da Emoção Construída',
      description: 'A neurocientista revoluciona nossa compreensão: emoções não são reações que acontecem conosco - são construções que podemos influenciar.',
      pillar: 'P',
      icon: 'Brain',
      coverGradient: 'from-violet-500 to-purple-600',
      xpTotal: 380,
      estimatedTime: '44 min',
      contents: [
        {
          id: 'pe-m3-c1',
          type: 'VIDEO',
          title: 'Lisa Feldman Barrett: Você Não É Refém Das Suas Emoções',
          description: 'A neurocientista apresenta a revolucionária Teoria da Emoção Construída e explica como você pode mudar sua vida emocional.',
          duration: '18 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=0gks6ceq4eQ',
          scientificSource: 'TED2017 - Lisa Feldman Barrett, Northeastern University'
        },
        {
          id: 'pe-m3-c2',
          type: 'ARTICLE',
          title: 'Granularidade Emocional: O Superpoder Secreto',
          description: 'Por que ter palavras precisas para seus sentimentos muda literalmente como você os experimenta.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Barrett, L. F. (2017). How Emotions Are Made: The Secret Life of the Brain',
          articleContent: `# Granularidade Emocional: Seu Superpoder Secreto

Lisa Feldman Barrett, neurocientista de Northeastern University, apresentou uma ideia revolucionária que desafia tudo que pensávamos sobre emoções.

## 🧠 A Teoria da Emoção Construída

**Visão Clássica:** Emoções são reações inatas, universais, que "acontecem" conosco. Você vê uma cobra, seu cérebro dispara "medo", você reage.

**Nova Descoberta:** O cérebro **constrói** emoções em tempo real, usando:
- Experiências passadas
- Contexto atual
- Conceitos aprendidos (palavras)

> "Emoções não são embutidas no seu cérebro ao nascer. Elas são apenas construídas." — Lisa Feldman Barrett

---

## 🎯 O Que Isso Significa Para Você

Se emoções são **construídas** (não inatas), então:

1. Você tem mais **controle** do que imagina
2. Seus **conceitos** (vocabulário emocional) moldam sua experiência
3. Você pode **mudar** sua vida emocional mudando os "ingredientes"

> "Você não pode estalar os dedos e mudar como se sente... mas seu cérebro está programado para que, se você mudar os ingredientes que usa para fazer emoções, você possa transformar sua vida emocional."

---

## 📚 Granularidade Emocional

**Definição:** A capacidade de fazer distinções precisas entre estados emocionais.

| Baixa Granularidade | Alta Granularidade |
|---------------------|---------------------|
| "Me sinto mal" | "Me sinto frustrado porque esperava mais de mim" |
| "Estou nervoso" | "Sinto uma mistura de antecipação e medo de não estar preparado" |
| "Estou feliz" | "Sinto uma alegria serena misturada com gratidão" |

**Pesquisas mostram que pessoas com alta granularidade:**
- Regulam melhor suas emoções
- Têm menos depressão e ansiedade
- Bebem menos quando estressadas
- São mais resilientes

---

## 🔑 Como Desenvolver Granularidade

### 1. Expanda seu Vocabulário Emocional
Aprenda palavras novas para emoções. Exemplo: em português não temos uma palavra para "Schadenfreude" (alemão: prazer com a desgraça alheia), mas o conceito existe.

### 2. Seja Específico
Em vez de "estou mal", pergunte: "O que exatamente estou sentindo? É tristeza? Frustração? Decepção? Uma combinação?"

### 3. Use o Contexto
"Por que me sinto assim? O que aconteceu? O que isso significa para mim?"

---

## 🌟 A Implicação Poderosa

Você é o **arquiteto** da sua experiência emocional.

Mudar seus conceitos **hoje** muda suas emoções **amanhã**.

**Fonte:** Barrett, L. F. (2017). How Emotions Are Made: The Secret Life of the Brain`
        },
        {
          id: 'pe-m3-c3',
          type: 'EXERCISE',
          title: 'Desenvolvendo Granularidade Emocional',
          description: 'Pratique fazer distinções mais precisas entre seus estados emocionais.',
          duration: '10 min',
          xpReward: 60,
          exerciseInstructions: `## Desenvolvendo Granularidade Emocional

**Base Científica:** Barrett demonstrou que pessoas com vocabulário emocional mais rico regulam melhor suas emoções e têm maior bem-estar.

### Parte 1: Expanda Seu Vocabulário

Para cada emoção básica, liste 3-5 variações mais específicas:

**RAIVA:**
1. Frustração (esperava algo diferente)
2. Indignação (injustiça moral)
3. Irritação (pequeno incômodo)
4. _______________________
5. _______________________

**MEDO:**
1. Ansiedade (incerteza sobre o futuro)
2. Apreensão (algo específico que se aproxima)
3. Pavor (medo intenso)
4. _______________________
5. _______________________

**TRISTEZA:**
1. Melancolia (tristeza suave e reflexiva)
2. Luto (perda específica)
3. Saudade (tristeza pela ausência)
4. _______________________
5. _______________________

**ALEGRIA:**
1. Euforia (alegria intensa)
2. Contentamento (satisfação calma)
3. Gratidão (alegria por algo recebido)
4. _______________________
5. _______________________

---

### Parte 2: Aplicação Prática

Pense em uma emoção que você sentiu hoje. Descreva-a com a maior precisão possível:

**Descrição genérica:** "Me senti _______________"

**Descrição granular:** "Senti uma mistura de _______________ e _______________, 
provavelmente porque _______________"

---

### Compromisso:

"Nas próximas 24 horas, quando alguém perguntar 'como você está?', vou responder com uma emoção específica, não com 'bem' ou 'mais ou menos'."

⬜ Aceito o desafio`
        },
        {
          id: 'pe-m3-c4',
          type: 'QUIZ',
          title: 'Teste: Teoria da Emoção Construída',
          description: 'Verifique seu entendimento sobre as descobertas de Lisa Feldman Barrett.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'lfb-q1',
              question: 'O que Lisa Feldman Barrett descobriu sobre como emoções são criadas?',
              options: [
                'Emoções são reações inatas e universais',
                'O cérebro constrói emoções em tempo real usando experiências passadas e conceitos',
                'Emoções são puramente genéticas',
                'Emoções não existem realmente'
              ],
              correctIndex: 1,
              explanation: 'Barrett descobriu que o cérebro constrói emoções no momento, usando nossas experiências passadas e conceitos aprendidos (incluindo vocabulário).',
              source: 'TED2017 - Lisa Feldman Barrett'
            },
            {
              id: 'lfb-q2',
              question: 'O que é "granularidade emocional"?',
              options: [
                'A intensidade de uma emoção',
                'A capacidade de fazer distinções precisas entre estados emocionais',
                'A frequência com que sentimos emoções',
                'A duração de uma emoção'
              ],
              correctIndex: 1,
              explanation: 'Granularidade emocional é a capacidade de distinguir entre estados emocionais específicos (ex: frustração vs indignação), em vez de apenas "me sinto mal".',
              source: 'Barrett, L. F. (2017). How Emotions Are Made'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 3: ENGAJAMENTO E FLOW (E)
// ============================================
const COURSE_ENGAGEMENT: Course = {
  id: 'engagement-flow',
  title: 'Mestria do Flow',
  subtitle: 'O Estado de Experiência Ótima',
  description: 'Domine o estado de flow através das descobertas de Csikszentmihalyi e aprenda a criar condições para experiências ótimas no trabalho, hobbies e relacionamentos.',
  pillar: 'E',
  icon: 'Zap',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 1400,
  totalTime: '2h 45min',
  modules: [
    {
      id: 'eng-m1',
      title: 'A Anatomia do Flow',
      subtitle: 'As 8 Características da Experiência Ótima',
      description: 'Entenda em profundidade o conceito de Flow e suas oito características distintivas.',
      pillar: 'E',
      icon: 'Activity',
      coverGradient: 'from-orange-500 to-red-500',
      xpTotal: 350,
      estimatedTime: '40 min',
      contents: [
        {
          id: 'eng-m1-c1',
          type: 'VIDEO',
          title: 'O Estado de Flow Explicado',
          description: 'Uma exploração profunda do conceito que Csikszentmihalyi descobriu estudando artistas, cientistas e atletas.',
          duration: '19 min',
          xpReward: 75,
          videoUrl: 'https://www.youtube.com/watch?v=fXIeFJCqsPs',
          scientificSource: 'Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience'
        },
        {
          id: 'eng-m1-c2',
          type: 'ARTICLE',
          title: 'As 8 Características do Flow',
          description: 'O checklist definitivo para identificar quando você está em estado de experiência ótima.',
          duration: '10 min',
          xpReward: 55,
          articleContent: `# As 8 Características do Estado de Flow

Mihaly Csikszentmihalyi identificou oito características que definem a experiência de Flow. Quando várias delas estão presentes simultaneamente, você está no estado ótimo.

## 1. 🎯 Equilíbrio Desafio-Habilidade
A atividade não pode ser fácil demais (tédio) nem difícil demais (ansiedade). O "sweet spot" é quando o desafio está **levemente acima** da sua habilidade atual.

## 2. 🔀 Fusão de Ação e Consciência
Você não está "pensando sobre" fazer a atividade - você está **fazendo**. O fazer e o ser se fundem em uma coisa só.

## 3. ✓ Metas Claras
Você sabe exatamente o que precisa fazer a cada momento. Não há ambiguidade sobre o próximo passo.

## 4. 📊 Feedback Imediato
Você sabe instantaneamente se está indo bem. Um músico ouve as notas, um atleta sente o movimento, um programador vê o código funcionar.

## 5. 🎯 Concentração Intensa
Sua atenção está **totalmente focada** no que está fazendo. Preocupações do dia a dia desaparecem temporariamente.

## 6. 🎮 Sensação de Controle
Você sente que pode lidar com a situação, mesmo que seja desafiadora. Há um senso de competência e domínio.

## 7. 👤 Perda da Autoconsciência
Você para de se preocupar com como está parecendo ou o que os outros pensam. O "eu" observador desaparece.

## 8. ⏰ Distorção Temporal
O tempo parece passar diferente - geralmente muito mais rápido, mas ocasionalmente mais lento em momentos cruciais.

---

## 📊 O Mapa do Flow

| Desafio / Habilidade | Baixa Habilidade | Alta Habilidade |
|----------------------|------------------|-----------------|
| **Alto Desafio** | Ansiedade | **FLOW** ✨ |
| **Baixo Desafio** | Apatia | Tédio |

Para entrar em Flow, ajuste o desafio ou desenvolva a habilidade.

**Fonte:** Csikszentmihalyi, M. (1990). Flow: The Psychology of Optimal Experience`
        },
        {
          id: 'eng-m1-c3',
          type: 'EXERCISE',
          title: 'Identificando Seu Flow',
          description: 'Mapeie atividades que te colocam em estado de experiência ótima.',
          duration: '12 min',
          xpReward: 65,
          exerciseInstructions: `## Mapeando Suas Experiências de Flow

### Parte 1: Recall de Flow

Liste 3 atividades onde você já experimentou perda da noção do tempo:

1. _______________________
2. _______________________
3. _______________________

---

### Parte 2: Análise das 8 Características

Para sua atividade FAVORITA acima, avalie (1-5):

| Característica | Nota |
|----------------|------|
| Desafio equilibrado com habilidade | ___/5 |
| Ação e consciência se fundem | ___/5 |
| Metas são claras | ___/5 |
| Feedback é imediato | ___/5 |
| Concentração é total | ___/5 |
| Sinto controle | ___/5 |
| Perco autoconsciência | ___/5 |
| Tempo se distorce | ___/5 |

**Total:** ___/40

---

### Parte 3: Barreiras ao Flow

O que te IMPEDE de entrar em Flow mais frequentemente?
⬜ Distrações (celular, notificações)
⬜ Atividade muito fácil (tédio)
⬜ Atividade muito difícil (ansiedade)
⬜ Metas confusas
⬜ Falta de feedback
⬜ Outro: _______________________

---

### Parte 4: Plano de Ação

"Esta semana, vou criar uma oportunidade de Flow fazendo _______________________ por pelo menos 30 minutos sem interrupções."`
        },
        {
          id: 'eng-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Compreensão do Flow',
          description: 'Verifique seu entendimento sobre as características do estado de Flow.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'flow-q1',
              question: 'Qual é o "sweet spot" para entrar em Flow?',
              options: [
                'Quando a atividade é muito fácil',
                'Quando o desafio está levemente acima da habilidade atual',
                'Quando você está completamente relaxado',
                'Quando há muita pressão externa'
              ],
              correctIndex: 1,
              explanation: 'Flow ocorre quando o desafio está levemente acima da sua habilidade atual - nem tão fácil (tédio) nem impossível (ansiedade).',
              source: 'Csikszentmihalyi, M. (1990). Flow'
            },
            {
              id: 'flow-q2',
              question: 'Por que o tempo parece "voar" durante o Flow?',
              options: [
                'Porque você está entediado',
                'Porque toda sua capacidade de processamento está focada na atividade',
                'Porque você está dormindo',
                'Porque você está distraído'
              ],
              correctIndex: 1,
              explanation: 'Durante o Flow, toda a capacidade de processamento (110 bits/s) é usada na tarefa, não sobrando recursos para monitorar o tempo.',
              source: 'Csikszentmihalyi, M. (1990). Flow'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 4: RELACIONAMENTOS (R)
// Baseado no Estudo de Harvard e pesquisas de conexão
// ============================================
const COURSE_RELATIONSHIPS: Course = {
  id: 'relationships',
  title: 'A Ciência da Conexão Humana',
  subtitle: 'Relacionamentos que Nutrem e Curam',
  description: 'Do maior estudo longitudinal sobre felicidade às pesquisas sobre vulnerabilidade de Brené Brown - descubra como construir conexões que realmente importam.',
  pillar: 'R',
  icon: 'Heart',
  difficulty: 'INICIANTE',
  totalXp: 1600,
  totalTime: '3h',
  modules: [
    {
      id: 'rel-m1',
      title: 'O Poder da Vulnerabilidade',
      subtitle: 'Brené Brown e a Coragem de Ser Imperfeito',
      description: 'A pesquisadora que descobriu que a vulnerabilidade não é fraqueza - é o berço da criatividade, do amor e do pertencimento.',
      pillar: 'R',
      icon: 'Heart',
      coverGradient: 'from-rose-500 to-pink-600',
      xpTotal: 420,
      estimatedTime: '48 min',
      contents: [
        {
          id: 'rel-m1-c1',
          type: 'VIDEO',
          title: 'Brené Brown: O Poder da Vulnerabilidade',
          description: 'Uma das palestras TED mais assistidas da história explica por que se permitir ser visto verdadeiramente é o caminho para a conexão.',
          duration: '20 min',
          xpReward: 85,
          videoUrl: 'https://www.youtube.com/watch?v=iCvmsMzlF7o',
          scientificSource: 'TED2010 - Brené Brown, University of Houston'
        },
        {
          id: 'rel-m1-c2',
          type: 'ARTICLE',
          title: 'Pessoas Plenas (Wholehearted)',
          description: 'O que diferencia pessoas com forte senso de amor e pertencimento daquelas que lutam por isso.',
          duration: '10 min',
          xpReward: 55,
          scientificSource: 'Brown, B. (2010). The Gifts of Imperfection',
          articleContent: `# O Que Diferencia Pessoas "Plenas" (Wholehearted)

Brené Brown passou anos pesquisando vergonha e vulnerabilidade. Ela descobriu algo inesperado sobre conexão humana.

## 🔍 A Pergunta Central

"O que diferencia pessoas que têm um forte senso de amor e pertencimento daquelas que lutam por isso?"

Após anos de pesquisa qualitativa, a resposta surpreendeu:

**Uma única variável:** A crença de que são **dignas** de amor e pertencimento.

---

## 💫 Características das Pessoas "Plenas"

Brown chamou de "Wholehearted" (de coração pleno) as pessoas que:

### 1. Têm Coragem
Não coragem no sentido heroico, mas coragem de ser **imperfeito**.
- Etimologia: "cor" (latim) = coração
- Significado original: contar a história de quem você é com todo o coração

### 2. Praticam Compaixão Consigo
Antes de serem gentis com outros, são gentis consigo mesmas.
> "Não posso praticar compaixão com outros se eu me trato com dureza."

### 3. Abraçam a Vulnerabilidade
**Não como fraqueza, mas como necessária.**
- Permitem-se ser vistas verdadeiramente
- Amam com todo o coração sem garantia de retorno
- Arriscam-se a serem rejeitadas

---

## 🚫 O Problema do Entorpecimento

Brown descobriu que não podemos entorpecer emoções seletivamente:

> "Você não pode entorpecer o medo e a vergonha sem também entorpecer a alegria e a gratidão."

Quando tentamos nos proteger da dor através de:
- Álcool, comida, compras
- Certeza absoluta (eliminar incerteza)
- Perfeccionismo
- Controle excessivo

...acabamos também diminuindo nossa capacidade de alegria.

---

## 💝 A Essência

> "Vulnerabilidade não é fraqueza. [...] É o berço da alegria, da criatividade, do pertencimento, do amor."

Para ser verdadeiramente conectado, você precisa ser verdadeiramente **visto**.

**Fonte:** Brown, B. (2012). Daring Greatly: How the Courage to Be Vulnerable Transforms the Way We Live, Love, Parent, and Lead`
        },
        {
          id: 'rel-m1-c3',
          type: 'REFLECTION',
          title: 'Reflexão: Sua Relação com Vulnerabilidade',
          description: 'Explore como você lida com vulnerabilidade em diferentes áreas da vida.',
          duration: '12 min',
          xpReward: 55,
          reflectionPrompts: [
            'Em que situações você usa "armaduras" para se proteger de ser visto verdadeiramente? (trabalho, relacionamentos, família)',
            'Qual é a história que você conta sobre si mesmo quando sente vergonha? ("Não sou bom o suficiente", "Quem sou eu para...", etc.)',
            'Pense em um momento de vulnerabilidade que se transformou em conexão profunda. O que você arrisquou?',
            'O que você faria de diferente se acreditasse genuinamente que é digno de amor e pertencimento?'
          ]
        },
        {
          id: 'rel-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Vulnerabilidade e Conexão',
          description: 'Verifique seu entendimento sobre as descobertas de Brené Brown.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'bb-q1',
              question: 'Segundo Brené Brown, o que diferencia pessoas com forte senso de amor e pertencimento?',
              options: [
                'São mais extrovertidas',
                'Têm mais amigos',
                'Acreditam que são dignas de amor e pertencimento',
                'Nunca sentem vergonha'
              ],
              correctIndex: 2,
              explanation: 'A única variável que diferencia essas pessoas é a crença de que são dignas de amor e pertencimento - não a ausência de vulnerabilidade.',
              source: 'TED2010 - Brené Brown'
            },
            {
              id: 'bb-q2',
              question: 'O que Brené Brown descobriu sobre entorpecer emoções?',
              options: [
                'Podemos escolher quais emoções entorpecer',
                'Não podemos entorpecer seletivamente - bloqueamos todas juntas',
                'Só emoções negativas podem ser entorpecidas',
                'Entorpecer emoções não tem consequências'
              ],
              correctIndex: 1,
              explanation: 'Brown descobriu que quando entorpecemos emoções difíceis (medo, vergonha), também entorpecemos alegria e gratidão. Não há seleção.',
              source: 'Brown, B. (2010). The Gifts of Imperfection'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 5: SIGNIFICADO (M)
// ============================================
const COURSE_MEANING: Course = {
  id: 'meaning-purpose',
  title: 'Propósito e Significado',
  subtitle: 'Encontrando Seu "Porquê"',
  description: 'Do legado de Viktor Frankl às pesquisas modernas sobre propósito - descubra como encontrar e viver uma vida significativa.',
  pillar: 'M',
  icon: 'Compass',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 1200,
  totalTime: '2h 20min',
  modules: [
    {
      id: 'mean-m1',
      title: 'Os Hábitos da Felicidade',
      subtitle: 'Matthieu Ricard - O Homem Mais Feliz do Mundo',
      description: 'O monge budista e geneticista que a neurociência identificou como "o homem mais feliz do mundo" ensina que a felicidade é uma habilidade treinável.',
      pillar: 'M',
      icon: 'Sparkles',
      coverGradient: 'from-emerald-500 to-teal-600',
      xpTotal: 380,
      estimatedTime: '44 min',
      contents: [
        {
          id: 'mean-m1-c1',
          type: 'VIDEO',
          title: 'Matthieu Ricard: Os Hábitos da Felicidade',
          description: 'O monge budista que a ciência chamou de "o homem mais feliz do mundo" explica que a felicidade é uma habilidade, não um traço fixo.',
          duration: '21 min',
          xpReward: 80,
          videoUrl: 'https://www.youtube.com/watch?v=vbLEf4HR74E',
          scientificSource: 'TED2004 - Matthieu Ricard'
        },
        {
          id: 'mean-m1-c2',
          type: 'ARTICLE',
          title: 'Sukha: A Felicidade Profunda',
          description: 'A diferença entre prazer efêmero e florescimento duradouro segundo tradições contemplativas e neurociência.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Ricard, M. (2007). Happiness: A Guide to Developing Life\'s Most Important Skill',
          articleContent: `# Sukha: A Felicidade Profunda

Matthieu Ricard não é apenas um monge budista - é um geneticista treinado (Ph.D. em biologia molecular) que dedicou 50 anos à prática contemplativa.

Quando pesquisadores de neurociência mediram sua atividade cerebral, encontraram níveis de ativação no córtex pré-frontal esquerdo (associado a emoções positivas) **fora da curva normal**.

## 🧘 A Tese Central

> "A felicidade não é uma sucessão de experiências prazerosas. É uma **maneira de ser**."

Ricard distingue entre:

| Prazer (Hedonia) | Sukha (Eudaimonia) |
|------------------|---------------------|
| Efêmero | Duradouro |
| Depende de circunstâncias | Independente de circunstâncias |
| Se esgota com o uso | Cresce com a prática |
| Satisfação sensorial | Florescimento profundo |

---

## 🧠 Neuroplasticidade e Treinamento Mental

O argumento central de Ricard:

> "Nós gastamos tanta energia tentando consertar o mundo exterior... Se transformarmos nossa maneira de perceber as coisas, transformamos a qualidade de nossas vidas. E essa mudança é possível. É o **treinamento da mente**."

A mente é a **tradutora da realidade**. Duas pessoas vivem a mesma situação e experimentam reações completamente diferentes.

A meditação não é escapismo - é treinar o "músculo" da atenção, compaixão e equanimidade.

---

## 📊 A Ciência Por Trás

Estudos com meditadores experientes mostram:
- Aumento de volume no córtex pré-frontal
- Maior ativação de áreas ligadas a empatia
- Redução da reatividade da amígdala
- Maior conectividade entre regiões cerebrais

Não é magia - é neuroplasticidade em ação.

---

## 🔑 A Prática Diária

Ricard sugere começar com 10-15 minutos diários de:
1. **Atenção plena** - Foco na respiração, retornando gentilmente quando a mente vagueia
2. **Compaixão (Metta)** - Cultivar desejo de bem-estar para si, próximos, neutros, difíceis, todos os seres

> "Podemos mudar a estrutura do cérebro treinando qualidades como benevolência e atenção plena."

**Fonte:** Ricard, M., Lutz, A., & Davidson, R. J. (2014). Mind of the meditator. Scientific American, 311(5), 38-45.`
        },
        {
          id: 'mean-m1-c3',
          type: 'EXERCISE',
          title: 'Meditação de Compaixão (Metta)',
          description: 'Pratique a técnica que os estudos científicos mostram aumentar bem-estar e conexão.',
          duration: '10 min',
          xpReward: 60,
          exerciseInstructions: `## Meditação de Amor-Bondade (Metta Bhavana)

**Base Científica:** Estudos de Barbara Fredrickson (UNC) mostram que apenas 7 semanas de prática de Metta aumentam emoções positivas, conexões sociais e saúde física.

### Instruções:

**Preparação (1 min):**
- Sente-se confortavelmente
- Feche os olhos ou mantenha olhar suave no chão
- Respire naturalmente 3 vezes

---

**Etapa 1: Para Si Mesmo (2 min)**
Repita mentalmente (ou em voz baixa):
> "Que eu seja feliz.
> Que eu seja saudável.
> Que eu viva com facilidade.
> Que eu esteja livre de sofrimento."

Sinta as palavras como um desejo genuíno.

---

**Etapa 2: Para Alguém Querido (2 min)**
Visualize alguém que você ama:
> "Que [nome] seja feliz.
> Que [nome] seja saudável.
> Que [nome] viva com facilidade.
> Que [nome] esteja livre de sofrimento."

---

**Etapa 3: Para Alguém Neutro (2 min)**
Pense em alguém que você não conhece bem (vizinho, barista):
> "Que esta pessoa seja feliz.
> Que esta pessoa seja saudável..."

---

**Etapa 4: Para Todos os Seres (2 min)**
Expanda para toda a humanidade:
> "Que todos os seres sejam felizes.
> Que todos os seres sejam saudáveis.
> Que todos os seres vivam com facilidade.
> Que todos os seres estejam livres de sofrimento."

---

**Encerramento (1 min):**
Respire profundamente 3 vezes.
Note como você se sente.

**Fonte:** Fredrickson, B. L., et al. (2008). Open hearts build lives. Journal of Personality and Social Psychology.`
        },
        {
          id: 'mean-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Treinamento Mental e Felicidade',
          description: 'Verifique seu entendimento sobre as ideias de Matthieu Ricard.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'mr-q1',
              question: 'Qual a diferença entre "prazer" e "sukha" segundo Matthieu Ricard?',
              options: [
                'São a mesma coisa',
                'Prazer é efêmero e se esgota; sukha é profundo e cresce com a prática',
                'Sukha é apenas para monges',
                'Prazer é melhor porque é mais intenso'
              ],
              correctIndex: 1,
              explanation: 'Ricard distingue entre prazer (hedonia, efêmero, dependente de circunstâncias) e sukha (florescimento profundo, duradouro, independente de circunstâncias).',
              source: 'TED2004 - Matthieu Ricard'
            },
            {
              id: 'mr-q2',
              question: 'Por que Matthieu Ricard argumenta que a felicidade é uma "habilidade"?',
              options: [
                'Porque algumas pessoas nascem com ela',
                'Porque pode ser treinada através da meditação e a neuroplasticidade prova isso',
                'Porque só pessoas talentosas conseguem',
                'Porque é determinada geneticamente'
              ],
              correctIndex: 1,
              explanation: 'Ricard demonstra que a mente pode ser treinada como um músculo. Estudos de neuroimagem mostram mudanças estruturais no cérebro de meditadores.',
              source: 'Ricard, Lutz & Davidson (2014). Mind of the meditator'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 6: REALIZAÇÃO (A)
// ============================================
const COURSE_ACCOMPLISHMENT: Course = {
  id: 'accomplishment',
  title: 'Garra e Realização',
  subtitle: 'A Psicologia do Sucesso Sustentável',
  description: 'Angela Duckworth revela que o maior preditor de sucesso não é talento - é garra. Tim Urban explica a procrastinação. Tim Ferriss ensina a vencer o medo.',
  pillar: 'A',
  icon: 'Trophy',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 1400,
  totalTime: '2h 40min',
  modules: [
    {
      id: 'acc-m1',
      title: 'Garra: Paixão e Perseverança',
      subtitle: 'Angela Duckworth e a Ciência do Sucesso',
      description: 'A psicóloga que descobriu que garra prediz sucesso melhor que QI, talento ou qualquer outro fator.',
      pillar: 'A',
      icon: 'Target',
      coverGradient: 'from-blue-500 to-indigo-600',
      xpTotal: 380,
      estimatedTime: '44 min',
      contents: [
        {
          id: 'acc-m1-c1',
          type: 'VIDEO',
          title: 'Angela Duckworth: Garra - O Poder da Paixão e Perseverança',
          description: 'A psicóloga revela sua descoberta: garra, não talento, é o maior preditor de sucesso em todas as áreas da vida.',
          duration: '6 min',
          xpReward: 60,
          videoUrl: 'https://www.youtube.com/watch?v=H14bBuluwB8',
          scientificSource: 'TED2013 - Angela Duckworth, University of Pennsylvania'
        },
        {
          id: 'acc-m1-c2',
          type: 'ARTICLE',
          title: 'A Equação do Sucesso',
          description: 'Por que o esforço conta duas vezes na fórmula de Duckworth para conquistas.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Duckworth, A. (2016). Grit: The Power of Passion and Perseverance',
          articleContent: `# A Equação do Sucesso Segundo Angela Duckworth

Angela Duckworth deixou uma carreira de consultoria para se tornar professora de matemática. Lá, ela notou algo estranho: os alunos mais talentosos nem sempre tinham as melhores notas.

Isso a levou a pesquisar o que realmente prediz sucesso.

## 🔬 A Descoberta

Estudando cadetes militares, professores novatos, vendedores e estudantes do National Spelling Bee, Duckworth encontrou um padrão:

> "O maior preditor de sucesso não é o QI, o talento social, a aparência ou a saúde física. É a **Garra** (Grit)."

---

## 💪 O Que É Garra?

**Definição:** Paixão + Perseverança para objetivos de longo prazo.

Garra é:
- Ter resistência
- Viver a vida como uma **maratona**, não uma corrida de 100 metros
- Sustentar interesse e esforço por **anos**, não semanas
- Continuar após falhas

> "Garra é viver a vida como se fosse uma maratona, não uma corrida de 100 metros." — Angela Duckworth

---

## 📐 A Equação (O Esforço Conta Duas Vezes)

**Talento × Esforço = Habilidade**

**Habilidade × Esforço = Conquista**

O esforço aparece **duas vezes** na equação!

Isso significa:
- Talento sem esforço = potencial desperdiçado
- Menos talento + muito esforço pode superar mais talento + pouco esforço

---

## 🧩 O Paradoxo do Talento

> "Em nossos dados, o talento geralmente não está relacionado ou é até **inversamente relacionado** à garra."

Pessoas muito talentosas às vezes desenvolvem menos garra porque as coisas vêm fáceis no início. Quando encontram dificuldade, desistem.

---

## 🔑 Como Desenvolver Garra

Duckworth sugere que a melhor ferramenta conhecida é a **Mentalidade de Crescimento** (Carol Dweck):

- Acreditar que habilidades podem ser desenvolvidas
- Ver falhas como aprendizado, não como veredito
- Valorizar esforço, não apenas resultado

**Fonte:** Duckworth, A. L., Peterson, C., Matthews, M. D., & Kelly, D. R. (2007). Grit: Perseverance and passion for long-term goals. Journal of Personality and Social Psychology, 92(6), 1087-1101.`
        },
        {
          id: 'acc-m1-c3',
          type: 'EXERCISE',
          title: 'Avalie Sua Garra',
          description: 'Use a escala científica de Duckworth para medir sua garra atual.',
          duration: '10 min',
          xpReward: 60,
          exerciseInstructions: `## Escala de Garra (Grit Scale) - Versão Curta

**Instruções:** Para cada afirmação, responda o quanto ela descreve você (1-5):
1 = Nada a ver comigo
5 = Muito a ver comigo

---

### Afirmações de Perseverança:

1. "Eu terminei aquilo que comecei."
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

2. "Contratempos não me desanimam. Eu não desisto facilmente."
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

3. "Sou trabalhador(a). Sou diligente."
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

4. "Eu sou uma pessoa esforçada."
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

**Subtotal Perseverança:** ___/20

---

### Afirmações de Paixão/Consistência:

5. "Novos projetos às vezes me distraem dos anteriores." (INVERSO)
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜
   (Converta: 5→1, 4→2, 3→3, 2→4, 1→5)

6. "Eu me mantenho focado(a) em metas que levam meses para alcançar."
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

7. "Meus interesses mudam de ano para ano." (INVERSO)
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

8. "Eu sou obcecado(a) por certos projetos por um tempo, mas depois perco o interesse." (INVERSO)
   1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

**Subtotal Paixão:** ___/20

---

### Interpretação:

**TOTAL:** ___/40

| Pontuação | Interpretação |
|-----------|---------------|
| 36-40 | Garra muito alta |
| 30-35 | Garra alta |
| 24-29 | Garra moderada |
| 18-23 | Garra em desenvolvimento |
| <18 | Área de crescimento |

**Área mais forte:** ⬜ Perseverança  ⬜ Paixão/Consistência

**Plano de ação para desenvolver garra:**
_________________________________

**Fonte:** Duckworth, A. L. & Quinn, P. D. (2009). Development and validation of the Short Grit Scale.`
        },
        {
          id: 'acc-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Garra e Sucesso',
          description: 'Verifique seu entendimento sobre as descobertas de Angela Duckworth.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'grit-q1',
              question: 'Segundo Angela Duckworth, por que o esforço "conta duas vezes" na equação do sucesso?',
              options: [
                'Porque esforço é mais importante que talento',
                'Porque esforço transforma talento em habilidade, E habilidade em conquista',
                'Porque duas horas de esforço valem uma hora de talento',
                'Porque apenas esforço importa, não talento'
              ],
              correctIndex: 1,
              explanation: 'Na equação de Duckworth: Talento × Esforço = Habilidade, e Habilidade × Esforço = Conquista. O esforço aparece em ambas as fórmulas.',
              source: 'Duckworth, A. (2016). Grit'
            },
            {
              id: 'grit-q2',
              question: 'O que Duckworth descobriu sobre a relação entre talento e garra?',
              options: [
                'Pessoas talentosas sempre têm mais garra',
                'Talento e garra são a mesma coisa',
                'Talento frequentemente não está relacionado, ou é inversamente relacionado à garra',
                'Garra só aparece em pessoas sem talento'
              ],
              correctIndex: 2,
              explanation: 'Os dados de Duckworth mostram que talento e garra frequentemente não estão relacionados - pessoas muito talentosas às vezes desenvolvem menos garra.',
              source: 'TED2013 - Angela Duckworth'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 7: VITALIDADE (V)
// ============================================
const COURSE_VITALITY: Course = {
  id: 'vitality',
  title: 'Corpo e Mente: A Ciência da Vitalidade',
  subtitle: 'Como o Exercício Transforma Seu Cérebro',
  description: 'Wendy Suzuki explica a neurociência do exercício. Kelly McGonigal transforma sua relação com o estresse. Descubra como o corpo é a fundação da mente.',
  pillar: 'V',
  icon: 'Activity',
  difficulty: 'INICIANTE',
  totalXp: 1300,
  totalTime: '2h 30min',
  modules: [
    {
      id: 'vit-m1',
      title: 'Os Benefícios do Exercício Para o Cérebro',
      subtitle: 'Wendy Suzuki e a Neurociência do Movimento',
      description: 'A neurocientista que mudou sua própria vida através do exercício explica por que mover o corpo é a coisa mais transformadora que você pode fazer pelo seu cérebro.',
      pillar: 'V',
      icon: 'Brain',
      coverGradient: 'from-green-500 to-emerald-600',
      xpTotal: 380,
      estimatedTime: '44 min',
      contents: [
        {
          id: 'vit-m1-c1',
          type: 'VIDEO',
          title: 'Wendy Suzuki: Os Benefícios do Exercício Para o Cérebro',
          description: 'A neurocientista explica como o exercício muda literalmente a estrutura do seu cérebro e protege contra doenças neurodegenerativas.',
          duration: '13 min',
          xpReward: 75,
          videoUrl: 'https://www.youtube.com/watch?v=BHY0FxzoKZE',
          scientificSource: 'TED2017 - Wendy Suzuki, New York University'
        },
        {
          id: 'vit-m1-c2',
          type: 'ARTICLE',
          title: 'Exercício: O Plano de Aposentadoria do Seu Cérebro',
          description: 'Como o exercício protege seu cérebro contra Alzheimer e declínio cognitivo.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'Suzuki, W. (2017). Healthy Brain, Happy Life',
          articleContent: `# Exercício: O Plano de Aposentadoria do Seu Cérebro

Wendy Suzuki era uma neurocientista de sucesso, mas estava fora de forma e infeliz. Quando começou a se exercitar, notou algo além da perda de peso: sua **mente** estava diferente.

Como cientista, ela decidiu investigar.

## 🧠 Efeitos Imediatos (Uma Única Sessão)

Uma sessão de exercício aeróbico imediatamente:
- Aumenta **dopamina, serotonina e noradrenalina**
- Melhora o **humor** por horas
- Aumenta o **foco e atenção**
- Melhora o **tempo de reação**

> "O exercício é a coisa mais transformadora que você pode fazer pelo seu cérebro **hoje**." — Wendy Suzuki

---

## 🔬 Efeitos de Longo Prazo (Prática Regular)

Exercício regular (3-4x/semana, 30+ min) produz mudanças estruturais:

### 1. Aumento do Hipocampo
O hipocampo (centro da memória) literalmente **cresce** com exercício regular.
- Melhora formação de novas memórias
- Aumenta capacidade de aprendizado

### 2. Fortalecimento do Córtex Pré-Frontal
A área responsável por:
- Atenção e foco
- Tomada de decisão
- Controle de impulsos

Fica mais forte e mais conectada.

---

## 🛡️ Proteção Contra Doenças

O exercício funciona como um **"super plano de aposentadoria"** para o cérebro:

- Protege contra **Alzheimer** e demência
- Retarda o **declínio cognitivo** relacionado à idade
- Reduz risco de **depressão** (tão eficaz quanto antidepressivos em alguns estudos)

> "Você não pode curar Alzheimer ou demência. Mas você pode criar um cérebro mais forte que leva mais tempo para desenvolver essas doenças."

---

## 📋 A Prescrição Mínima

Suzuki recomenda:
- **Frequência:** 3-4 vezes por semana
- **Duração:** 30 minutos mínimo
- **Intensidade:** Aeróbico (coração acelerado)
- **Tipo:** Qualquer coisa que você goste o suficiente para repetir!

A chave não é o tipo de exercício - é a **consistência**.

**Fonte:** Suzuki, W., & Fitzpatrick, B. (2017). Healthy Brain, Happy Life: A Personal Program to Activate Your Brain and Do Everything Better.`
        },
        {
          id: 'vit-m1-c3',
          type: 'EXERCISE',
          title: 'Seu Plano de Exercício Cerebral',
          description: 'Crie um plano realista de exercício focado nos benefícios para o cérebro.',
          duration: '10 min',
          xpReward: 60,
          exerciseInstructions: `## Seu Plano de Exercício Cerebral

**Base Científica:** Wendy Suzuki recomenda exercício aeróbico 3-4x por semana, 30+ minutos, para benefícios cerebrais.

### Parte 1: Autoavaliação

Atualmente, quantas vezes por semana você faz exercício aeróbico (30+ min)?
⬜ 0  ⬜ 1-2  ⬜ 3-4  ⬜ 5+

Qual seu maior obstáculo?
⬜ Falta de tempo
⬜ Falta de motivação
⬜ Não gosto de exercício
⬜ Dores/limitações físicas
⬜ Outro: _______________________

---

### Parte 2: Escolha Seu Exercício

Liste 3 formas de exercício aeróbico que você conseguiria fazer CONSISTENTEMENTE:

1. _______________________ (ex: caminhada, dança, natação)
2. _______________________
3. _______________________

O mais realista para minha rotina: _______________________

---

### Parte 3: O Plano Semanal

| Dia | Exercício | Duração | Horário |
|-----|-----------|---------|---------|
| Segunda | _________ | ___min | ___:___ |
| Terça | _________ | ___min | ___:___ |
| Quarta | _________ | ___min | ___:___ |
| Quinta | _________ | ___min | ___:___ |
| Sexta | _________ | ___min | ___:___ |
| Sábado | _________ | ___min | ___:___ |
| Domingo | _________ | ___min | ___:___ |

---

### Parte 4: Gatilho e Recompensa

**Gatilho:** "Depois de [hábito existente], vou [exercício]."
Exemplo: "Depois de tomar café da manhã, vou caminhar 30 min."

Meu gatilho: _______________________

**Recompensa:** O que vou fazer para celebrar após cada sessão?
_______________________

---

### Compromisso:

"Comprometo-me a fazer exercício aeróbico pelo menos _____ vezes esta semana."

⬜ Compromisso aceito!`
        },
        {
          id: 'vit-m1-c4',
          type: 'QUIZ',
          title: 'Teste: Exercício e o Cérebro',
          description: 'Verifique seu entendimento sobre as descobertas de Wendy Suzuki.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'ws-q1',
              question: 'Segundo Wendy Suzuki, qual a "prescrição mínima" de exercício para benefícios cerebrais?',
              options: [
                'Qualquer movimento, mesmo 5 minutos',
                '1 hora de academia, 2x por semana',
                '30+ minutos de exercício aeróbico, 3-4x por semana',
                'Apenas esportes competitivos contam'
              ],
              correctIndex: 2,
              explanation: 'Suzuki recomenda exercício aeróbico (coração acelerado) por pelo menos 30 minutos, 3-4 vezes por semana para benefícios cerebrais significativos.',
              source: 'TED2017 - Wendy Suzuki'
            },
            {
              id: 'ws-q2',
              question: 'Por que Suzuki diz que exercício é um "plano de aposentadoria" para o cérebro?',
              options: [
                'Porque você pode se exercitar depois de aposentar',
                'Porque fortalece o cérebro e protege contra doenças como Alzheimer',
                'Porque custa menos que um plano de saúde',
                'Porque só funciona para idosos'
              ],
              correctIndex: 1,
              explanation: 'O exercício regular aumenta o hipocampo, fortalece o córtex pré-frontal e protege contra declínio cognitivo e doenças neurodegenerativas.',
              source: 'Suzuki, W. (2017). Healthy Brain, Happy Life'
            }
          ]
        }
      ]
    },
    {
      id: 'vit-m2',
      title: 'Como Fazer do Estresse Seu Amigo',
      subtitle: 'Kelly McGonigal e a Biologia da Coragem',
      description: 'A psicóloga que confessa ter ensinado errado sobre o estresse revela: não é o estresse que faz mal - é sua crença sobre ele.',
      pillar: 'V',
      icon: 'Heart',
      coverGradient: 'from-teal-500 to-cyan-600',
      xpTotal: 350,
      estimatedTime: '40 min',
      contents: [
        {
          id: 'vit-m2-c1',
          type: 'VIDEO',
          title: 'Kelly McGonigal: Como Fazer do Estresse Seu Amigo',
          description: 'A psicóloga revela que o estresse só faz mal se você acredita que ele faz mal - e como transformar sua relação com a pressão.',
          duration: '15 min',
          xpReward: 75,
          videoUrl: 'https://www.youtube.com/watch?v=RcGyVTAoXEU',
          scientificSource: 'TED2013 - Kelly McGonigal, Stanford University'
        },
        {
          id: 'vit-m2-c2',
          type: 'ARTICLE',
          title: 'A Biologia da Coragem',
          description: 'Por que o estresse libera ocitocina e como isso te impulsiona a buscar conexão.',
          duration: '9 min',
          xpReward: 50,
          scientificSource: 'McGonigal, K. (2015). The Upside of Stress',
          articleContent: `# A Biologia da Coragem

Kelly McGonigal, psicóloga da saúde de Stanford, faz uma confissão surpreendente:

> "Tenho uma confissão a fazer. Por anos, eu disse às pessoas que o estresse as deixa doentes. Eu estava errada."

## 📊 O Estudo Que Mudou Tudo

Um estudo acompanhou 30.000 americanos por 8 anos, perguntando:
1. Quanto estresse você experimentou no último ano?
2. Você acredita que estresse é prejudicial à saúde?

**Resultado:** Pessoas com muito estresse tiveram 43% mais risco de morrer... **MAS** apenas se também acreditavam que o estresse era prejudicial.

Pessoas com muito estresse que **NÃO** acreditavam que era prejudicial tiveram o **menor** risco de morte - menor até que pessoas com pouco estresse!

---

## 🧠 A Ressignificação do Estresse

Quando você muda sua mentalidade sobre o estresse:

| Crença Tradicional | Nova Crença |
|--------------------|-------------|
| Coração acelerado = estou em perigo | Coração acelerado = meu corpo está me dando energia |
| Respiração rápida = estou em pânico | Respiração rápida = mais oxigênio chegando ao cérebro |
| Suor = estou perdendo controle | Suor = meu corpo está se preparando para performance |

> "Quando você muda sua visão sobre o estresse, você muda a resposta do seu corpo ao estresse."

---

## 💕 A Biologia da Coragem: Ocitocina

Descoberta surpreendente: sob estresse, seu corpo libera **ocitocina** - o "hormônio do abraço".

A ocitocina:
- Motiva você a **buscar apoio social**
- Aumenta a **empatia**
- Fortalece relacionamentos próximos
- **Protege o coração** do dano do estresse crônico

> "O estresse não é um defeito. É um mecanismo biológico de **conexão** e preparação para o desafio."

---

## 🔑 A Transformação

O estresse é prejudicial **quando você enfrenta sozinho**.

O estresse é uma **força** quando você:
1. Vê como sinal de que algo importante está acontecendo
2. Usa a energia para performance
3. Busca conexão com outros

> "Coragem não é a ausência de medo ou estresse. É ir em frente apesar dele - e ainda melhor, usar sua energia."

**Fonte:** McGonigal, K. (2015). The Upside of Stress: Why Stress Is Good for You, and How to Get Good at It.`
        },
        {
          id: 'vit-m2-c3',
          type: 'EXERCISE',
          title: 'Ressignificando Seu Estresse',
          description: 'Pratique mudar sua interpretação das respostas de estresse.',
          duration: '10 min',
          xpReward: 55,
          exerciseInstructions: `## Ressignificando Seu Estresse

**Base Científica:** McGonigal demonstrou que mudar sua crença sobre o estresse muda sua resposta fisiológica a ele.

### Parte 1: Identifique uma Situação Estressante Atual

Algo que está te causando estresse agora:
_________________________________

### Parte 2: Sinais Corporais

Quando você pensa nessa situação, quais sinais corporais você nota?
⬜ Coração acelerado
⬜ Respiração rápida
⬜ Mãos suadas
⬜ Tensão muscular
⬜ Borboletas no estômago
⬜ Outro: _______________________

### Parte 3: Ressignificação

Para CADA sinal marcado, escreva uma interpretação positiva:

| Sinal | Nova Interpretação |
|-------|---------------------|
| Coração acelerado | "Meu corpo está me dando energia para enfrentar isso" |
| Respiração rápida | "Mais oxigênio está chegando ao meu cérebro" |
| _____________ | _________________________________ |
| _____________ | _________________________________ |

### Parte 4: A Frase de Poder

Complete a frase que você dirá da próxima vez que sentir esses sinais:

"Estou sentindo [sinais]. Isso significa que _________________________________."

Exemplo: "Estou sentindo meu coração acelerar. Isso significa que meu corpo está se preparando para eu dar o meu melhor."

### Parte 5: Conexão

McGonigal descobriu que o estresse libera ocitocina, nos motivando a buscar conexão.

Quem você pode procurar para apoio em relação a essa situação estressante?
_________________________________

> "O estresse nos torna sociais." — Kelly McGonigal`
        },
        {
          id: 'vit-m2-c4',
          type: 'QUIZ',
          title: 'Teste: Estresse e Bem-Estar',
          description: 'Verifique seu entendimento sobre as descobertas de Kelly McGonigal.',
          duration: '5 min',
          xpReward: 45,
          quizQuestions: [
            {
              id: 'km-q1',
              question: 'O que o estudo de 30.000 pessoas descobriu sobre estresse e mortalidade?',
              options: [
                'Todo estresse aumenta risco de morte',
                'Apenas estresse físico é prejudicial',
                'Estresse só aumentou mortalidade para quem acreditava que era prejudicial',
                'Estresse é sempre inofensivo'
              ],
              correctIndex: 2,
              explanation: 'O aumento de 43% no risco de morte só ocorreu em pessoas que tinham muito estresse E acreditavam que era prejudicial. Pessoas com muito estresse que não acreditavam nisso tiveram o menor risco.',
              source: 'TED2013 - Kelly McGonigal'
            },
            {
              id: 'km-q2',
              question: 'Por que McGonigal diz que o estresse nos torna "sociais"?',
              options: [
                'Porque estressados falam mais',
                'Porque o estresse libera ocitocina, que nos motiva a buscar conexão',
                'Porque só sentimos estresse em situações sociais',
                'Porque redes sociais causam estresse'
              ],
              correctIndex: 1,
              explanation: 'O estresse libera ocitocina, o "hormônio do abraço", que nos motiva a buscar apoio social e fortalecer relacionamentos.',
              source: 'McGonigal, K. (2015). The Upside of Stress'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// EXPORT ALL COURSES
// ============================================
export const ACADEMY_COURSES: Course[] = [
  COURSE_FOUNDATIONS,
  COURSE_POSITIVE_EMOTIONS,
  COURSE_ENGAGEMENT,
  COURSE_RELATIONSHIPS,
  COURSE_MEANING,
  COURSE_ACCOMPLISHMENT,
  COURSE_VITALITY
];

// Alias for backwards compatibility
export const ALL_COURSES = ACADEMY_COURSES;

// Helper to get course by ID
export const getCourseById = (id: string): Course | undefined => {
  return ACADEMY_COURSES.find(c => c.id === id);
};

// Helper to get module by ID
export const getModuleById = (id: string): Module | undefined => {
  return getAllModules().find(m => m.id === id);
};

// Helper to get all modules flattened
export const getAllModules = (): Module[] => {
  return ACADEMY_COURSES.flatMap(course => course.modules);
};

// Helper to get all content items flattened
export const getAllContent = (): ContentItem[] => {
  return getAllModules().flatMap(module => module.contents);
};

// Helper to find content by ID
export const getContentById = (id: string): ContentItem | undefined => {
  return getAllContent().find(c => c.id === id);
};

// Helper to find module by content ID
export const getModuleByContentId = (contentId: string): Module | undefined => {
  return getAllModules().find(m => m.contents.some(c => c.id === contentId));
};

// Helper to find course by module ID
export const getCourseByModuleId = (moduleId: string): Course | undefined => {
  return ACADEMY_COURSES.find(c => c.modules.some(m => m.id === moduleId));
};
  COURSE_FOUNDATIONS,
  COURSE_POSITIVE_EMOTIONS,
  COURSE_ENGAGEMENT,
  COURSE_RELATIONSHIPS,
  COURSE_MEANING,
  COURSE_ACCOMPLISHMENT,
  COURSE_VITALITY
];

// Helper to get all modules flattened
export const getAllModules = (): Module[] => {
  return ACADEMY_COURSES.flatMap(course => course.modules);
};

// Helper to get all content items flattened
export const getAllContent = (): ContentItem[] => {
  return getAllModules().flatMap(module => module.contents);
};

// Helper to find content by ID
export const getContentById = (id: string): ContentItem | undefined => {
  return getAllContent().find(c => c.id === id);
};

// Helper to find module by content ID
export const getModuleByContentId = (contentId: string): Module | undefined => {
  return getAllModules().find(m => m.contents.some(c => c.id === contentId));
};

// Helper to find course by module ID
export const getCourseByModuleId = (moduleId: string): Course | undefined => {
  return ACADEMY_COURSES.find(c => c.modules.some(m => m.id === moduleId));
};
