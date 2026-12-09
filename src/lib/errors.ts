/** Mensagem legível de um erro de tipo desconhecido (catch, onError, Supabase). */
export function errorMessage(error: unknown, fallback = 'Erro inesperado.'): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === 'string' && error) return error;
  if (error && typeof error === 'object' && 'message' in error && typeof error.message === 'string' && error.message) {
    return error.message;
  }
  return fallback;
}
