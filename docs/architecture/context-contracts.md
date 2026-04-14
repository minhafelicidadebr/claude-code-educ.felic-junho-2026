# Context Contracts — Inter-Domain Interfaces

## Auth → All Domains
```typescript
interface AuthContract {
  userId: string;
  role: Role;
  schoolId?: string;
  classId?: string;
  planId: string;
  isAuthenticated: boolean;
}
```

## Billing → AI, Features
```typescript
interface BillingContract {
  planId: 'free' | 'starter' | 'pro' | 'rede';
  isActive: boolean;
  hasFeature(key: string): boolean;
  getQuota(resource: string): QuotaCheck;
}
```

## Diagnostics → Recommendations, Reports
```typescript
interface DiagnosticContract {
  latestScores: Record<string, number>;
  daysSinceLastDiagnostic: number;
  riskLevel: 'low' | 'medium' | 'high';
}
```

## Gamification → Social, Recommendations
```typescript
interface GamificationContract {
  xp: number;
  streak: number;
  level: number;
  coins: number;
  badges: string[];
}
```

## AI → Observability, Billing
```typescript
interface AIContract {
  dynamicType: string;
  model: string;
  responseTimeMs: number;
  safetyFlag: boolean;
  costUSD: number;
}
```
