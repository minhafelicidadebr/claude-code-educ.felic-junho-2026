/**
 * Microcopy ética sobre confidencialidade — NR-1 Wellbeing OS.
 *
 * Princípio: o sistema NÃO promete "100% anônimo" porque `diagnostic_results`
 * mantém `user_id` por necessidade técnica (deduplicação, retomada, auditoria
 * LGPD). A promessa correta e auditável é:
 *
 *   "confidencialidade, agregação estatística (N≥5) e proteção contra
 *    reidentificação individual perante a gestão e perante terceiros."
 *
 * Use estes textos sempre que precisar comunicar privacidade ao usuário.
 */

export const CONFIDENTIALITY_LABELS = {
  short: 'Confidencial · Agregado · N≥5',
  badge: 'Dados confidenciais agregados',
  promise:
    'Tratamento confidencial das respostas, com agregação estatística (mínimo N≥5 por segmento) e proteção contra reidentificação individual.',
  longExplainer:
    'Suas respostas são armazenadas com vínculo técnico ao seu usuário (necessário para retomar diagnósticos, evitar duplicidade e atender a LGPD). A apresentação para a gestão e para a escola é sempre agregada estatisticamente, com célula mínima de 5 respondentes por grupo, o que protege contra reidentificação individual. A leitura é organizacional, nunca individual.',
  nMinimum: 5,
  whyNotAnonymous:
    'Não usamos "100% anônimo" porque o sistema precisa vincular respostas ao seu usuário para evitar duplicidade, permitir retomada e atender exigências legais. O que garantimos é a confidencialidade do conteúdo individual e a agregação estatística para qualquer leitura externa.',
} as const;

export function confidentialityTooltip(): string {
  return CONFIDENTIALITY_LABELS.longExplainer;
}
