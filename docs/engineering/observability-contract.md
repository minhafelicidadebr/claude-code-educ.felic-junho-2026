# Observability Contract

## Event Categories

### Operational Events (for engineering)
- `auth.*` — login, signup, token refresh failures
- `ai.*` — model calls, latency, safety flags, rate limits
- `db.*` — query errors, RLS violations
- `ui.*` — component crashes, unhandled rejections

### Product Events (for growth)
- `activation.*` — signup → first value
- `engagement.*` — check-ins, missions, AI usage
- `retention.*` — streaks, badges, level-ups
- `conversion.*` — gate hits, pricing views, upgrades

## Naming Convention
`domain.object_action` (e.g., `ai.session_started`, `auth.login_failed`)

## Severity Levels
- **debug**: Verbose tracing
- **info**: Normal operations
- **warn**: Degraded but functional
- **error**: Requires attention

## Health Checks
- Real DB connectivity (not inferred)
- Edge function response times
- AI model availability
- Auth service status

## Privacy
- No PII in operational logs
- User IDs are UUIDs (pseudonymized)
- Telemetry respects LGPD consent
