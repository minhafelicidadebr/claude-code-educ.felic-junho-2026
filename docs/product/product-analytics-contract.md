# Product Analytics Contract

## Event Taxonomy
See `src/lib/analytics/events.ts` for the canonical event list.

## Funnels
See `src/lib/analytics/funnelDefinitions.ts` for tracked funnels:
1. **Activation** — Signup → First Check-in → First Diagnostic
2. **Engagement Loop** — Weekly check-in → mission → AI → practice
3. **Premium Conversion** — Gate hit → Pricing → CTA → Subscribe
4. **Institutional Onboarding** — School → Invites → Import → Diagnostic

## Cohort Dimensions
- **Role**: estudante, professor, gestor, família
- **Plan**: free, starter, pro, rede
- **School**: by school_id
- **Time**: weekly cohorts by signup date

## Key Metrics
| Metric | Definition |
|--------|-----------|
| DAU/MAU | Distinct users with check-in in period |
| Activation Rate | Users completing onboarding + first diagnostic |
| Streak Retention | % users maintaining 7+ day streak |
| AI Engagement | Sessions per active user per week |
| Conversion Rate | Free→Paid within 30 days of gate hit |
| NPS Proxy | Average AI feedback rating (1-5) |

## Privacy
- Events use user_id (UUID, pseudonymized)
- No PII in event metadata
- School-level aggregation for benchmarks
- Compliant with LGPD consent framework
