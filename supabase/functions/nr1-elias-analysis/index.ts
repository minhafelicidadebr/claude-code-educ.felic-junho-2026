// Deterministic reading of the same protected campaign results shown in the app.
import { jsonResponse, requireUser, CORS_HEADERS } from "../_shared/ai-guard.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS_HEADERS });
  if (req.method !== "POST") return jsonResponse({ error: "method_not_allowed" }, 405);

  const auth = await requireUser(req);
  if (!auth.ok) return auth.response;

  const body = await req.json().catch(() => null);
  const campaignId = body?.campaign_id;
  if (typeof campaignId !== "string" || !/^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(campaignId)) {
    return jsonResponse({ error: "invalid_campaign_id" }, 400);
  }
  const { data, error } = await auth.client.rpc("get_nr1_campaign_dimension_aggregates", {
    p_campaign_id: campaignId,
  });
  if (error) return jsonResponse({ error: "results_unavailable" }, 503);
  if (data?.status === "not_authorized") return jsonResponse({ error: "not_authorized" }, 403);
  if (data?.status !== "ready" || data.scoring_version !== "copsoq-ii-campaign-v1") {
    return jsonResponse({ error: "results_unavailable" }, 422);
  }

  const workload = data.subscales.find((cell: { id: string }) => cell.id === "quantitative_demands");
  const guidance = workload?.riskScore >= 67
    ? "As exigências quantitativas merecem investigação. Localize tarefas repetidas, prazos concorrentes ou falta de cobertura com os trabalhadores antes de escolher uma mudança."
    : workload
      ? "Use a dimensão de exigências quantitativas para orientar perguntas à equipe. Revise as demais dimensões publicadas e o contexto antes de definir prioridades."
      : "A dimensão de exigências quantitativas está indisponível para interpretação. As dimensões publicadas podem orientar a revisão técnica do contexto de trabalho.";
  const narrative = [
    "Leitura coletiva do COPSOQ II. Cada dimensão reunida tem pelo menos cinco sessões distintas com todos os itens válidos.",
    guidance,
    "Valide a condição no trabalho real. Combine uma medida de acompanhamento, um responsável e uma data para revisar a proposta com a equipe.",
  ].join("\n\n");
  return jsonResponse({ narrative });
});
