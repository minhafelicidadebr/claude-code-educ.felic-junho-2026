import React from 'react';
import { useSubscription } from '@/hooks/useSubscription';
import type { BooleanFeatureKey } from '@/lib/saas/features';
import { isSaasFlagOn } from '@/lib/saas/flags';
import { Button } from '@/components/ui/button';
import { Lock, ArrowUpRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface FeatureGateProps {
  feature: BooleanFeatureKey;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showUpgrade?: boolean;
}

export const FeatureGate: React.FC<FeatureGateProps> = ({
  feature, children, fallback, showUpgrade = true,
}) => {
  const { hasFeature, plan } = useSubscription();
  const navigate = useNavigate();

  // Com a flag desligada nenhum plano bloqueia nada (comportamento atual do produto).
  if (!isSaasFlagOn('planEnforcement') || hasFeature(feature)) return <>{children}</>;
  if (fallback) return <>{fallback}</>;
  if (!showUpgrade) return null;

  return (
    <div className="flex flex-col items-center justify-center gap-3 p-8 bg-card border border-dashed border-border rounded-2xl text-center">
      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
        <Lock className="h-6 w-6 text-primary" />
      </div>
      <div>
        <p className="text-sm font-bold text-foreground">Recurso não incluído no seu plano</p>
        <p className="text-xs text-muted-foreground mt-1">
          Plano atual: <span className="font-bold capitalize">{plan}</span>
        </p>
      </div>
      <Button size="sm" className="gap-1.5" onClick={() => navigate('/admin/billing')}>
        <ArrowUpRight className="h-3.5 w-3.5" />
        Ver Planos
      </Button>
    </div>
  );
};
