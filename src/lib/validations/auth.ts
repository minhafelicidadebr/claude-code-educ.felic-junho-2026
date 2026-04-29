import { z } from 'zod';

export const emailSchema = z
  .string()
  .min(1, 'Email é obrigatório')
  .email('Email inválido. Verifique o formato (exemplo@email.com)');

export const passwordSchema = z
  .string()
  .min(1, 'Senha é obrigatória')
  .min(8, 'A senha precisa ter pelo menos 8 caracteres')
  .max(72, 'Senha deve ter no máximo 72 caracteres')
  .regex(/[A-Z]/, 'Inclua pelo menos uma letra maiúscula')
  .regex(/[a-z]/, 'Inclua pelo menos uma letra minúscula')
  .regex(/[0-9]/, 'Inclua pelo menos um número')
  .regex(/[^A-Za-z0-9]/, 'Inclua pelo menos um símbolo (ex.: !@#$%)');

export const nameSchema = z
  .string()
  .min(1, 'Nome é obrigatório')
  .min(2, 'Nome deve ter pelo menos 2 caracteres')
  .max(100, 'Nome deve ter no máximo 100 caracteres')
  .regex(/^[a-zA-ZÀ-ÿ\s'-]+$/, 'Nome deve conter apenas letras');

export const signInSchema = z.object({
  email: emailSchema,
  password: passwordSchema
});

export const signUpSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Confirmação de senha é obrigatória')
}).refine((data) => data.password === data.confirmPassword, {
  message: 'As senhas não coincidem',
  path: ['confirmPassword']
});

export type SignInFormData = z.infer<typeof signInSchema>;
export type SignUpFormData = z.infer<typeof signUpSchema>;

// Error message mapping for Supabase auth errors
export const getAuthErrorMessage = (error: Error): string => {
  const raw = error.message || '';
  const message = raw.toLowerCase();
  // Sempre logar o erro original para diagnóstico (visível no console)
  // Sem isso, o usuário ficava preso em "Ocorreu um erro" sem pista nenhuma.
  // eslint-disable-next-line no-console
  console.warn('[Auth] erro original:', raw, error);

  if (message.includes('invalid login credentials') || message.includes('invalid_credentials')) {
    return 'Email ou senha incorretos. Verifique seus dados e tente novamente.';
  }
  if (message.includes('user already registered') || message.includes('already_registered') || message.includes('already exists')) {
    return 'Este email já está cadastrado. Tente fazer login ou use outro email.';
  }
  if (message.includes('email not confirmed')) {
    return 'Email ainda não confirmado. Verifique sua caixa de entrada.';
  }
  if (message.includes('too many requests') || message.includes('rate_limit') || message.includes('over_email_send_rate_limit')) {
    return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
  }
  if (message.includes('network') || message.includes('fetch') || message.includes('failed to fetch')) {
    return 'Erro de conexão. Verifique sua internet e tente novamente.';
  }
  // 🔐 Senha vazada (HIBP / pwned)
  if (
    message.includes('pwned') ||
    message.includes('compromised') ||
    message.includes('has appeared in a data breach') ||
    message.includes('leaked')
  ) {
    return 'Esta senha já vazou em incidentes públicos de segurança. Por sua proteção, escolha outra senha — combine letras, números e símbolos únicos.';
  }
  // 🔐 Política de força de senha do Supabase
  if (
    message.includes('weak password') ||
    message.includes('weak_password') ||
    message.includes('password should be') ||
    message.includes('password is too short') ||
    message.includes('password must be')
  ) {
    return 'Senha muito fraca para os padrões de segurança. Use no mínimo 8 caracteres com letras maiúsculas, minúsculas, números e um símbolo.';
  }
  // Email inválido (422)
  if (message.includes('email_address_invalid') || message.includes('invalid format') || message.includes('invalid email')) {
    return 'Formato de email inválido. Confirme o endereço (ex.: nome@dominio.com).';
  }
  // Signup desabilitado
  if (message.includes('signup is disabled') || message.includes('signup_disabled')) {
    return 'Cadastros estão temporariamente desabilitados. Tente novamente em instantes.';
  }
  // Trigger / database error no signup
  if (message.includes('database error') || message.includes('unexpected_failure') || message.includes('500')) {
    return 'Erro ao criar seu perfil. Tente novamente — se persistir, contate o suporte.';
  }

  // Fallback — exibe a mensagem original truncada para dar pista ao usuário
  if (raw && raw.length < 140) {
    return `Não foi possível concluir: ${raw}`;
  }
  return 'Ocorreu um erro. Tente novamente mais tarde.';
};
