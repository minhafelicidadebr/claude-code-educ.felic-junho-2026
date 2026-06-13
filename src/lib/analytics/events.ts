// ============================================
// PRODUCT ANALYTICS — Event Taxonomy
// JSON_09: PRODUCT_ANALYTICS_AND_GROWTH_INSTRUMENTATION
// ============================================

/**
 * Standardized event taxonomy following:
 * - object_action naming (e.g., onboarding_completed)
 * - Categorized by domain and funnel stage
 */
export const ANALYTICS_EVENTS = {
  // ── Activation Funnel ──
  SIGNUP_STARTED: 'signup_started',
  SIGNUP_COMPLETED: 'signup_completed',
  EMAIL_VERIFIED: 'email_verified',
  ONBOARDING_STEP: 'onboarding_step',
  ONBOARDING_COMPLETED: 'onboarding_completed',
  FIRST_CHECKIN: 'first_checkin',
  FIRST_MISSION: 'first_mission',
  FIRST_DIAGNOSTIC: 'first_diagnostic',

  // ── Engagement ──
  CHECKIN_COMPLETED: 'checkin_completed',
  MISSION_STARTED: 'mission_started',
  MISSION_COMPLETED: 'mission_completed',
  COLLECTIVE_MISSION_JOINED: 'collective_mission_joined',
  DIAGNOSTIC_STARTED: 'diagnostic_started',
  DIAGNOSTIC_COMPLETED: 'diagnostic_completed',
  AI_SESSION_STARTED: 'ai_session_started',
  AI_MESSAGE_SENT: 'ai_message_sent',
  ACADEMY_LESSON_STARTED: 'academy_lesson_started',
  ACADEMY_LESSON_COMPLETED: 'academy_lesson_completed',
  PRACTICE_STARTED: 'practice_started',
  PRACTICE_COMPLETED: 'practice_completed',

  // ── Retention & Habit ──
  STREAK_MILESTONE: 'streak_milestone',
  BADGE_EARNED: 'badge_earned',
  LEVEL_UP: 'level_up',
  STORE_PURCHASE: 'store_purchase',
  DAILY_BONUS_CLAIMED: 'daily_bonus_claimed',
  BOSS_DAMAGE_DEALT: 'boss_damage_dealt',

  // ── Social & Viral ──
  GIFT_SENT: 'gift_sent',
  REFERRAL_CREATED: 'referral_created',
  REFERRAL_CONVERTED: 'referral_converted',
  PROFILE_SHARED: 'profile_shared',
  PERMA_PASSPORT_SHARED: 'perma_passport_shared',

  // ── Conversion ──
  PRICING_PAGE_VIEWED: 'pricing_page_viewed',
  UPGRADE_CTA_CLICKED: 'upgrade_cta_clicked',
  FEATURE_GATE_HIT: 'feature_gate_hit',
  TRIAL_STARTED: 'trial_started',
  SUBSCRIPTION_CREATED: 'subscription_created',

  // ── Admin / Institutional ──
  SCHOOL_CREATED: 'school_created',
  INVITE_SENT: 'invite_sent',
  CSV_IMPORT_STARTED: 'csv_import_started',
  REPORT_GENERATED: 'report_generated',
  EVIDENCE_SUBMITTED: 'evidence_submitted',
  EVIDENCE_REVIEWED: 'evidence_reviewed',

  // ── Compliance ──
  LGPD_CONSENT_GRANTED: 'lgpd_consent_granted',
  LGPD_DATA_REQUESTED: 'lgpd_data_requested',

  // ── Modo Fundação (Fluxo 1 · tempo até o primeiro valor) ──
  FOUNDATION_STEP_CLICKED: 'foundation_step_clicked',
  FOUNDATION_TRAIL_COMPLETED: 'foundation_trail_completed',

  // ── Ciclo GRO (Liga das Gestões · marcos operacionais derivados de dado real) ──
  GRO_ORG_READY: 'gro_org_ready',
  GRO_CAMPAIGN_CREATED: 'gro_campaign_created',
  GRO_LISTENING_K5: 'gro_listening_k5',
  GRO_RISK_MAPPED: 'gro_risk_mapped',
  GRO_ACTION_DEFINED: 'gro_action_defined',
  GRO_DOCUMENT_GENERATED: 'gro_document_generated',
  GRO_NEXT_ACTION_CLICKED: 'gro_next_action_clicked',
} as const;

export type AnalyticsEvent = typeof ANALYTICS_EVENTS[keyof typeof ANALYTICS_EVENTS];
