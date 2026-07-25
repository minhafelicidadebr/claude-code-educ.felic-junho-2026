import { FlaskConical, HandshakeIcon } from 'lucide-react';
import { useProductMode } from '@/contexts/ProductModeContext';

const CONFIG = {
  demo: {
    icon: FlaskConical,
    label: 'Ambiente de demonstração · dados simulados',
    className: 'bg-violet-500/15 border-violet-500/30 text-violet-700 dark:text-violet-300',
  },
  pilot: {
    icon: HandshakeIcon,
    label: 'Piloto institucional',
    className: 'bg-sky-500/15 border-sky-500/30 text-sky-700 dark:text-sky-300',
  },
} as const;

/**
 * Badge discreto (canto fixo, não sticky de largura cheia — diferente do
 * DemoRoleBanner) indicando que o ambiente não é produção. Some
 * automaticamente em modo production; nada a fazer no consumidor.
 */
export const ProductModeBadge = () => {
  const { mode, isNonProduction } = useProductMode();
  if (!isNonProduction || mode === 'production') return null;

  const { icon: Icon, label, className } = CONFIG[mode];

  return (
    <div
      role="status"
      className={`fixed bottom-3 left-3 z-40 flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm backdrop-blur ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
};
