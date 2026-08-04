/**
 * Decisão pura de submit de Contratar.tsx — extraída pra ser testável sem
 * renderizar a página inteira. Onda 1 Frente C definiu o comportamento;
 * Onda 2 adiciona os testes de regressão que provam os dois caminhos
 * (checkout self-service atrás de VITE_PUBLIC_SELF_SERVICE_CHECKOUT).
 */

const SALES_WHATSAPP = '5561933803550';

export function buildPilotInterestWhatsAppUrl(args: {
  schoolName: string; adminName: string; adminEmail: string;
  planName: string; totalSeats: number;
}): string {
  const msg =
    `Olá! Quero receber uma proposta institucional da Game da Felicidade.\n` +
    `Escola: ${args.schoolName}\nResponsável: ${args.adminName} (${args.adminEmail})\n` +
    `Plano de interesse: ${args.planName} · ${args.totalSeats} usuários`;
  return `https://wa.me/${SALES_WHATSAPP}?text=${encodeURIComponent(msg)}`;
}

export type ContratarFormData = {
  school_name: string; admin_name: string; admin_email: string;
  city: string; state: string; inep_code: string;
};

export type ContratarSubmitAction =
  | { kind: 'whatsapp_interest'; url: string }
  | { kind: 'mp_checkout'; body: Record<string, unknown> };

/**
 * Decide o que o submit deve fazer — NUNCA executa o efeito colateral
 * (window.open / supabase.functions.invoke), só decide qual seria.
 * `selfServiceEnabled` deve vir de isSelfServiceCheckoutEnabled() no caller.
 */
export function resolveContratarSubmitAction(params: {
  selfServiceEnabled: boolean;
  planId: string;
  students: number;
  staff: number;
  form: ContratarFormData;
  planName: string;
  totalSeats: number;
  sandbox: boolean;
}): ContratarSubmitAction {
  if (!params.selfServiceEnabled) {
    return {
      kind: 'whatsapp_interest',
      url: buildPilotInterestWhatsAppUrl({
        schoolName: params.form.school_name,
        adminName: params.form.admin_name,
        adminEmail: params.form.admin_email,
        planName: params.planName,
        totalSeats: params.totalSeats,
      }),
    };
  }
  return {
    kind: 'mp_checkout',
    body: { plan: params.planId, students: params.students, staff: params.staff, ...params.form, sandbox: params.sandbox },
  };
}
