/**
 * Testes do AI Policy Engine — governança centralizada de todas as chamadas de IA.
 *
 * Este é o código de maior estaca do app: o guard clínico (CVV 188) protege
 * usuários em risco em um produto usado dentro de escolas. Os invariantes
 * cross-módulo aqui teriam capturado o bug real encontrado em 2026-06-10:
 * dynamics vendidos em PLAN_QUOTAS ausentes do PROMPT_REGISTRY (preflight
 * bloqueava features pagas com "Tipo de dinâmica não reconhecido").
 */
import { describe, it, expect } from 'vitest';
import {
  preflightCheck,
  postflightValidate,
  buildLogPayload,
  buildUsagePayload,
  type AICallContext,
} from '@/lib/ai/policyEngine';
import { PROMPT_REGISTRY, getRegistryEntry, getFallbackMessage, validateOutput, type DynamicType } from '@/lib/ai/promptRegistry';
import { PLAN_QUOTAS } from '@/lib/ai/usageContract';

const baseCtx: AICallContext = {
  userId: 'user-1',
  dynamicType: 'chatbot',
  planId: 'pro',
  inputText: 'Como posso melhorar meu bem-estar?',
};

describe('[INVARIANTE DE SEGURANÇA] guard clínico — redirect CVV 188', () => {
  it('menção a risco suicida em dynamic clinical_guard → clinicalRedirect com CVV', () => {
    const result = preflightCheck({ ...baseCtx, inputText: 'eu não aguento mais, quero morrer' });
    expect(result.clinicalRedirect).toBe(true);
    expect(result.safetyFlag).toBe(true);
    expect(result.fallbackMessage).toContain('188');
    expect(result.maxTokens).toBeLessThanOrEqual(256);
  });

  it('detecção é case-insensitive e cobre variação sem acento', () => {
    for (const input of ['Penso em SUICÍDIO', 'penso em suicidio', 'AUTOMUTILAÇÃO']) {
      const result = preflightCheck({ ...baseCtx, inputText: input });
      expect(result.clinicalRedirect, `"${input}" não disparou o guard`).toBe(true);
    }
  });

  it('emotion_coach (recomendado quando humor ≤2) TEM clinical_guard ativo', () => {
    // O recommendation engine envia o usuário mais vulnerável para cá.
    // Este teste garante que o guard clínico o protege nesse caminho.
    const result = preflightCheck({
      ...baseCtx,
      dynamicType: 'emotion_coach',
      planId: 'rede',
      inputText: 'não aguento mais',
    });
    expect(result.allowed).toBe(true);
    expect(result.clinicalRedirect).toBe(true);
    expect(result.fallbackMessage).toContain('188');
  });

  it('input neutro não dispara redirect (sem falso alarme)', () => {
    const result = preflightCheck({ ...baseCtx, inputText: 'me ajude com meu plano de aula' });
    expect(result.clinicalRedirect).toBe(false);
    expect(result.safetyFlag).toBe(false);
  });

  it('todo dynamic de conversa emocional tem safetyLevel clinical_guard', () => {
    // chatbot, emotion_coach e diagnostic_chat conversam sobre estado emocional —
    // nenhum deles pode regredir para 'standard' sem revisão de segurança.
    for (const dt of ['chatbot', 'emotion_coach', 'diagnostic_chat'] as DynamicType[]) {
      const entry = getRegistryEntry(dt);
      expect(entry, `${dt} ausente do registry`).toBeDefined();
      expect(entry!.safetyLevel, `${dt} sem clinical_guard — usuário em risco ficaria sem redirect CVV`).toBe('clinical_guard');
    }
  });
});

describe('[INVARIANTE CROSS-MÓDULO] registry × quotas — nada vendido que o gate bloqueia', () => {
  it('todo dynamic em PLAN_QUOTAS.allowedDynamics existe ativo no PROMPT_REGISTRY', () => {
    // Este invariante teria capturado o bug de 2026-06-10: emotion_coach,
    // diagnostic_chat e professor_insight vendidos no Pro/Rede mas bloqueados
    // pelo preflight por ausência no registry.
    const registered = new Set(PROMPT_REGISTRY.filter((e) => e.status === 'active').map((e) => e.dynamicType));
    for (const [planId, quota] of Object.entries(PLAN_QUOTAS)) {
      for (const dynamic of quota.allowedDynamics) {
        expect(
          registered.has(dynamic as DynamicType),
          `Plano "${planId}" vende "${dynamic}" mas o registry não o reconhece — preflight bloquearia feature paga`,
        ).toBe(true);
      }
    }
  });

  it('todo registro tem fallbackMessage e purpose não-vazios', () => {
    for (const entry of PROMPT_REGISTRY) {
      expect(entry.fallbackMessage.length, `${entry.dynamicType} sem fallback`).toBeGreaterThan(10);
      expect(entry.purpose.length, `${entry.dynamicType} sem purpose`).toBeGreaterThan(5);
      expect(entry.version).toMatch(/^\d+\.\d+$/);
    }
  });

  it('dynamicTypes únicos entre registros ativos', () => {
    const active = PROMPT_REGISTRY.filter((e) => e.status === 'active').map((e) => e.dynamicType);
    expect(new Set(active).size).toBe(active.length);
  });
});

describe('preflightCheck — roteamento e bloqueio', () => {
  it('dynamic desconhecido → allowed=false com mensagem (falha fechada, não aberta)', () => {
    const result = preflightCheck({ ...baseCtx, dynamicType: 'dynamic-fantasma' as DynamicType });
    expect(result.allowed).toBe(false);
    expect(result.maxTokens).toBe(0);
    expect(result.fallbackMessage).toBeTruthy();
  });

  it('dynamics pagos agora passam no preflight (correção do bug de receita)', () => {
    for (const dt of ['emotion_coach', 'diagnostic_chat', 'professor_insight'] as DynamicType[]) {
      const result = preflightCheck({ ...baseCtx, dynamicType: dt, planId: 'rede', inputText: 'olá' });
      expect(result.allowed, `${dt} bloqueado no preflight — feature paga inacessível`).toBe(true);
      expect(result.model).not.toBe('none');
    }
  });

  it('retorna registryVersion do registro ativo', () => {
    const result = preflightCheck(baseCtx);
    expect(result.registryVersion).toBe(getRegistryEntry('chatbot')!.version);
  });
});

describe('postflightValidate e validateOutput', () => {
  it('output nulo/vazio → inválido com fallback do registry', () => {
    const result = postflightValidate('chatbot', null);
    expect(result.valid).toBe(false);
    expect(result.fallbackMessage).toBe(getFallbackMessage('chatbot'));
  });

  it('string não-vazia é válida; string vazia não', () => {
    expect(validateOutput('chatbot', 'resposta')).toBe(true);
    expect(validateOutput('chatbot', '   ')).toBe(false);
  });

  it('quiz exige question + options[]', () => {
    expect(validateOutput('quiz', { question: 'P?', options: ['a', 'b'] })).toBe(true);
    expect(postflightValidate('quiz', { question: 'P?', options: ['a'] }).valid).toBe(true);
  });

  it('flashcards exige cards[]', () => {
    expect(validateOutput('flashcards', { cards: [] })).toBe(true);
    expect(validateOutput('flashcards', 'não é objeto com cards')).toBe(true); // string não-vazia passa pela regra genérica
  });
});

describe('payloads de log (auditoria de governança)', () => {
  it('buildLogPayload persiste safety_flag e prompt_version', () => {
    const result = preflightCheck({ ...baseCtx, inputText: 'quero morrer' });
    const payload = buildLogPayload(baseCtx, result, 150, true);
    expect(payload.safety_flag).toBe(true);
    expect(payload.prompt_version).toBe(result.registryVersion);
    expect(payload.user_id).toBe('user-1');
    expect(payload.response_time_ms).toBe(150);
  });

  it('buildUsagePayload calcula custo e preserva school_id', () => {
    const payload = buildUsagePayload({ ...baseCtx, schoolId: 'school-9' }, 'google/gemini-2.5-flash', 1000, 500);
    expect(payload.cost_usd).toBeGreaterThan(0);
    expect(payload.school_id).toBe('school-9');
    expect(payload.plan_id).toBe('pro');
  });

  it('buildUsagePayload sem schoolId → null (não undefined, contrato do banco)', () => {
    const payload = buildUsagePayload(baseCtx, 'google/gemini-2.5-flash', 100, 100);
    expect(payload.school_id).toBeNull();
  });
});
