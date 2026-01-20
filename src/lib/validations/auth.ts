import { z } from 'zod';

export const emailSchema = z
  .string()
  .min(1, 'Email é obrigatório')
  .email('Email inválido. Verifique o formato (exemplo@email.com)');

export const passwordSchema = z
  .string()
  .min(1, 'Senha é obrigatória')
  .min(6, 'Senha deve ter pelo menos 6 caracteres')
  .max(72, 'Senha deve ter no máximo 72 caracteres');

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
  const message = error.message.toLowerCase();
  
  if (message.includes('invalid login credentials') || message.includes('invalid_credentials')) {
    return 'Email ou senha incorretos. Verifique seus dados e tente novamente.';
  }
  if (message.includes('user already registered') || message.includes('already_registered')) {
    return 'Este email já está cadastrado. Tente fazer login ou use outro email.';
  }
  if (message.includes('email not confirmed')) {
    return 'Email ainda não confirmado. Verifique sua caixa de entrada.';
  }
  if (message.includes('too many requests') || message.includes('rate_limit')) {
    return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
  }
  if (message.includes('network') || message.includes('fetch')) {
    return 'Erro de conexão. Verifique sua internet e tente novamente.';
  }
  if (message.includes('weak password')) {
    return 'Senha muito fraca. Use uma combinação mais forte.';
  }
  
  return 'Ocorreu um erro. Tente novamente mais tarde.';
};
