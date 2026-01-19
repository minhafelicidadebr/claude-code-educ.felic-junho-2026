// ============================================
// ACADEMIA DA FELICIDADE - COURSE DATA
// Complete educational content on PERMA+V pillars
// ============================================

export type ContentType = 'VIDEO' | 'ARTICLE' | 'QUIZ' | 'EXERCISE' | 'REFLECTION';
export type PillarType = 'P' | 'E' | 'R' | 'M' | 'A' | 'V' | 'FOUNDATION';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  description: string;
  duration: string; // e.g. "5 min", "15 min"
  xpReward: number;
  videoUrl?: string;
  articleContent?: string;
  quizQuestions?: QuizQuestion[];
  exerciseInstructions?: string;
  reflectionPrompts?: string[];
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
  unlockAfter?: string; // module id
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
// ============================================
const COURSE_FOUNDATIONS: Course = {
  id: 'foundations',
  title: 'Fundamentos da Ciência da Felicidade',
  subtitle: 'O ponto de partida para florescer',
  description: 'Descubra o que a ciência realmente sabe sobre felicidade. Derrube mitos, compreenda o modelo PERMA+V e inicie sua jornada de florescimento com bases sólidas.',
  pillar: 'FOUNDATION',
  icon: 'BookOpen',
  difficulty: 'INICIANTE',
  featured: true,
  totalXp: 1200,
  totalTime: '2h 30min',
  modules: [
    {
      id: 'found-m1',
      title: 'O Falso Algoritmo da Felicidade',
      subtitle: 'Derrubando mitos sobre o bem-estar',
      description: 'Por que conquistar tudo que você deseja não te fará feliz? Descubra a ciência por trás da adaptação hedônica.',
      pillar: 'FOUNDATION',
      icon: 'AlertCircle',
      coverGradient: 'from-red-600 to-orange-500',
      xpTotal: 300,
      estimatedTime: '35 min',
      contents: [
        {
          id: 'found-m1-c1',
          type: 'VIDEO',
          title: 'A Grande Ilusão',
          description: 'Por que achamos que seremos felizes quando conseguirmos X, mas não somos?',
          duration: '8 min',
          xpReward: 40,
          videoUrl: 'https://www.youtube.com/watch?v=fLJsdqxnZb0'
        },
        {
          id: 'found-m1-c2',
          type: 'ARTICLE',
          title: 'Adaptação Hedônica: O Reset da Felicidade',
          description: 'Como nosso cérebro se adapta rapidamente a conquistas e por que isso é evolutivo.',
          duration: '5 min',
          xpReward: 30,
          articleContent: `# Adaptação Hedônica: Por que a felicidade "reseta"

A adaptação hedônica é um dos fenômenos mais importantes - e frustrantes - da psicologia humana. É a tendência do nosso cérebro de retornar a um nível base de felicidade após eventos positivos ou negativos.

## O Estudo dos Ganhadores de Loteria

Em 1978, pesquisadores Philip Brickman, Dan Coates e Ronnie Janoff-Bulman conduziram um estudo revolucionário comparando a felicidade de ganhadores de loteria com a de pessoas que sofreram acidentes paralisantes.

**O resultado surpreendente:** Após cerca de um ano, os níveis de felicidade de ambos os grupos haviam retornado próximo ao que eram antes dos eventos.

## Por que evoluímos assim?

Do ponto de vista evolutivo, a adaptação hedônica faz sentido:

1. **Motivação contínua**: Se ficássemos eternamente satisfeitos após uma conquista, não teríamos motivação para buscar mais recursos.
2. **Recuperação de traumas**: A capacidade de se adaptar a perdas permite que continuemos funcionando após adversidades.
3. **Sensibilidade a mudanças**: Estar sempre em "baseline" nos torna sensíveis a novas ameaças ou oportunidades.

## O Problema Moderno

O que era adaptativo na savana se torna um problema na sociedade moderna:

- Compramos o carro novo → euforia → 6 meses depois, é só um carro
- Conseguimos a promoção → orgulho → 1 ano depois, queremos a próxima
- Mudamos para casa maior → satisfação → logo parece normal

## A Saída: Investir no Que Não Adapta

Pesquisas mostram que adaptamos MENOS a:

- **Relacionamentos profundos** (vs. bens materiais)
- **Experiências variadas** (vs. posses fixas)  
- **Práticas de gratidão** (que "resetam" a apreciação)
- **Ajudar outros** (o "helper's high" se renova)

> "A felicidade não é uma estação que você alcança, mas uma maneira de viajar." - Margaret Lee Runbeck`
        },
        {
          id: 'found-m1-c3',
          type: 'QUIZ',
          title: 'Teste: Mitos da Felicidade',
          description: 'Verifique o que você aprendeu sobre adaptação hedônica.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'q1',
              question: 'O que é adaptação hedônica?',
              options: [
                'A tendência de buscar sempre mais prazer',
                'O retorno ao nível base de felicidade após eventos',
                'A incapacidade de sentir emoções positivas',
                'A preferência por experiências prazerosas'
              ],
              correctIndex: 1,
              explanation: 'Adaptação hedônica é a tendência do nosso cérebro de retornar a um "set point" de felicidade após eventos positivos ou negativos significativos.'
            },
            {
              id: 'q2',
              question: 'No estudo de 1978, o que aconteceu com os ganhadores de loteria?',
              options: [
                'Permaneceram muito mais felizes por toda a vida',
                'Ficaram mais infelizes que antes',
                'Retornaram a níveis de felicidade próximos ao anterior',
                'Desenvolveram depressão severa'
              ],
              correctIndex: 2,
              explanation: 'O famoso estudo de Brickman mostrou que após cerca de um ano, os ganhadores de loteria tinham níveis de felicidade similares aos de antes do prêmio.'
            },
            {
              id: 'q3',
              question: 'Qual tipo de investimento tende a gerar felicidade mais duradoura?',
              options: [
                'Comprar um carro de luxo',
                'Reformar a casa',
                'Cultivar relacionamentos profundos',
                'Comprar roupas de marca'
              ],
              correctIndex: 2,
              explanation: 'Pesquisas mostram que adaptamos menos a relacionamentos e experiências sociais, tornando-os investimentos mais duradouros em bem-estar.'
            }
          ]
        },
        {
          id: 'found-m1-c4',
          type: 'REFLECTION',
          title: 'Reflexão: Suas "Chegadas"',
          description: 'Identifique momentos em que você pensou "serei feliz quando..."',
          duration: '10 min',
          xpReward: 40,
          reflectionPrompts: [
            'Pense em 3 conquistas importantes da sua vida. Como você se sentiu ao alcançá-las? E depois de alguns meses?',
            'Complete a frase: "Eu serei realmente feliz quando..." - agora analise criticamente essa crença.',
            'Que atividades você faz que te trazem felicidade durante o processo, não só no resultado?'
          ]
        },
        {
          id: 'found-m1-c5',
          type: 'EXERCISE',
          title: 'Exercício: Mapeando a Esteira Hedônica',
          description: 'Identifique padrões de adaptação na sua própria vida.',
          duration: '7 min',
          xpReward: 40,
          exerciseInstructions: `## Exercício: Mapeando sua Esteira Hedônica

**Objetivo:** Identificar padrões de adaptação hedônica em sua vida para fazer escolhas mais conscientes.

### Parte 1: Aquisições Recentes (5 min)

Liste 3 coisas que você comprou ou conquistou nos últimos 2 anos que você acreditava que te fariam feliz:

1. _______________ 
   - Felicidade inicial (1-10): ___
   - Felicidade atual (1-10): ___

2. _______________
   - Felicidade inicial (1-10): ___
   - Felicidade atual (1-10): ___

3. _______________
   - Felicidade inicial (1-10): ___
   - Felicidade atual (1-10): ___

### Parte 2: Análise

Some a queda total de felicidade. Isso representa a adaptação hedônica em ação.

### Parte 3: Redirecionamento

Agora pense: Se você investisse o mesmo tempo/dinheiro em experiências com pessoas queridas, qual seria o impacto?

**Compromisso:** Nas próximas 2 semanas, substituirei uma compra material por uma experiência social.`
        }
      ]
    },
    {
      id: 'found-m2',
      title: 'O Modelo PERMA+V',
      subtitle: 'Os 6 pilares do florescimento humano',
      description: 'Conheça o framework científico desenvolvido por Martin Seligman para uma vida plena e significativa.',
      pillar: 'FOUNDATION',
      icon: 'Hexagon',
      coverGradient: 'from-purple-600 to-indigo-600',
      xpTotal: 350,
      estimatedTime: '40 min',
      contents: [
        {
          id: 'found-m2-c1',
          type: 'VIDEO',
          title: 'Introdução ao PERMA+V',
          description: 'Martin Seligman e a revolução da Psicologia Positiva.',
          duration: '12 min',
          xpReward: 50,
          videoUrl: 'https://www.youtube.com/watch?v=9FBxfd7DL3E'
        },
        {
          id: 'found-m2-c2',
          type: 'ARTICLE',
          title: 'Os 6 Pilares Explicados',
          description: 'Deep dive em cada elemento do modelo PERMA+V.',
          duration: '10 min',
          xpReward: 50,
          articleContent: `# PERMA+V: O Mapa do Florescimento Humano

Em 2011, Martin Seligman, o pai da Psicologia Positiva, publicou seu modelo PERMA, posteriormente expandido com o V de Vitalidade. Aqui está o que cada pilar significa:

## P - Positive Emotions (Emoções Positivas)

Não é sobre sorrir o tempo todo. É sobre cultivar ativamente momentos de:
- **Alegria** - Prazer no momento presente
- **Gratidão** - Apreciação pelo que temos
- **Serenidade** - Paz interior e calma
- **Interesse** - Curiosidade e abertura
- **Esperança** - Otimismo sobre o futuro
- **Orgulho** - Satisfação com conquistas
- **Diversão** - Leveza e humor
- **Inspiração** - Elevação por excelência
- **Admiração** - Maravilhar-se com a grandeza
- **Amor** - Conexão profunda com outros

A pesquisadora Barbara Fredrickson descobriu que precisamos de uma proporção de pelo menos 3:1 de emoções positivas para negativas para "florescer".

## E - Engagement (Engajamento)

O estado de **Flow** descrito por Mihaly Csikszentmihalyi - quando você está tão absorvido em uma atividade que perde a noção do tempo.

Características do Flow:
- Desafio compatível com habilidade
- Objetivos claros
- Feedback imediato
- Concentração profunda
- Sensação de controle
- Perda da autoconsciência
- Distorção temporal

## R - Relationships (Relacionamentos)

Somos seres sociais. Estudos mostram que:
- O maior preditor de felicidade é a qualidade dos relacionamentos
- Solidão é tão prejudicial quanto fumar 15 cigarros/dia
- Conexões positivas fortalecem o sistema imunológico

## M - Meaning (Significado)

Pertencer e servir a algo maior que você mesmo. Pode vir de:
- Religião/espiritualidade
- Família
- Causas sociais
- Arte e criação
- Legado

Viktor Frankl mostrou que encontrar sentido é essencial até nas piores circunstâncias.

## A - Accomplishment (Realização)

A maestria e o senso de competência. Inclui:
- Estabelecer e alcançar metas
- Desenvolver habilidades
- Persistência e grit
- Celebrar conquistas

## V - Vitality (Vitalidade)

O corpo como fundação da mente:
- **Sono** - 7-9 horas de qualidade
- **Exercício** - Movimento regular
- **Nutrição** - Alimentação consciente
- **Natureza** - Contato com o verde

> "O florescimento não é um destino, é uma prática diária em múltiplas dimensões." - Martin Seligman`
        },
        {
          id: 'found-m2-c3',
          type: 'VIDEO',
          title: 'PERMA na Prática',
          description: 'Exemplos reais de como aplicar cada pilar no dia a dia.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://www.youtube.com/watch?v=GXy__kBVq1M'
        },
        {
          id: 'found-m2-c4',
          type: 'QUIZ',
          title: 'Teste: Dominando PERMA+V',
          description: 'Verifique seu entendimento do modelo.',
          duration: '8 min',
          xpReward: 60,
          quizQuestions: [
            {
              id: 'perma-q1',
              question: 'Qual pesquisador criou o modelo PERMA?',
              options: ['Daniel Goleman', 'Martin Seligman', 'Mihaly Csikszentmihalyi', 'Carol Dweck'],
              correctIndex: 1,
              explanation: 'Martin Seligman, considerado o pai da Psicologia Positiva, desenvolveu o modelo PERMA em 2011.'
            },
            {
              id: 'perma-q2',
              question: 'O que representa o "E" em PERMA?',
              options: ['Empatia', 'Engajamento', 'Energia', 'Esperança'],
              correctIndex: 1,
              explanation: 'O E representa Engagement (Engajamento), relacionado ao estado de Flow onde você está completamente absorvido em uma atividade.'
            },
            {
              id: 'perma-q3',
              question: 'Qual a proporção mínima de emoções positivas para negativas para florescer, segundo Barbara Fredrickson?',
              options: ['1:1', '2:1', '3:1', '5:1'],
              correctIndex: 2,
              explanation: 'A pesquisa de Fredrickson sugere uma proporção de pelo menos 3 emoções positivas para cada negativa para o florescimento.'
            },
            {
              id: 'perma-q4',
              question: 'O que o "V" de Vitalidade NÃO inclui diretamente?',
              options: ['Sono de qualidade', 'Exercício físico', 'Riqueza financeira', 'Nutrição adequada'],
              correctIndex: 2,
              explanation: 'Vitalidade foca nos aspectos físicos do bem-estar: sono, exercício, nutrição e contato com a natureza. Riqueza financeira não é um componente direto.'
            }
          ]
        },
        {
          id: 'found-m2-c5',
          type: 'EXERCISE',
          title: 'Autodiagnóstico PERMA+V',
          description: 'Avalie seu estado atual em cada pilar.',
          duration: '10 min',
          xpReward: 50,
          exerciseInstructions: `## Autodiagnóstico PERMA+V Rápido

Para cada pilar, avalie honestamente de 1 a 10 como você está NESTE MOMENTO da sua vida:

### P - Emoções Positivas
"Com que frequência experimento alegria, gratidão, curiosidade e outras emoções positivas?"
Minha nota: ___/10

### E - Engajamento  
"Tenho atividades que me absorvem completamente e me fazem perder a noção do tempo?"
Minha nota: ___/10

### R - Relacionamentos
"Tenho conexões profundas e significativas que me nutrem emocionalmente?"
Minha nota: ___/10

### M - Significado
"Sinto que minha vida tem um propósito maior? Contribuo para algo além de mim?"
Minha nota: ___/10

### A - Realização
"Estou progredindo em direção a metas importantes? Sinto-me competente?"
Minha nota: ___/10

### V - Vitalidade
"Cuido bem do meu corpo (sono, exercício, alimentação)?"
Minha nota: ___/10

---

**Análise:**
- Some seus pontos: ___/60
- Identifique seu pilar MAIS FORTE: ___
- Identifique seu pilar que precisa de MAIS ATENÇÃO: ___

**Próximo passo:** Foque primeiro no pilar mais fraco. Pequenas melhorias lá terão grande impacto geral!`
        }
      ]
    },
    {
      id: 'found-m3',
      title: 'Neurociência da Felicidade',
      subtitle: 'O que acontece no seu cérebro',
      description: 'Entenda como dopamina, serotonina, ocitocina e endorfina afetam seu bem-estar - e como hackear esses sistemas.',
      pillar: 'FOUNDATION',
      icon: 'Brain',
      coverGradient: 'from-pink-600 to-purple-600',
      xpTotal: 280,
      estimatedTime: '30 min',
      contents: [
        {
          id: 'found-m3-c1',
          type: 'VIDEO',
          title: 'O Quarteto da Felicidade',
          description: 'Dopamina, Serotonina, Ocitocina e Endorfina explicadas.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://www.youtube.com/watch?v=reyVGXYy2rQ'
        },
        {
          id: 'found-m3-c2',
          type: 'ARTICLE',
          title: 'Hackeando Seus Neurotransmissores',
          description: 'Formas naturais de ativar cada molécula da felicidade.',
          duration: '8 min',
          xpReward: 40,
          articleContent: `# Hackeando o Quarteto da Felicidade

Seu cérebro produz quatro substâncias químicas principais relacionadas à felicidade. Aqui está como ativar cada uma naturalmente:

## 🎯 DOPAMINA - A Molécula da Recompensa

**O que faz:** Motivação, prazer antecipado, foco
**Quando é liberada:** Ao alcançar metas, ao esperar recompensas

### Hacks de Dopamina:
1. **Quebre grandes metas em pequenas vitórias** - Cada check gera um pico
2. **Celebre pequenas conquistas** - Literalmente diga "consegui!"
3. **Crie listas de tarefas** - Riscar itens libera dopamina
4. **Estabeleça deadlines** - Urgência aumenta a liberação
5. **Busque novidades** - Novos estímulos ativam o sistema

⚠️ **Cuidado:** Redes sociais e jogos exploram dopamina de forma viciante.

---

## ☀️ SEROTONINA - A Molécula da Calma

**O que faz:** Humor estável, autoconfiança, sensação de importância
**Quando é liberada:** Ao sentir-se respeitado e valorizado

### Hacks de Serotonina:
1. **Tome sol pela manhã** - 15-20 min de luz natural
2. **Exercício aeróbico** - Corrida, natação, dança
3. **Pratique gratidão** - Relembrar conquistas passadas
4. **Ajude outros** - Sentir-se útil eleva serotonina
5. **Alimente-se bem** - 95% da serotonina é produzida no intestino

---

## 💕 OCITOCINA - A Molécula do Amor

**O que faz:** Vínculo, confiança, intimidade
**Quando é liberada:** Em conexões sociais e físicas

### Hacks de Ocitocina:
1. **Abraços de 20+ segundos** - O tempo mínimo para ativação
2. **Contato visual prolongado** - Mesmo com pets!
3. **Conversas profundas** - Vulnerabilidade gera conexão
4. **Toque físico** - Massagem, carinho
5. **Dar presentes** - A generosidade ativa ocitocina

---

## 🏃 ENDORFINA - O Analgésico Natural

**O que faz:** Alivia dor e estresse, gera euforia
**Quando é liberada:** Durante exercício intenso, riso, emoções fortes

### Hacks de Endorfina:
1. **Exercício intenso** - O famoso "runner's high"
2. **Rir de verdade** - Comédia, amigos engraçados
3. **Chorar** - Sim, lágrimas liberam endorfina!
4. **Comida picante** - A dor leve ativa o sistema
5. **Música que arrepia** - Aquela que dá calafrios

---

## 🧠 O Hack Supremo: Combine Todos

Uma atividade que combine os quatro:
- Faça exercício (endorfina + dopamina)
- Com um amigo (ocitocina)
- Ao ar livre, no sol (serotonina)
- Com pequenas metas (dopamina extra)

**Exemplo perfeito:** Caminhada no parque com um amigo, celebrando cada volta completada.`
        },
        {
          id: 'found-m3-c3',
          type: 'QUIZ',
          title: 'Quiz: Neuroquímica do Bem-Estar',
          description: 'Teste seu conhecimento sobre os neurotransmissores.',
          duration: '5 min',
          xpReward: 40,
          quizQuestions: [
            {
              id: 'neuro-q1',
              question: 'Qual neurotransmissor é liberado ao alcançar metas e riscar itens de uma lista?',
              options: ['Serotonina', 'Ocitocina', 'Dopamina', 'Endorfina'],
              correctIndex: 2,
              explanation: 'Dopamina é a molécula da recompensa, liberada quando alcançamos objetivos ou antecipamos prazeres.'
            },
            {
              id: 'neuro-q2',
              question: 'Quanto tempo de abraço é necessário para ativar a liberação de ocitocina?',
              options: ['5 segundos', '10 segundos', '20 segundos', '1 minuto'],
              correctIndex: 2,
              explanation: 'Pesquisas indicam que abraços de 20 segundos ou mais são necessários para uma liberação significativa de ocitocina.'
            },
            {
              id: 'neuro-q3',
              question: 'Onde é produzida a maior parte da serotonina do corpo?',
              options: ['Cérebro', 'Coração', 'Intestino', 'Pele'],
              correctIndex: 2,
              explanation: 'Surpreendentemente, cerca de 95% da serotonina do corpo é produzida no intestino, destacando a conexão intestino-cérebro.'
            }
          ]
        },
        {
          id: 'found-m3-c4',
          type: 'EXERCISE',
          title: 'Plano Semanal de Neurotransmissores',
          description: 'Crie uma rotina para ativar cada molécula da felicidade.',
          duration: '7 min',
          xpReward: 50,
          exerciseInstructions: `## Seu Plano Semanal de Neurotransmissores

Preencha com atividades específicas que você fará para ativar cada molécula:

### Segunda-feira - DOPAMINA
Meta pequena que vou completar: _____________
Como vou celebrar: _____________

### Terça-feira - SEROTONINA  
Horário do sol da manhã: _____________
Ato de gentileza planejado: _____________

### Quarta-feira - OCITOCINA
Pessoa com quem terei conexão profunda: _____________
Tipo de contato físico/social: _____________

### Quinta-feira - ENDORFINA
Exercício que farei: _____________
Algo que me fará rir: _____________

### Sexta-feira - COMBO
Atividade que combine pelo menos 2: _____________

### Fim de semana - EXPERIMENTO
Algo novo que tentarei: _____________

---

**Compromisso:** Nas próximas 2 semanas, seguirei este plano e observarei como me sinto!`
        }
      ]
    },
    {
      id: 'found-m4',
      title: 'Mentalidade de Crescimento',
      subtitle: 'O poder do "ainda"',
      description: 'Desenvolva uma mentalidade que abraça desafios e vê erros como oportunidades de aprendizado.',
      pillar: 'FOUNDATION',
      icon: 'TrendingUp',
      coverGradient: 'from-cyan-500 to-blue-600',
      xpTotal: 270,
      estimatedTime: '25 min',
      contents: [
        {
          id: 'found-m4-c1',
          type: 'VIDEO',
          title: 'Fixed vs Growth Mindset',
          description: 'A pesquisa de Carol Dweck que mudou a educação.',
          duration: '8 min',
          xpReward: 40,
          videoUrl: 'https://www.youtube.com/watch?v=M1CHPnZfFmU'
        },
        {
          id: 'found-m4-c2',
          type: 'ARTICLE',
          title: 'O Poder do "Ainda"',
          description: 'Como uma palavra pode transformar sua relação com falhas.',
          duration: '6 min',
          xpReward: 35,
          articleContent: `# O Poder Transformador do "Ainda"

Em uma escola de Chicago, os alunos que não passavam em uma matéria não recebiam uma nota "F" de "Fail". Recebiam "Not Yet" - Ainda Não.

Essa pequena mudança transformou a forma como os estudantes viam o fracasso: não como um veredito permanente, mas como um ponto na jornada.

## Fixed Mindset vs Growth Mindset

A psicóloga Carol Dweck identificou duas formas de encarar habilidades:

### Mentalidade Fixa (Fixed)
- "Sou inteligente ou não sou"
- "Se preciso de esforço, não tenho talento"
- "Erros provam minha incapacidade"
- Evita desafios para não parecer incompetente

### Mentalidade de Crescimento (Growth)
- "Posso desenvolver qualquer habilidade"
- "Esforço é o caminho para maestria"
- "Erros são informação para melhorar"
- Busca desafios como oportunidades

## A Neurociência do "Ainda"

Estudos de neuroimagem mostram que pessoas com growth mindset têm:
- Maior ativação no córtex pré-frontal (aprendizado)
- Menos ativação na amígdala (medo)
- Mais conexões neurais após erros

O cérebro deles literalmente trata erros como dados, não como ameaças.

## Como Desenvolver Growth Mindset

### 1. Adicione "Ainda" às Suas Frases
- ❌ "Não sei fazer isso"
- ✅ "Não sei fazer isso AINDA"

### 2. Celebre o Processo, Não Só o Resultado
- ❌ "Você é tão inteligente!"
- ✅ "Adorei ver quanto esforço você colocou!"

### 3. Reframe Erros como Experimentos
- ❌ "Eu falhei"
- ✅ "Descobri uma forma que não funciona"

### 4. Use "Ainda" com Outros
- "Você não conseguiu ainda"
- "Não dominamos isso ainda"

> "O único fracasso real é parar de tentar." - Carol Dweck`
        },
        {
          id: 'found-m4-c3',
          type: 'QUIZ',
          title: 'Qual Sua Mentalidade?',
          description: 'Descubra sua tendência entre Fixed e Growth.',
          duration: '5 min',
          xpReward: 45,
          quizQuestions: [
            {
              id: 'gm-q1',
              question: 'Você recebe feedback crítico sobre um projeto. Sua primeira reação é:',
              options: [
                'Sentir que atacaram sua capacidade',
                'Agradecer e anotar pontos de melhoria',
                'Justificar cada ponto criticado',
                'Ignorar, pois a pessoa não entende'
              ],
              correctIndex: 1,
              explanation: 'A mentalidade de crescimento vê feedback como informação valiosa para desenvolvimento, não como ataque pessoal.'
            },
            {
              id: 'gm-q2',
              question: 'Você tenta algo novo e falha na primeira tentativa. O que pensa?',
              options: [
                '"Não sou bom nisso"',
                '"Agora sei o que não funciona, vou tentar diferente"',
                '"Deveria ter escolhido algo mais fácil"',
                '"Algumas pessoas simplesmente não têm talento"'
              ],
              correctIndex: 1,
              explanation: 'A mentalidade de crescimento trata falhas como experimentos que fornecem dados para a próxima tentativa.'
            },
            {
              id: 'gm-q3',
              question: 'Qual frase representa a mentalidade de crescimento?',
              options: [
                '"Você é um gênio!"',
                '"Algumas pessoas nascem com talento"',
                '"Adorei ver quanto esforço você colocou"',
                '"Não se preocupe, nem todos são bons em tudo"'
              ],
              correctIndex: 2,
              explanation: 'Elogiar o esforço e o processo, não o talento inato, promove mentalidade de crescimento.'
            }
          ]
        },
        {
          id: 'found-m4-c4',
          type: 'EXERCISE',
          title: 'Reframe Challenge',
          description: 'Transforme frases de mentalidade fixa em crescimento.',
          duration: '6 min',
          xpReward: 50,
          exerciseInstructions: `## Exercício: Reframe das Crenças Limitantes

### Parte 1: Transforme as Frases

Para cada frase de mentalidade fixa, escreva uma versão com mentalidade de crescimento:

1. "Eu sou péssimo em matemática"
   → "_________________________________"

2. "Ela é naturalmente talentosa, eu nunca serei assim"
   → "_________________________________"

3. "Se eu pedir ajuda, vão achar que sou burro"
   → "_________________________________"

4. "Não adianta tentar, sempre foi assim"
   → "_________________________________"

5. "Errei de novo, sou um fracasso"
   → "_________________________________"

---

### Parte 2: Suas Próprias Crenças

Identifique 3 áreas da sua vida onde você tem mentalidade fixa:

1. Área: _____________
   Crença limitante: "_____________"
   Reframe: "_____________"

2. Área: _____________
   Crença limitante: "_____________"  
   Reframe: "_____________"

3. Área: _____________
   Crença limitante: "_____________"
   Reframe: "_____________"

---

### Parte 3: Compromisso

"Esta semana, quando perceber um pensamento de mentalidade fixa, vou pausar e adicionar a palavra 'AINDA'."

Assinatura: ________________
Data: ________________`
        }
      ]
    }
  ]
};

// ============================================
// COURSE 2: EMOÇÕES POSITIVAS (P)
// ============================================
const COURSE_POSITIVE_EMOTIONS: Course = {
  id: 'positive-emotions',
  title: 'Cultivando Emoções Positivas',
  subtitle: 'Amplie sua experiência de alegria',
  description: 'Aprenda técnicas baseadas em ciência para cultivar gratidão, savoring, e outras emoções que expandem sua mente e constroem recursos.',
  pillar: 'P',
  icon: 'Sun',
  difficulty: 'INICIANTE',
  totalXp: 900,
  totalTime: '1h 45min',
  modules: [
    {
      id: 'pe-m1',
      title: 'A Ciência da Gratidão',
      subtitle: 'O antídoto para a adaptação hedônica',
      description: 'Por que gratidão é considerada o "superpower" da psicologia positiva e como praticá-la efetivamente.',
      pillar: 'P',
      icon: 'Heart',
      coverGradient: 'from-yellow-500 to-orange-500',
      xpTotal: 300,
      estimatedTime: '35 min',
      contents: [
        {
          id: 'pe-m1-c1',
          type: 'VIDEO',
          title: 'Por Que Gratidão Funciona',
          description: 'A neurociência por trás do poder da gratidão.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://www.youtube.com/watch?v=WPPPFqsECz0'
        },
        {
          id: 'pe-m1-c2',
          type: 'ARTICLE',
          title: '21 Dias de Gratidão',
          description: 'O protocolo científico para criar um hábito de gratidão.',
          duration: '7 min',
          xpReward: 40,
          articleContent: `# O Protocolo de 21 Dias de Gratidão

Robert Emmons, o maior pesquisador de gratidão do mundo, desenvolveu intervenções simples com resultados impressionantes.

## Os Benefícios Comprovados

Participantes de estudos de gratidão relataram:
- 25% mais felicidade
- 10% menos sintomas físicos
- Mais horas de exercício
- Mais otimismo sobre a semana seguinte
- Maior qualidade do sono
- Maior senso de conexão com outros

## O Protocolo Original

**Duração:** 21 dias consecutivos
**Tempo:** 5 minutos antes de dormir

### Como Fazer:

1. **Escolha 3 coisas boas** que aconteceram hoje
2. **Seja específico** - não "família", mas "o abraço do meu filho quando cheguei"
3. **Anote por que** aconteceram - isso gera senso de agência
4. **Sinta** a gratidão, não apenas pense nela

### Exemplo:

❌ "Sou grato pela minha saúde"
✅ "Sou grato por ter conseguido subir as escadas sem cansar hoje, porque tenho me exercitado regularmente"

## Variações Avançadas

### Carta de Gratidão (Seligman)
Escreva uma carta de 300 palavras para alguém que impactou sua vida. Entregue pessoalmente e leia em voz alta.

### Visita de Gratidão
Faça uma visita surpresa a alguém a quem nunca agradeceu adequadamente.

### Gratidão Negativa
Imagine como seria sua vida SEM algo que você tem. Isso amplifica a apreciação.

> "Não é a felicidade que nos torna gratos, mas a gratidão que nos torna felizes." - David Steindl-Rast`
        },
        {
          id: 'pe-m1-c3',
          type: 'EXERCISE',
          title: 'Diário de Gratidão',
          description: 'Inicie sua prática de gratidão agora.',
          duration: '8 min',
          xpReward: 60,
          exerciseInstructions: `## Seu Primeiro Exercício de Gratidão

### 3 Coisas Boas de Hoje

Pense nas últimas 24 horas e identifique 3 momentos positivos, por menores que sejam:

**1. O que aconteceu:**
_________________________________

**Por que isso aconteceu?**
_________________________________

**Como me senti?**
_________________________________

---

**2. O que aconteceu:**
_________________________________

**Por que isso aconteceu?**
_________________________________

**Como me senti?**
_________________________________

---

**3. O que aconteceu:**
_________________________________

**Por que isso aconteceu?**
_________________________________

**Como me senti?**
_________________________________

---

### Reflexão

Ao pensar nessas 3 coisas, o que você percebe sobre seu dia que não tinha notado antes?

_________________________________

### Compromisso

"Pelos próximos 7 dias, farei este exercício todas as noites antes de dormir."

⬜ Aceito este desafio!`
        },
        {
          id: 'pe-m1-c4',
          type: 'QUIZ',
          title: 'Quiz: Gratidão',
          description: 'Teste seu conhecimento sobre a ciência da gratidão.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'grat-q1',
              question: 'Segundo pesquisas, praticar gratidão por 21 dias aumenta a felicidade em aproximadamente:',
              options: ['5%', '10%', '25%', '50%'],
              correctIndex: 2,
              explanation: 'Estudos de Robert Emmons mostraram um aumento de cerca de 25% nos níveis de felicidade reportados após práticas regulares de gratidão.'
            },
            {
              id: 'grat-q2',
              question: 'Qual é a melhor forma de praticar gratidão?',
              options: [
                'Pensar vagamente em coisas boas',
                'Ser específico e anotar o porquê',
                'Apenas dizer "obrigado" mais vezes',
                'Meditar sobre gratidão abstrata'
              ],
              correctIndex: 1,
              explanation: 'Pesquisas mostram que a especificidade e a reflexão sobre as causas amplificam significativamente os benefícios da prática de gratidão.'
            }
          ]
        }
      ]
    },
    {
      id: 'pe-m2',
      title: 'Savoring: A Arte de Saborear',
      subtitle: 'Amplifique os momentos positivos',
      description: 'Aprenda a extrair mais felicidade das experiências positivas através de técnicas de savoring.',
      pillar: 'P',
      icon: 'Sparkles',
      coverGradient: 'from-amber-500 to-yellow-400',
      xpTotal: 280,
      estimatedTime: '30 min',
      contents: [
        {
          id: 'pe-m2-c1',
          type: 'VIDEO',
          title: 'O Que é Savoring',
          description: 'Como prolongar e intensificar experiências positivas.',
          duration: '8 min',
          xpReward: 45,
          videoUrl: 'https://www.youtube.com/watch?v=SqGRnlXplx0'
        },
        {
          id: 'pe-m2-c2',
          type: 'ARTICLE',
          title: 'Técnicas de Savoring',
          description: '10 formas de amplificar a felicidade do momento.',
          duration: '6 min',
          xpReward: 40,
          articleContent: `# Savoring: Extraindo Mais Felicidade dos Bons Momentos

Fred Bryant, da Loyola University, é o principal pesquisador de savoring - a capacidade de gerar, intensificar e prolongar o prazer.

## O Problema: Passamos Correndo pelos Bons Momentos

Quantas vezes você:
- Comeu algo delicioso enquanto olhava o celular?
- Recebeu um elogio e rapidamente mudou de assunto?
- Teve um momento lindo e já pensou no próximo compromisso?

Savoring é o antídoto para essa "pressa hedônica".

## 10 Técnicas de Savoring

### 1. COMPARTILHAR
Conte para alguém sobre a experiência positiva. Reviver verbalmente amplifica.

### 2. CONSTRUIR MEMÓRIAS
Tire fotos mentais. Grave detalhes sensoriais conscientemente.

### 3. AUTOPARABENIZAR
Reconheça seu papel em criar o momento positivo.

### 4. AGUÇAR PERCEPÇÕES
Foque em detalhes específicos - o aroma, a textura, os sons.

### 5. ABSORÇÃO
Deixe-se perder no momento sem analisar.

### 6. EXPRESSAR FISICAMENTE
Sorria, pule, dance - o corpo amplifica a emoção.

### 7. COMPARAR
Lembre de quando você não tinha isso - contraste gera apreciação.

### 8. CONTAGEM DE BÊNÇÃOS
Note a raridade e o privilégio do momento.

### 9. PROLONGAR
Estique o momento conscientemente. Coma mais devagar. Fique mais um pouco.

### 10. VIAGEM TEMPORAL
Relembre momentos passados ou antecipe futuros para multiplicar a alegria.

## Os 3 Tipos de Savoring

1. **Reminiscing** - Saborear o passado através de memórias
2. **Savoring the moment** - Amplificar o presente
3. **Anticipating** - Saborear o futuro através de expectativas

> "A felicidade não é ter o que você quer, mas querer o que você tem." - Fred Bryant`
        },
        {
          id: 'pe-m2-c3',
          type: 'EXERCISE',
          title: 'Prática de Savoring',
          description: 'Exercício guiado para amplificar um momento positivo.',
          duration: '10 min',
          xpReward: 55,
          exerciseInstructions: `## Exercício de Savoring: Foto Mental

### Parte 1: Escolha um Momento Positivo Recente

Pense em algo bom que aconteceu nas últimas 48 horas. Pode ser pequeno - um café gostoso, um sorriso, um momento de paz.

O momento: _______________________

### Parte 2: Aguçando Percepções

Feche os olhos e volte mentalmente a esse momento. Responda:

**O que você VIA?**
_________________________________

**O que você OUVIA?**
_________________________________

**O que você SENTIA no corpo?**
_________________________________

**Qual era o AROMA?**
_________________________________

**Qual era o SABOR (se aplicável)?**
_________________________________

### Parte 3: Amplificação

**Por que esse momento foi positivo para você?**
_________________________________

**O que você fez para que ele acontecesse?**
_________________________________

**Quão raro é ter momentos assim?**
_________________________________

### Parte 4: Expressão

Agora, sorria. Permita-se sentir a alegria desse momento novamente.

Descreva em uma frase como você está se sentindo agora:
_________________________________

### Compromisso

"Esta semana, escolherei conscientemente 1 momento por dia para praticar savoring completo."

⬜ Aceito o desafio!`
        },
        {
          id: 'pe-m2-c4',
          type: 'QUIZ',
          title: 'Quiz: Savoring',
          description: 'Verifique seu entendimento sobre amplificação de emoções positivas.',
          duration: '5 min',
          xpReward: 40,
          quizQuestions: [
            {
              id: 'sav-q1',
              question: 'Qual das opções NÃO é uma técnica de savoring?',
              options: [
                'Compartilhar a experiência com outros',
                'Analisar criticamente cada detalhe',
                'Focar em detalhes sensoriais',
                'Expressar fisicamente a alegria'
              ],
              correctIndex: 1,
              explanation: 'Análise crítica pode tirar você do momento presente. Savoring envolve absorção e presença, não julgamento analítico.'
            },
            {
              id: 'sav-q2',
              question: 'Quais são os 3 tipos de savoring segundo Fred Bryant?',
              options: [
                'Visual, auditivo e cinestésico',
                'Reminiscing, presente e antecipação',
                'Físico, emocional e mental',
                'Individual, social e espiritual'
              ],
              correctIndex: 1,
              explanation: 'Fred Bryant identificou três dimensões temporais de savoring: reminiscing (passado), savoring the moment (presente) e anticipating (futuro).'
            }
          ]
        }
      ]
    },
    {
      id: 'pe-m3',
      title: 'Ressignificando Emoções Negativas',
      subtitle: 'Ansiedade x Excitação',
      description: 'Aprenda a usar a intensidade das emoções negativas a seu favor através do reframe cognitivo.',
      pillar: 'P',
      icon: 'RefreshCw',
      coverGradient: 'from-rose-500 to-pink-600',
      xpTotal: 320,
      estimatedTime: '40 min',
      contents: [
        {
          id: 'pe-m3-c1',
          type: 'VIDEO',
          title: 'Ansiedade e Excitação: Gêmeos Idênticos',
          description: 'Por que seu corpo não sabe a diferença entre nervosismo e empolgação.',
          duration: '12 min',
          xpReward: 55,
          videoUrl: 'https://www.youtube.com/watch?v=ZidGozDhOjg'
        },
        {
          id: 'pe-m3-c2',
          type: 'ARTICLE',
          title: 'O Poder do Reframe',
          description: 'Como mudar o significado muda a experiência.',
          duration: '8 min',
          xpReward: 45,
          articleContent: `# De Ansiedade para Excitação: O Reframe que Muda Tudo

Pesquisadora Alison Wood Brooks, de Harvard, descobriu algo fascinante: você pode transformar ansiedade em performance simplesmente mudando como você rotula a sensação.

## O Experimento

Participantes foram colocados em situações estressantes (karaoke, falar em público, teste de matemática). Foram divididos em grupos:

- Grupo 1: "Diga 'estou ansioso'"
- Grupo 2: "Diga 'estou animado'"
- Grupo 3: "Tente se acalmar"

### Resultados Surpreendentes

O Grupo 2 ("estou animado") teve MELHOR performance em todas as tarefas!

Por quê? Porque:
1. Ansiedade e excitação são fisiologicamente quase idênticas
2. Ambas são estados de alta energia (arousal)
3. Tentar "se acalmar" requer ir de alta para baixa energia - difícil!
4. Relabeling mantém a energia mas muda a interpretação

## A Neurociência do Reframe

Quando você rotula uma emoção, ativa o córtex pré-frontal, que pode modular a amígdala (centro do medo). Isso é chamado de "affect labeling" e tem efeitos calmantes mesmo quando o rótulo não muda a situação.

## Como Praticar

### 1. Reconheça os Sinais Físicos
- Coração acelerado
- Mãos suadas
- Respiração curta
- Borboletas no estômago

### 2. Nomeie Diferente
- ❌ "Estou nervoso"
- ✅ "Meu corpo está se preparando"
- ✅ "Estou animado para isso"
- ✅ "É assim que me sinto quando algo importante vai acontecer"

### 3. Use o Físico a Seu Favor
A energia está lá - use-a! Fale com mais ênfase, gesticule mais, coloque paixão.

## Outros Reframes Poderosos

| Emoção Original | Reframe |
|-----------------|---------|
| Medo | Coragem (medo + ação) |
| Raiva | Paixão (energia + direção) |
| Tristeza | Amor (pelo que você valoriza) |
| Frustração | Aprendizado (informação útil) |
| Tédio | Curiosidade (oportunidade de explorar) |

> "Entre o estímulo e a resposta há um espaço. Nesse espaço está nosso poder de escolher nossa resposta." - Viktor Frankl`
        },
        {
          id: 'pe-m3-c3',
          type: 'EXERCISE',
          title: 'Laboratório de Reframe',
          description: 'Pratique transformar emoções desafiadoras.',
          duration: '10 min',
          xpReward: 60,
          exerciseInstructions: `## Laboratório de Reframe Emocional

### Parte 1: Mapeie suas Respostas

Pense em uma situação recente que te causou emoção negativa:

**A situação:** _______________________

**A emoção que senti:** _______________________

**Sensações físicas que notei:**
⬜ Coração acelerado
⬜ Mãos suadas
⬜ Respiração curta
⬜ Tensão muscular
⬜ Borboletas no estômago
⬜ Outras: _______________________

### Parte 2: Reframe

**Se essa mesma sensação física fosse EXCITAÇÃO, o que significaria?**
_________________________________

**Se fosse meu corpo se PREPARANDO para algo importante?**
_________________________________

**Se fosse sinal de que isso IMPORTA para mim?**
_________________________________

### Parte 3: Experimento Mental

Imagine-se nessa situação novamente. Mas agora, em vez de pensar "estou ansioso/nervoso", diga em voz alta:

"Estou animado(a) para isso!"

Como isso muda a sensação?
_________________________________

### Parte 4: Plano de Ação

Próxima vez que sentir [emoção negativa que você identificou]:

1. Vou pausar e notar as sensações físicas
2. Vou dizer: "_______________________"
3. Vou usar a energia para: _______________________

### Compromisso

"Esta semana, praticarei reframe pelo menos 3 vezes quando sentir emoções intensas."

⬜ Aceito o desafio!`
        },
        {
          id: 'pe-m3-c4',
          type: 'QUIZ',
          title: 'Quiz: Reframe Emocional',
          description: 'Teste seu conhecimento sobre ressignificação.',
          duration: '5 min',
          xpReward: 45,
          quizQuestions: [
            {
              id: 'ref-q1',
              question: 'No experimento de Alison Wood Brooks, qual grupo teve melhor performance?',
              options: [
                'O grupo que disse "estou ansioso"',
                'O grupo que disse "estou animado"',
                'O grupo que tentou se acalmar',
                'Todos tiveram performance igual'
              ],
              correctIndex: 1,
              explanation: 'O grupo que rotulou a sensação como "animação" teve melhor performance porque manteve a energia alta mas com interpretação positiva.'
            },
            {
              id: 'ref-q2',
              question: 'Por que tentar "se acalmar" quando ansioso geralmente não funciona bem?',
              options: [
                'Porque acalmar é impossível',
                'Porque requer ir de alta para baixa energia, o que é difícil',
                'Porque não é científico',
                'Porque apenas medicação funciona'
              ],
              correctIndex: 1,
              explanation: 'Passar de um estado de alta ativação (ansiedade) para baixa ativação (calma) requer muito esforço cognitivo. É mais fácil redirecionar a energia para outro estado de alta ativação (excitação).'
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
  subtitle: 'Domine o estado de engajamento total',
  description: 'Descubra como entrar no estado de flow - a experiência ótima onde você está completamente absorvido e performando no seu melhor.',
  pillar: 'E',
  icon: 'Zap',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 850,
  totalTime: '1h 40min',
  modules: [
    {
      id: 'eng-m1',
      title: 'Anatomia do Flow',
      subtitle: 'O que é e como funciona',
      description: 'Entenda o conceito de flow desenvolvido por Csikszentmihalyi e suas 8 características.',
      pillar: 'E',
      icon: 'Activity',
      coverGradient: 'from-orange-500 to-red-500',
      xpTotal: 300,
      estimatedTime: '35 min',
      contents: [
        {
          id: 'eng-m1-c1',
          type: 'VIDEO',
          title: 'O Estado de Flow',
          description: 'Mihaly Csikszentmihalyi e a descoberta da experiência ótima.',
          duration: '12 min',
          xpReward: 55,
          videoUrl: 'https://example.com/flow1'
        },
        {
          id: 'eng-m1-c2',
          type: 'ARTICLE',
          title: 'As 8 Características do Flow',
          description: 'Como saber quando você está em flow.',
          duration: '8 min',
          xpReward: 45,
          articleContent: `# As 8 Características do Estado de Flow

Mihaly Csikszentmihalyi (pronuncia-se "tchik-sent-mi-rai") passou décadas estudando quando as pessoas se sentem mais vivas e engajadas. Ele chamou esse estado de "Flow" - uma experiência ótima de absorção total.

## As 8 Características

### 1. Equilíbrio Desafio-Habilidade
A atividade não pode ser fácil demais (tédio) nem difícil demais (ansiedade). O "sweet spot" é quando o desafio está ligeiramente acima da sua habilidade atual.

### 2. Fusão de Ação e Consciência
Você não está "pensando sobre" fazer a atividade - você está fazendo. O fazer e o ser se fundem.

### 3. Metas Claras
Você sabe exatamente o que precisa fazer a cada momento. Não há ambiguidade sobre o próximo passo.

### 4. Feedback Imediato
Você sabe instantaneamente se está indo bem. Um músico ouve as notas, um atleta sente o movimento.

### 5. Concentração Intensa
Sua atenção está totalmente focada no que está fazendo. Preocupações do dia a dia desaparecem.

### 6. Sensação de Controle
Você sente que pode lidar com a situação, mesmo que seja desafiadora.

### 7. Perda da Autoconsciência
Você para de se preocupar com como está parecendo ou o que os outros pensam.

### 8. Distorção Temporal
O tempo parece passar diferente - geralmente mais rápido, mas às vezes mais lento.

## Onde as Pessoas Encontram Flow

Csikszentmihalyi descobriu que flow acontece mais em:
- Esportes e atividades físicas
- Jogos e games
- Criação artística
- Trabalho desafiador
- Conversas profundas
- Hobbies que exigem habilidade

## O Paradoxo do Flow

Curiosamente, as pessoas relatam mais experiências de flow no TRABALHO do que no lazer passivo (TV, scrolling). Mas quando perguntadas onde preferem estar, dizem "em casa relaxando".

Isso sugere que buscamos o que é fácil, não o que nos faz florescer.

> "O melhor momento geralmente ocorre quando o corpo ou a mente de uma pessoa está esticado até seus limites em um esforço voluntário para realizar algo difícil e que vale a pena." - Csikszentmihalyi`
        },
        {
          id: 'eng-m1-c3',
          type: 'QUIZ',
          title: 'Quiz: Entendendo Flow',
          description: 'Teste seu conhecimento sobre o estado de flow.',
          duration: '5 min',
          xpReward: 50,
          quizQuestions: [
            {
              id: 'flow-q1',
              question: 'O que acontece quando o desafio é muito maior que a habilidade?',
              options: ['Flow', 'Tédio', 'Ansiedade', 'Relaxamento'],
              correctIndex: 2,
              explanation: 'Quando o desafio excede muito a habilidade, sentimos ansiedade. Flow requer um equilíbrio onde o desafio está ligeiramente acima da habilidade.'
            },
            {
              id: 'flow-q2',
              question: 'Qual NÃO é uma característica do estado de flow?',
              options: [
                'Concentração intensa',
                'Multitasking eficiente',
                'Perda da noção do tempo',
                'Feedback imediato'
              ],
              correctIndex: 1,
              explanation: 'Flow requer foco total em uma única atividade. Multitasking é o oposto do estado de flow.'
            },
            {
              id: 'flow-q3',
              question: 'Segundo pesquisas, onde as pessoas experimentam mais flow?',
              options: [
                'Assistindo TV',
                'Em redes sociais',
                'No trabalho desafiador',
                'Dormindo'
              ],
              correctIndex: 2,
              explanation: 'Paradoxalmente, as pessoas relatam mais experiências de flow em atividades desafiadoras como trabalho do que em lazer passivo.'
            }
          ]
        },
        {
          id: 'eng-m1-c4',
          type: 'EXERCISE',
          title: 'Mapeando Seu Flow',
          description: 'Identifique atividades que te colocam em flow.',
          duration: '10 min',
          xpReward: 50,
          exerciseInstructions: `## Mapeamento de Flow Pessoal

### Parte 1: Identificando Experiências de Flow

Pense nas últimas semanas. Liste 3 momentos em que você estava tão absorvido que perdeu a noção do tempo:

**Momento 1:**
Atividade: _______________________
O que tornava desafiador: _______________________
Que habilidade você usava: _______________________

**Momento 2:**
Atividade: _______________________
O que tornava desafiador: _______________________
Que habilidade você usava: _______________________

**Momento 3:**
Atividade: _______________________
O que tornava desafiador: _______________________
Que habilidade você usava: _______________________

### Parte 2: Análise de Padrões

O que essas 3 atividades têm em comum?
_________________________________

### Parte 3: O Gráfico Desafio x Habilidade

Para cada atividade abaixo, marque onde você se sente:

Trabalho/Estudo:
⬜ Tédio (fácil demais)
⬜ Flow (desafiador, mas possível)
⬜ Ansiedade (difícil demais)

Hobbies:
⬜ Tédio
⬜ Flow
⬜ Ansiedade

Redes Sociais:
⬜ Tédio
⬜ Flow
⬜ Ansiedade

### Parte 4: Plano de Ação

Como você pode criar mais oportunidades de flow esta semana?

Atividade que vou fazer: _______________________
Quando: _______________________
Como vou aumentar levemente o desafio: _______________________`
        }
      ]
    },
    {
      id: 'eng-m2',
      title: 'Entrando em Flow',
      subtitle: 'Técnicas práticas para ativar o estado',
      description: 'Aprenda protocolos concretos para facilitar a entrada no estado de flow.',
      pillar: 'E',
      icon: 'Play',
      coverGradient: 'from-red-500 to-pink-500',
      xpTotal: 280,
      estimatedTime: '32 min',
      contents: [
        {
          id: 'eng-m2-c1',
          type: 'VIDEO',
          title: 'Rituais de Entrada em Flow',
          description: 'Como criar condições ideais para o flow acontecer.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://example.com/flow2'
        },
        {
          id: 'eng-m2-c2',
          type: 'ARTICLE',
          title: 'O Protocolo Flow',
          description: '5 passos para entrar em flow consistentemente.',
          duration: '7 min',
          xpReward: 40,
          articleContent: `# O Protocolo Flow: 5 Passos para o Estado Ótimo

Baseado em pesquisas de Steven Kotler e do Flow Research Collective, aqui está um protocolo prático para facilitar a entrada em flow.

## Fase 1: LUTA (Struggle)

Paradoxalmente, o flow geralmente é precedido por frustração. Seu cérebro precisa "carregar" o problema.

- Enfrente o desafio diretamente
- Aceite que vai ser difícil no início
- Não desista nos primeiros 10-15 minutos

## Fase 2: LIBERAÇÃO (Release)

Depois de lutar, dê um passo atrás:
- Faça uma pausa curta
- Caminhe brevemente
- Tome um café
- Deixe o subconsciente trabalhar

## Fase 3: FLOW

Se as condições estiverem certas, o flow emerge naturalmente.

## O Protocolo de 5 Passos

### Passo 1: Elimine Distrações (5 min antes)
- Celular em modo avião
- Notificações desligadas
- Ambiente organizado
- Fones de ouvido (opcional: música instrumental)

### Passo 2: Defina Uma Meta Clara
- O que você vai produzir/fazer?
- Como saberá que terminou?
- Anote: "Nos próximos 60 min, vou ___"

### Passo 3: Calibre o Desafio
- Fácil demais? Aumente a complexidade ou velocidade
- Difícil demais? Divida em partes menores
- Ajuste até sentir um leve "stretch"

### Passo 4: Use um Timer
- Técnica Pomodoro: 25 min foco, 5 min pausa
- Deep Work: 60-90 min de trabalho ininterrupto
- Escolha e comprometa-se

### Passo 5: Comece Pela Tarefa Mais Atraente
- Momentum gera flow
- Vitórias iniciais sustentam foco
- Deixe o mais chato para depois (ou nunca)

## Gatilhos de Flow

### Externos:
- Ambiente rico em novidade
- Complexidade/imprevisibilidade
- Risco (físico, social, criativo)

### Internos:
- Curiosidade intensa
- Paixão pelo assunto
- Clareza de propósito

> "O flow é mais provável de acontecer quando você está fazendo sua atividade favorita." - Csikszentmihalyi`
        },
        {
          id: 'eng-m2-c3',
          type: 'EXERCISE',
          title: 'Criando Seu Ritual de Flow',
          description: 'Desenvolva uma rotina pessoal para entrar em flow.',
          duration: '8 min',
          xpReward: 55,
          exerciseInstructions: `## Seu Ritual Personalizado de Flow

### Parte 1: Preparação do Ambiente

Onde você entrará em flow?
Local: _______________________

O que precisa remover:
⬜ Celular da vista
⬜ Notificações do computador
⬜ Pessoas/interrupções
⬜ Bagunça visual
⬜ Outro: _______________________

O que precisa adicionar:
⬜ Fones de ouvido
⬜ Água/café
⬜ Iluminação adequada
⬜ Música específica
⬜ Outro: _______________________

### Parte 2: Gatilho de Início

Escolha um "ritual" de 2-3 minutos que sinalize ao cérebro: "agora começa o foco"

Ideias: respiração, música específica, alongamento, frase

Meu ritual será:
_________________________________

### Parte 3: A Sessão

Duração planejada: ___ minutos
Meta específica: _________________________________
Como saberei que terminei: _________________________________

### Parte 4: Calibração

Se ficar TEDIOSO, vou:
_________________________________

Se ficar ANSIOSO, vou:
_________________________________

### Compromisso

"Vou testar este ritual de flow na atividade _______ 
no dia _______ às _______ horas."

⬜ Compromisso aceito!`
        },
        {
          id: 'eng-m2-c4',
          type: 'QUIZ',
          title: 'Quiz: Protocolos de Flow',
          description: 'Teste seu conhecimento sobre como entrar em flow.',
          duration: '5 min',
          xpReward: 35,
          quizQuestions: [
            {
              id: 'prot-q1',
              question: 'Qual é geralmente a primeira fase antes do flow?',
              options: ['Relaxamento', 'Luta/Frustração', 'Meditação', 'Sono'],
              correctIndex: 1,
              explanation: 'O flow geralmente é precedido por uma fase de "struggle" onde o cérebro carrega o problema. A frustração inicial é normal e esperada.'
            },
            {
              id: 'prot-q2',
              question: 'Por que usar um timer pode ajudar a entrar em flow?',
              options: [
                'Porque flow dura exatamente 25 minutos',
                'Porque cria uma meta temporal clara e compromisso',
                'Porque o som do timer ativa o flow',
                'Porque flow não acontece sem timer'
              ],
              correctIndex: 1,
              explanation: 'O timer cria uma meta clara e um compromisso de foco, ambos facilitadores do flow. A duração específica varia de pessoa para pessoa.'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// COURSE 4: RELACIONAMENTOS (R)
// ============================================
const COURSE_RELATIONSHIPS: Course = {
  id: 'relationships',
  title: 'Conexões que Nutrem',
  subtitle: 'Construa relacionamentos significativos',
  description: 'Aprenda a ciência por trás de relacionamentos saudáveis e técnicas para criar conexões profundas e duradouras.',
  pillar: 'R',
  icon: 'Heart',
  difficulty: 'INICIANTE',
  totalXp: 800,
  totalTime: '1h 30min',
  modules: [
    {
      id: 'rel-m1',
      title: 'A Ciência da Conexão',
      subtitle: 'Por que relacionamentos importam tanto',
      description: 'Descubra o impacto dos relacionamentos na saúde, felicidade e longevidade.',
      pillar: 'R',
      icon: 'Users',
      coverGradient: 'from-rose-500 to-pink-600',
      xpTotal: 280,
      estimatedTime: '30 min',
      contents: [
        {
          id: 'rel-m1-c1',
          type: 'VIDEO',
          title: 'O Estudo de Harvard de 85 Anos',
          description: 'O maior estudo sobre felicidade e o que ele revela sobre relacionamentos.',
          duration: '12 min',
          xpReward: 55,
          videoUrl: 'https://example.com/relationships1'
        },
        {
          id: 'rel-m1-c2',
          type: 'ARTICLE',
          title: 'Solidão: A Epidemia Silenciosa',
          description: 'Os efeitos devastadores do isolamento social na saúde.',
          duration: '6 min',
          xpReward: 40,
          articleContent: `# Solidão: Tão Prejudicial Quanto Fumar 15 Cigarros por Dia

O Harvard Study of Adult Development acompanhou 724 homens por 85 anos para responder: o que faz uma vida boa?

## A Descoberta Surpreendente

Não foi dinheiro. Não foi fama. Não foi trabalhar mais.

> "Relacionamentos bons nos mantêm mais felizes e mais saudáveis. Ponto final." - Robert Waldinger, diretor do estudo

## Os Dados São Claros

### Impacto na Saúde Física
- Solidão é tão prejudicial quanto fumar 15 cigarros/dia
- Solidão aumenta risco de demência em 50%
- Relacionamentos positivos predizem menor declínio cognitivo
- Conexão social fortalece o sistema imunológico

### Impacto na Longevidade
- Pessoas com fortes laços sociais vivem mais
- Casamentos felizes aos 50 predizem saúde aos 80
- Qualidade > quantidade de relacionamentos

### Impacto na Felicidade
- Maior preditor de felicidade: qualidade dos relacionamentos
- Pessoas solitárias têm 3x mais risco de depressão
- Conexão social é básica humana (não luxo)

## A Qualidade é o Que Importa

O estudo descobriu que não é o número de amigos ou se você está em um relacionamento que importa. É a QUALIDADE das conexões.

### Relacionamentos de Alta Qualidade:
- Você pode contar com a pessoa em tempos difíceis
- Há respeito mútuo
- Você pode ser autêntico
- Há mais interações positivas que negativas

### Sinais de Alerta:
- Sentir-se sozinho mesmo acompanhado
- Conflitos constantes e não resolvidos
- Falta de reciprocidade
- Sensação de ter que "atuar" para agradar

## O Paradoxo Moderno

Estamos mais "conectados" que nunca (redes sociais, mensagens) e mais solitários que nunca. Conexão digital não substitui conexão real.

> "As pessoas mais felizes aos 80 foram as que aos 50 investiram ativamente em seus relacionamentos." - Harvard Study`
        },
        {
          id: 'rel-m1-c3',
          type: 'EXERCISE',
          title: 'Mapeamento de Conexões',
          description: 'Avalie a qualidade das suas relações principais.',
          duration: '8 min',
          xpReward: 50,
          exerciseInstructions: `## Mapeamento de Conexões Sociais

### Parte 1: Seus Círculos

**Círculo Íntimo** (3-5 pessoas mais próximas):
1. _______________________
2. _______________________
3. _______________________
4. _______________________
5. _______________________

**Círculo de Amizades** (5-15 amigos próximos):
Liste pelo menos 5: _______________________

**Círculo Social Amplo** (conhecidos, colegas):
Aproximadamente quantos: ___

### Parte 2: Avaliação de Qualidade

Para CADA pessoa do círculo íntimo, avalie (1-5):

Pessoa 1: _______________
- Posso contar em momentos difíceis? ___
- Me sinto eu mesmo(a) com ela? ___
- Há mais interações positivas que negativas? ___
- Há reciprocidade (eu dou e recebo)? ___

[Repita para cada pessoa do círculo íntimo]

### Parte 3: Identificando Lacunas

Onde você sente mais solidão?
⬜ Em casa
⬜ No trabalho/escola
⬜ Em momentos de dificuldade
⬜ No dia a dia geral
⬜ Outro: _______________

### Parte 4: Ação

Uma pessoa que eu quero me conectar mais:
_______________

Uma ação concreta para esta semana:
_______________`
        },
        {
          id: 'rel-m1-c4',
          type: 'QUIZ',
          title: 'Quiz: Ciência dos Relacionamentos',
          description: 'Teste seu conhecimento sobre conexão social.',
          duration: '5 min',
          xpReward: 35,
          quizQuestions: [
            {
              id: 'rel-q1',
              question: 'Segundo o Harvard Study, qual o maior preditor de felicidade aos 80 anos?',
              options: ['Sucesso financeiro', 'Qualidade dos relacionamentos', 'Saúde física', 'Realização profissional'],
              correctIndex: 1,
              explanation: 'O estudo de 85 anos de Harvard descobriu que a qualidade dos relacionamentos aos 50 anos era o maior preditor de felicidade e saúde aos 80.'
            },
            {
              id: 'rel-q2',
              question: 'Solidão é tão prejudicial à saúde quanto:',
              options: ['Não fazer exercício', 'Fumar 15 cigarros por dia', 'Beber 2 litros de refrigerante', 'Dormir 5 horas por noite'],
              correctIndex: 1,
              explanation: 'Pesquisas mostram que solidão crônica tem impacto na saúde comparável a fumar 15 cigarros por dia.'
            }
          ]
        }
      ]
    },
    {
      id: 'rel-m2',
      title: 'Escuta Ativa e Empatia',
      subtitle: 'A arte de realmente ouvir',
      description: 'Desenvolva habilidades de escuta que criam conexão profunda.',
      pillar: 'R',
      icon: 'Ear',
      coverGradient: 'from-pink-500 to-purple-500',
      xpTotal: 260,
      estimatedTime: '28 min',
      contents: [
        {
          id: 'rel-m2-c1',
          type: 'VIDEO',
          title: 'Escuta Ativa vs Escuta Passiva',
          description: 'A diferença entre ouvir e realmente escutar.',
          duration: '8 min',
          xpReward: 45,
          videoUrl: 'https://example.com/listening1'
        },
        {
          id: 'rel-m2-c2',
          type: 'ARTICLE',
          title: 'Os 5 Níveis de Escuta',
          description: 'Do ignorar ao escutar empático.',
          duration: '6 min',
          xpReward: 35,
          articleContent: `# Os 5 Níveis de Escuta

Stephen Covey identificou que existem diferentes níveis de "escuta", e a maioria de nós opera nos níveis mais baixos.

## Nível 1: IGNORAR
Não prestar atenção. Olhar o celular enquanto alguém fala.

## Nível 2: FINGIR ESCUTAR
"Uhum, uhum" sem realmente processar. Pensando em outra coisa.

## Nível 3: ESCUTA SELETIVA
Ouvir apenas partes que interessam. Filtrar informação.

## Nível 4: ESCUTA ATENTA
Prestar atenção às palavras, mas ainda focado em si: "O que vou responder?"

## Nível 5: ESCUTA EMPÁTICA
O nível mais profundo. Ouvir para ENTENDER, não para responder. Ver o mundo pelos olhos do outro.

---

## Técnicas de Escuta Empática

### 1. Presença Total
- Guarde o celular
- Faça contato visual
- Incline-se levemente para frente
- Evite interromper

### 2. Reflexão
Repita o que ouviu com suas palavras:
"Então o que você está dizendo é que..."
"Parece que você está sentindo..."

### 3. Validação
Reconheça as emoções antes de oferecer soluções:
"Faz total sentido você se sentir assim"
"Qualquer um ficaria frustrado com isso"

### 4. Perguntas Abertas
- "Como você se sentiu quando isso aconteceu?"
- "O que seria mais útil para você agora?"
- "Conta mais sobre isso..."

### 5. Silêncio Confortável
Não preencha cada pausa. Dê espaço para a pessoa processar.

## O Erro Comum: Aconselhar Rápido

Quando alguém compartilha um problema, nosso instinto é resolver. Mas frequentemente, a pessoa só quer ser ouvida.

Antes de dar conselhos, pergunte:
"Você quer que eu só escute, ou quer sugestões?"

> "A maioria das pessoas não escuta para entender; escuta para responder." - Stephen Covey`
        },
        {
          id: 'rel-m2-c3',
          type: 'EXERCISE',
          title: 'Prática de Escuta Empática',
          description: 'Exercício guiado para desenvolver escuta profunda.',
          duration: '8 min',
          xpReward: 50,
          exerciseInstructions: `## Laboratório de Escuta Empática

### Parte 1: Autoavaliação Honesta

Em conversas recentes, qual nível de escuta você geralmente pratica?

⬜ Nível 1 - Ignorar (distraído)
⬜ Nível 2 - Fingir (uhum, uhum)
⬜ Nível 3 - Seletiva (só o interessante)
⬜ Nível 4 - Atenta (mas pensando na resposta)
⬜ Nível 5 - Empática (para entender)

### Parte 2: Barreiras Identificadas

O que te impede de escutar mais profundamente?

⬜ Pressa / falta de tempo
⬜ Celular / distrações
⬜ Querer resolver rápido
⬜ Julgamento interno
⬜ Pensando no que vou responder
⬜ Outro: _______________

### Parte 3: O Desafio da Semana

**Escolha UMA conversa** nos próximos dias para praticar escuta de nível 5:

Com quem: _______________
Quando: _______________

Durante a conversa, vou:
⬜ Guardar o celular completamente
⬜ Fazer contato visual
⬜ Não interromper
⬜ Usar reflexão ("Então você está dizendo...")
⬜ Validar antes de aconselhar
⬜ Perguntar: "Quer que eu só escute ou quer sugestões?"

### Parte 4: Pós-Conversa

Após praticar, responda:
- Como a pessoa reagiu?
- O que você notou de diferente?
- Como você se sentiu?

⬜ Aceito o desafio!`
        },
        {
          id: 'rel-m2-c4',
          type: 'QUIZ',
          title: 'Quiz: Escuta Ativa',
          description: 'Teste suas habilidades de escuta.',
          duration: '5 min',
          xpReward: 30,
          quizQuestions: [
            {
              id: 'listen-q1',
              question: 'Qual é a característica principal da escuta empática?',
              options: [
                'Oferecer soluções rapidamente',
                'Ouvir para entender, não para responder',
                'Fazer muitas perguntas',
                'Concordar com tudo que a pessoa diz'
              ],
              correctIndex: 1,
              explanation: 'A escuta empática foca em compreender profundamente a perspectiva do outro, não em preparar sua resposta ou solução.'
            },
            {
              id: 'listen-q2',
              question: 'Antes de dar conselhos, o que você deve perguntar?',
              options: [
                '"Posso ser honesto com você?"',
                '"Você quer que eu só escute ou quer sugestões?"',
                '"Você já tentou resolver sozinho?"',
                '"Isso é urgente?"'
              ],
              correctIndex: 1,
              explanation: 'Perguntar se a pessoa quer só ser ouvida ou quer sugestões respeita a autonomia dela e frequentemente, escuta é tudo que precisam.'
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
  title: 'Encontrando Propósito',
  subtitle: 'Viva com significado',
  description: 'Descubra o que dá sentido à sua vida e aprenda a conectar suas ações diárias a algo maior que você mesmo.',
  pillar: 'M',
  icon: 'Compass',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 750,
  totalTime: '1h 25min',
  modules: [
    {
      id: 'mean-m1',
      title: 'O Que É Significado?',
      subtitle: 'Além da felicidade hedônica',
      description: 'Entenda a diferença entre prazer momentâneo e uma vida com propósito.',
      pillar: 'M',
      icon: 'Compass',
      coverGradient: 'from-emerald-500 to-teal-600',
      xpTotal: 250,
      estimatedTime: '28 min',
      contents: [
        {
          id: 'mean-m1-c1',
          type: 'VIDEO',
          title: 'Viktor Frankl e a Busca por Sentido',
          description: 'Como um sobrevivente do Holocausto revolucionou a psicologia.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://example.com/meaning1'
        },
        {
          id: 'mean-m1-c2',
          type: 'ARTICLE',
          title: 'Felicidade vs Significado',
          description: 'Por que às vezes fazer o difícil nos traz mais realização.',
          duration: '7 min',
          xpReward: 40,
          articleContent: `# Felicidade vs Significado: A Diferença Que Importa

Viktor Frankl sobreviveu a 4 campos de concentração nazistas. Após a libertação, escreveu "Em Busca de Sentido", um dos livros mais influentes do século XX.

## A Grande Descoberta de Frankl

Nos campos, Frankl observou que os prisioneiros que sobreviviam não eram necessariamente os mais fortes fisicamente. Eram os que encontravam um SENTIDO para continuar.

> "Quem tem um 'porquê' viver pode suportar quase qualquer 'como'." - Nietzsche (citado por Frankl)

## Felicidade ≠ Significado

Pesquisas modernas distinguem dois tipos de bem-estar:

### Bem-Estar Hedônico (Felicidade)
- Prazer no momento
- Ausência de dor
- Experiências positivas
- Foco no EU

### Bem-Estar Eudaimônico (Significado)
- Propósito maior
- Crescimento pessoal
- Contribuição para outros
- Foco ALÉM do EU

## A Pesquisa Surpreendente

Estudos mostram que:

1. **Pais de crianças pequenas** têm mais significado, mas menos felicidade hedônica (menos sono, mais estresse, mas mais propósito)

2. **Ajudar outros** pode diminuir felicidade momentânea (é trabalhoso) mas aumenta significado

3. **Desafios significativos** reduzem prazer imediato mas aumentam satisfação com a vida

4. **Pessoas com muito significado** lidam melhor com adversidades

## As 3 Fontes de Significado (Frankl)

### 1. Trabalho Criativo
Criar algo, contribuir com o mundo. Pode ser arte, ciência, negócio, ou simplesmente fazer bem feito o que você faz.

### 2. Experiências e Encontros
Conexões profundas, beleza, amor, natureza, arte. Momentos de transcendência.

### 3. Atitude Diante do Sofrimento
Mesmo em situações que não podemos mudar, podemos escolher nossa resposta. "A última liberdade humana."

> "O sentido da vida difere de pessoa para pessoa, de dia para dia, de hora para hora." - Viktor Frankl`
        },
        {
          id: 'mean-m1-c3',
          type: 'REFLECTION',
          title: 'Reflexão: Seu Propósito',
          description: 'Explore o que dá sentido à sua vida.',
          duration: '8 min',
          xpReward: 45,
          reflectionPrompts: [
            'Se você pudesse mudar uma coisa no mundo, o que seria? Por quê isso importa para você?',
            'Pense em um momento em que você se sentiu profundamente realizado. O que você estava fazendo? O que isso diz sobre seus valores?',
            'Imagine que você tem 90 anos, olhando para sua vida. O que você espera ter feito que realmente importou?',
            'Quem são as pessoas que você mais admira? Que qualidades elas têm que você gostaria de desenvolver?'
          ]
        },
        {
          id: 'mean-m1-c4',
          type: 'QUIZ',
          title: 'Quiz: Significado e Propósito',
          description: 'Teste seu entendimento sobre bem-estar eudaimônico.',
          duration: '5 min',
          xpReward: 35,
          quizQuestions: [
            {
              id: 'mean-q1',
              question: 'Segundo Viktor Frankl, qual a última liberdade humana?',
              options: [
                'Escolher onde viver',
                'Escolher nossa resposta às circunstâncias',
                'Escolher nossa profissão',
                'Escolher nossos amigos'
              ],
              correctIndex: 1,
              explanation: 'Mesmo em situações que não podemos controlar, Frankl descobriu que podemos escolher nossa atitude e resposta - essa é a "última liberdade humana".'
            },
            {
              id: 'mean-q2',
              question: 'Qual afirmação sobre pais de crianças pequenas é verdadeira segundo pesquisas?',
              options: [
                'Têm mais felicidade e menos significado',
                'Têm menos felicidade e menos significado',
                'Têm menos felicidade hedônica mas mais significado',
                'Têm igual felicidade e significado que não-pais'
              ],
              correctIndex: 2,
              explanation: 'Pais de crianças pequenas reportam menos felicidade hedônica (menos sono, mais estresse) mas maior senso de significado e propósito.'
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
  title: 'Mentalidade de Conquista',
  subtitle: 'Alcance seus objetivos',
  description: 'Desenvolva grit, estabeleça metas efetivas e construa uma relação saudável com realização e sucesso.',
  pillar: 'A',
  icon: 'Trophy',
  difficulty: 'INTERMEDIÁRIO',
  totalXp: 780,
  totalTime: '1h 30min',
  modules: [
    {
      id: 'acc-m1',
      title: 'Grit: Paixão e Perseverança',
      subtitle: 'O que realmente prediz sucesso',
      description: 'Descubra por que grit é mais importante que talento e como desenvolvê-lo.',
      pillar: 'A',
      icon: 'Target',
      coverGradient: 'from-blue-500 to-indigo-600',
      xpTotal: 280,
      estimatedTime: '32 min',
      contents: [
        {
          id: 'acc-m1-c1',
          type: 'VIDEO',
          title: 'Angela Duckworth e a Ciência do Grit',
          description: 'Por que perseverança supera talento.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://example.com/grit1'
        },
        {
          id: 'acc-m1-c2',
          type: 'ARTICLE',
          title: 'O Poder do Grit',
          description: 'Como desenvolver paixão e perseverança de longo prazo.',
          duration: '8 min',
          xpReward: 45,
          articleContent: `# Grit: O Preditor Oculto do Sucesso

Angela Duckworth estudou West Point, Spelling Bee, escolas em bairros pobres e vendedores. Em TODOS os contextos, encontrou o mesmo padrão.

## Grit > Talento

Grit é a combinação de:
1. **Paixão** - Interesse duradouro por algo
2. **Perseverança** - Continuar mesmo quando é difícil

### Os Dados

- Cadetes com mais grit tinham mais chance de completar o brutal treinamento de verão em West Point
- Crianças com mais grit chegavam mais longe no Spelling Bee
- Vendedores com mais grit mantinham seus empregos
- Professores com mais grit tinham alunos com melhor performance

### A Fórmula

> Talento × Esforço = Habilidade
> Habilidade × Esforço = Realização

Note: **Esforço conta duas vezes.**

## Como Desenvolver Grit

### 1. Interesse (Paixão)
Grit não nasce pronto. Começa com curiosidade e experimenta. Não espere "encontrar sua paixão" - desenvolva-a através de exploração.

### 2. Prática Deliberada
Não apenas repetição, mas prática focada nos pontos fracos, com feedback.

### 3. Propósito
Conectar o que você faz a algo maior. "Por que isso importa?"

### 4. Esperança
Acreditar que esforço leva a melhora. (Growth Mindset!)

## O Regra do "Hard Thing"

Na família Duckworth:
1. Todo mundo (incluindo os pais) tem que fazer uma "coisa difícil"
2. Você pode largar, mas não durante um período ruim
3. Você escolhe sua coisa difícil

Isso ensina que coisas difíceis são normais, e que persistência é esperada.

## Grit vs Resiliência

- **Resiliência** = Recuperar-se de adversidade
- **Grit** = Perseverar em direção a metas de longo prazo

Grit inclui resiliência, mas também inclui consistência de interesse ao longo do tempo.

> "Entusiasmo é comum. Persistência é rara." - Angela Duckworth`
        },
        {
          id: 'acc-m1-c3',
          type: 'EXERCISE',
          title: 'Sua Pontuação de Grit',
          description: 'Avalie seu nível atual de grit.',
          duration: '7 min',
          xpReward: 50,
          exerciseInstructions: `## Teste de Grit (Versão Resumida)

Para cada afirmação, marque o quanto ela te descreve:

**1 = Nada a ver comigo | 5 = Muito a ver comigo**

### Perseverança

"Eu termino o que começo"
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Reveses não me desencorajam. Eu não desisto fácil"
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Sou trabalhador(a) e diligente"
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Continuo focado(a) em projetos que levam meses"
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

### Consistência de Interesses

"Meus interesses permanecem constantes ao longo do tempo"
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Frequentemente estabeleço uma meta mas depois mudo para outra" (inverta)
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Tenho dificuldade em manter foco em projetos longos" (inverta)
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

"Sou obcecado(a) por certa ideia ou projeto por um tempo mas perco interesse" (inverta)
1 ⬜  2 ⬜  3 ⬜  4 ⬜  5 ⬜

---

**Soma Total:** ___ / 40

### Interpretação:
- 8-16: Grit baixo - Foco no desenvolvimento
- 17-24: Grit moderado - Espaço para crescimento
- 25-32: Grit alto - Bom nível
- 33-40: Grit muito alto - Excepcional

### Reflexão:
Em qual área você é mais forte - perseverança ou consistência de interesses?
_________________________________

O que você pode fazer esta semana para fortalecer seu grit?
_________________________________`
        },
        {
          id: 'acc-m1-c4',
          type: 'QUIZ',
          title: 'Quiz: Grit',
          description: 'Teste seu conhecimento sobre perseverança.',
          duration: '5 min',
          xpReward: 35,
          quizQuestions: [
            {
              id: 'grit-q1',
              question: 'Os dois componentes do Grit são:',
              options: [
                'Talento e esforço',
                'Paixão e perseverança',
                'Inteligência e disciplina',
                'Motivação e habilidade'
              ],
              correctIndex: 1,
              explanation: 'Angela Duckworth define Grit como a combinação de paixão (interesse duradouro) e perseverança (continuar mesmo quando difícil).'
            },
            {
              id: 'grit-q2',
              question: 'Na fórmula de Duckworth, por que "esforço conta duas vezes"?',
              options: [
                'Porque é mais importante que talento',
                'Porque transforma talento em habilidade E habilidade em realização',
                'Porque precisa ser dobrado para funcionar',
                'Porque trabalhar duro é muito raro'
              ],
              correctIndex: 1,
              explanation: 'Esforço aparece duas vezes na fórmula: Talento × Esforço = Habilidade, e Habilidade × Esforço = Realização.'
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
  title: 'Corpo Vital',
  subtitle: 'Fundação física do bem-estar',
  description: 'Aprenda como sono, exercício, nutrição e natureza formam a base indispensável para uma mente saudável.',
  pillar: 'V',
  icon: 'Activity',
  difficulty: 'INICIANTE',
  totalXp: 720,
  totalTime: '1h 20min',
  modules: [
    {
      id: 'vit-m1',
      title: 'O Poder do Sono',
      subtitle: 'Seu superpoder subestimado',
      description: 'Descubra como o sono afeta cada aspecto do seu bem-estar e como otimizá-lo.',
      pillar: 'V',
      icon: 'Moon',
      coverGradient: 'from-indigo-600 to-purple-700',
      xpTotal: 260,
      estimatedTime: '28 min',
      contents: [
        {
          id: 'vit-m1-c1',
          type: 'VIDEO',
          title: 'Por Que Dormimos',
          description: 'A ciência do sono e seus efeitos profundos na saúde.',
          duration: '10 min',
          xpReward: 50,
          videoUrl: 'https://example.com/sleep1'
        },
        {
          id: 'vit-m1-c2',
          type: 'ARTICLE',
          title: 'Higiene do Sono',
          description: '12 dicas baseadas em ciência para dormir melhor.',
          duration: '7 min',
          xpReward: 40,
          articleContent: `# Higiene do Sono: 12 Dicas Baseadas em Ciência

Matthew Walker, neurocientista e autor de "Por Que Dormimos", mostra que sono é o "maior superpoder" que a maioria negligencia.

## Os Efeitos do Sono Ruim

### No Cérebro
- Memória prejudicada
- Criatividade reduzida
- Decisões ruins
- Regulação emocional comprometida
- Risco aumentado de Alzheimer

### No Corpo
- Sistema imunológico enfraquecido
- Maior risco de obesidade, diabetes, doenças cardíacas
- Recuperação física prejudicada
- Desequilíbrio hormonal

### Na Performance
- 24h sem dormir = desempenho de quem tem 0,1% de álcool no sangue
- 4h por noite por 6 noites = equivalente a 24h sem dormir

## As 12 Dicas de Higiene do Sono

### Rotina

**1. Horário Consistente**
Durma e acorde no mesmo horário todos os dias - incluindo fins de semana.

**2. Ritual de Desaceleração**
30-60 min antes de dormir: atividades calmas, luzes baixas.

**3. Cama = Sono**
Use a cama apenas para dormir e intimidade. Nada de trabalho, TV ou celular.

### Ambiente

**4. Escuridão Total**
Blackout curtains, tape luzes de standby, considere máscara.

**5. Temperatura Fresca**
Ideal: 18-20°C. O corpo precisa esfriar para dormir.

**6. Silêncio (ou Ruído Branco)**
Elimine ruídos ou mascare com ruído branco consistente.

### Substâncias

**7. Caffeine Curfew**
Nada de cafeína 6+ horas antes de dormir. Meia-vida é 5-6 horas.

**8. Álcool com Moderação**
Álcool fragmenta o sono e suprime REM. Evite nas 3h antes de dormir.

**9. Refeições Leves à Noite**
Digestão pesada atrapalha o sono.

### Luz

**10. Sol pela Manhã**
15-30 min de luz solar ajudam a calibrar o relógio biológico.

**11. Filtros de Luz Azul**
Ative modo noturno em dispositivos após o pôr do sol.

**12. Evite Telas 1h Antes**
Luz azul suprime melatonina.

## A Regra de Ouro

Se você lembra de uma coisa, lembre desta:

> **Horário consistente de dormir e acordar é o fator #1.**

Melhor dormir 7h sempre que 6h alguns dias e 9h outros.`
        },
        {
          id: 'vit-m1-c3',
          type: 'EXERCISE',
          title: 'Auditoria do Seu Sono',
          description: 'Avalie e melhore sua higiene do sono.',
          duration: '8 min',
          xpReward: 50,
          exerciseInstructions: `## Auditoria Pessoal de Sono

### Parte 1: Seu Padrão Atual

Horário médio que você dorme: ___:___
Horário médio que você acorda: ___:___
Horas de sono por noite: ___

Qualidade percebida (1-10): ___

### Parte 2: Checklist de Higiene

Marque o que você JÁ faz:

**Rotina:**
⬜ Horário consistente (mesmo fim de semana)
⬜ Ritual de desaceleração
⬜ Cama só para dormir

**Ambiente:**
⬜ Quarto escuro
⬜ Temperatura fresca (18-20°C)
⬜ Silêncio ou ruído branco

**Substâncias:**
⬜ Sem cafeína 6h antes
⬜ Álcool moderado / longe do sono
⬜ Refeição leve à noite

**Luz:**
⬜ Sol pela manhã
⬜ Filtros de luz azul
⬜ Sem telas 1h antes

### Parte 3: Priorização

Das não marcadas, qual MAIS impacta seu sono?
1. _______________________
2. _______________________

### Parte 4: Experimento de 7 Dias

"Esta semana, vou implementar: _______________"

Meta de horário de dormir: ___:___
Meta de horário de acordar: ___:___

⬜ Compromisso aceito!`
        },
        {
          id: 'vit-m1-c4',
          type: 'QUIZ',
          title: 'Quiz: Sono',
          description: 'Teste seu conhecimento sobre sono.',
          duration: '5 min',
          xpReward: 40,
          quizQuestions: [
            {
              id: 'sleep-q1',
              question: 'Qual é o fator #1 mais importante para um bom sono?',
              options: [
                'Colchão confortável',
                'Horário consistente de dormir e acordar',
                'Suplemento de melatonina',
                'Exercício intenso à noite'
              ],
              correctIndex: 1,
              explanation: 'Manter horários consistentes de sono, mesmo nos fins de semana, é o fator mais impactante para a qualidade do sono segundo pesquisas.'
            },
            {
              id: 'sleep-q2',
              question: 'Quanto tempo antes de dormir você deve parar de consumir cafeína?',
              options: ['2 horas', '4 horas', '6+ horas', 'Não importa'],
              correctIndex: 2,
              explanation: 'A meia-vida da cafeína é de 5-6 horas, o que significa que metade ainda está no seu sistema depois desse tempo. Recomenda-se evitar cafeína 6+ horas antes de dormir.'
            }
          ]
        }
      ]
    },
    {
      id: 'vit-m2',
      title: 'Movimento é Vida',
      subtitle: 'Exercício para o cérebro e corpo',
      description: 'Descubra como o exercício é a intervenção mais eficaz para saúde mental.',
      pillar: 'V',
      icon: 'Activity',
      coverGradient: 'from-green-500 to-emerald-600',
      xpTotal: 240,
      estimatedTime: '26 min',
      contents: [
        {
          id: 'vit-m2-c1',
          type: 'VIDEO',
          title: 'Exercício: O Antidepressivo Natural',
          description: 'A ciência de como movimento afeta humor e cognição.',
          duration: '8 min',
          xpReward: 45,
          videoUrl: 'https://example.com/exercise1'
        },
        {
          id: 'vit-m2-c2',
          type: 'ARTICLE',
          title: 'O Mínimo Eficaz',
          description: 'Quanto exercício você realmente precisa para benefícios de saúde mental.',
          duration: '6 min',
          xpReward: 35,
          articleContent: `# Exercício: O Mínimo Eficaz para Saúde Mental

Você não precisa ser atleta. A ciência mostra que pequenas quantidades de movimento já trazem enormes benefícios.

## O Impacto do Exercício no Cérebro

### Neurotransmissores
- ↑ Serotonina (humor)
- ↑ Dopamina (motivação)
- ↑ Norepinefrina (alerta)
- ↑ Endorfinas (bem-estar)

### Estrutura Cerebral
- ↑ Volume do hipocampo (memória)
- ↑ BDNF - "fertilizante para neurônios"
- ↓ Inflamação cerebral

### Comparação com Medicação
Estudos mostram que exercício regular tem efeito comparável a antidepressivos para depressão leve a moderada.

## Quanto É Suficiente?

### Para Saúde Mental
- **Mínimo:** 30 min de caminhada, 3x por semana
- **Ideal:** 150 min/semana de atividade moderada
- **Bônus:** Qualquer quantidade é melhor que zero

### A Regra do "Snack de Exercício"
Não consegue 30 min? Faça "snacks":
- 3 caminhadas de 10 min = 30 min
- Escadas em vez de elevador
- 5 min de alongamento entre reuniões

## Qual Exercício É Melhor?

**Para Ansiedade:** Aeróbico (corrida, natação, ciclismo)
**Para Depressão:** Qualquer tipo, especialmente em grupo
**Para Cognição:** Exercícios que exigem coordenação
**Para Sono:** Qualquer tipo, mas não muito perto de dormir

### A Resposta Honesta
O melhor exercício é **aquele que você faz consistentemente**.

## Começando do Zero

### Semana 1-2
10 min de caminhada, 3x

### Semana 3-4
15 min de caminhada, 3x

### Semana 5-6
20 min de caminhada, 4x

### Semana 7+
30 min, 4-5x OU adicione intensidade

> "Se o exercício pudesse ser colocado em uma pílula, seria a droga mais prescrita do mundo." - Dr. Robert Butler`
        },
        {
          id: 'vit-m2-c3',
          type: 'EXERCISE',
          title: 'Seu Plano de Movimento',
          description: 'Crie uma rotina de exercício sustentável.',
          duration: '7 min',
          xpReward: 45,
          exerciseInstructions: `## Criando Seu Plano de Movimento

### Parte 1: Situação Atual

Atualmente, quantos minutos de exercício você faz por semana?
⬜ 0 min
⬜ 1-30 min
⬜ 30-60 min
⬜ 60-150 min
⬜ 150+ min

### Parte 2: Identificando Barreiras

O que te impede de se exercitar mais?
⬜ Falta de tempo
⬜ Falta de energia
⬜ Não gosto de exercício
⬜ Não sei por onde começar
⬜ Lesões/limitações físicas
⬜ Outro: _______________

### Parte 3: Encontrando Seu "Exercício Gostoso"

Liste 3 formas de movimento que você GOSTA (ou já gostou):
1. _______________
2. _______________
3. _______________

### Parte 4: Plano Semanal

**Esta semana, vou:**

Segunda: _______________
Terça: _______________
Quarta: _______________
Quinta: _______________
Sexta: _______________
Sábado: _______________
Domingo: _______________

**Total planejado:** ___ minutos

### Parte 5: Gatilho + Recompensa

**Gatilho:** Vou exercitar imediatamente DEPOIS de _______________
**Recompensa:** Depois de exercitar, vou me permitir _______________

⬜ Compromisso aceito!`
        },
        {
          id: 'vit-m2-c4',
          type: 'QUIZ',
          title: 'Quiz: Exercício e Bem-Estar',
          description: 'Teste seu conhecimento sobre movimento e saúde mental.',
          duration: '5 min',
          xpReward: 35,
          quizQuestions: [
            {
              id: 'ex-q1',
              question: 'Qual o mínimo de exercício semanal para benefícios de saúde mental?',
              options: [
                '10 minutos total',
                '30 minutos, 1x por semana',
                '30 minutos, 3x por semana',
                '1 hora todos os dias'
              ],
              correctIndex: 2,
              explanation: 'Pesquisas mostram que 30 minutos de exercício moderado, 3 vezes por semana, já traz benefícios significativos para saúde mental.'
            },
            {
              id: 'ex-q2',
              question: 'O que é BDNF e por que é importante?',
              options: [
                'Uma vitamina essencial',
                'Um tipo de exercício',
                'Uma proteína que age como fertilizante para neurônios',
                'Um hormônio do estresse'
              ],
              correctIndex: 2,
              explanation: 'BDNF (Brain-Derived Neurotrophic Factor) é uma proteína liberada durante exercício que promove crescimento e saúde dos neurônios, como um "fertilizante" para o cérebro.'
            }
          ]
        }
      ]
    }
  ]
};

// ============================================
// ALL COURSES
// ============================================
export const ALL_COURSES: Course[] = [
  COURSE_FOUNDATIONS,
  COURSE_POSITIVE_EMOTIONS,
  COURSE_ENGAGEMENT,
  COURSE_RELATIONSHIPS,
  COURSE_MEANING,
  COURSE_ACCOMPLISHMENT,
  COURSE_VITALITY
];

// Helper functions
export const getCourseById = (id: string): Course | undefined => 
  ALL_COURSES.find(course => course.id === id);

export const getModuleById = (courseId: string, moduleId: string): Module | undefined => {
  const course = getCourseById(courseId);
  return course?.modules.find(module => module.id === moduleId);
};

export const getContentById = (courseId: string, moduleId: string, contentId: string): ContentItem | undefined => {
  const module = getModuleById(courseId, moduleId);
  return module?.contents.find(content => content.id === contentId);
};

export const getCoursesByPillar = (pillar: PillarType): Course[] => 
  ALL_COURSES.filter(course => course.pillar === pillar);

export const getFeaturedCourses = (): Course[] => 
  ALL_COURSES.filter(course => course.featured);
