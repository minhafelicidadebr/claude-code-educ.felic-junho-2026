# Domain Map — Bounded Contexts

## Contexts

### 1. Identidade & Acesso
- **Owner**: auth, profiles, user_roles, invite_tokens
- **Exports**: user identity, role, permissions
- **Files**: `useAuth.tsx`, `routePermissions.ts`, `rbac.ts`

### 2. Organizações & Redes
- **Owner**: organizations, org_members, school_nodes
- **Exports**: tenant context, school hierarchy
- **Files**: `useOrganization.ts`, `OrgDashboard.tsx`

### 3. Diagnósticos & Instrumentos
- **Owner**: diagnostic_results, quiz_item_bank, quiz_sessions
- **Exports**: PERMA+V scores, COPSOQ results, risk levels
- **Files**: `diagnostics-data.ts`, `copsoq-data.ts`, `Diagnosticos.tsx`

### 4. Gamificação & Reputação
- **Owner**: gamification_stats, badges_earned, weekly_xp, boss_battles
- **Exports**: XP, streaks, levels, league, store
- **Files**: `GamificationContext.tsx`, `gamification-data.ts`

### 5. Trilhas & Aprendizagem
- **Owner**: academy_progress, sm2_cards, concept_mastery
- **Exports**: learning state, mastery level
- **Files**: `academy-data.ts`, `useAcademyProgress.tsx`

### 6. IA Mentora
- **Owner**: ai_chat_sessions, alegria_memory, ai_interaction_log
- **Exports**: session state, memory context
- **Files**: `modelRouter.ts`, `policyEngine.ts`, `promptRegistry.ts`

### 7. Evidências & Validação
- **Owner**: evidence_items, evidence_reviews, best_practices
- **Exports**: submission status, review decisions
- **Files**: `useEvidenceEngine.ts`, `EvidenceUpload.tsx`

### 8. Analytics & Relatórios
- **Owner**: activation_events, school_health_scores
- **Exports**: health scores, funnel data
- **Files**: `useProductAnalytics.ts`, `events.ts`, `funnelDefinitions.ts`

### 9. Billing & Entitlements
- **Owner**: subscriptions, plan_features, invoices
- **Exports**: plan status, feature gates, quotas
- **Files**: `useSubscription.ts`, `entitlementEngine.ts`, `quotaPolicy.ts`

### 10. Compliance & Auditoria
- **Owner**: audit_log, lgpd_consent_events, lgpd_data_requests
- **Exports**: consent status, audit trail
- **Files**: `useLGPD.ts`, `AdminAuditLog.tsx`

## Dependency Rules
- Contexts communicate via hooks (never direct DB queries between domains)
- Auth context is a dependency for all others
- Billing context gates AI and premium features
- Analytics observes all contexts but modifies none
