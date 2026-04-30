/**
 * PremiumTabCard · tab trigger premium com orbe 3D.
 * Usado nos triggers do Tabs do BemEstarTrabalho.
 */
import { TabsTrigger } from '@/components/ui/tabs';
import { DriverIcon3D, type } from './DriverIcon3D';
import * as Lucide from 'lucide-react';
import { motion } from 'framer-motion';

type Tone = Parameters<typeof DriverIcon3D>[0]['tone'];

export function PremiumTabCard({
  value,
  label,
  iconName,
  tone = 'primary',
}: {
  value: string;
  label: string;
  iconName: string;
  tone?: Tone;
}) {
  return (
    <TabsTrigger
      value={value}
      className="group flex items-center gap-2 px-3 py-2 text-xs data-[state=active]:bg-card data-[state=active]:shadow-md data-[state=active]:border-primary/40 border border-transparent rounded-lg transition-all"
    >
      <motion.div whileHover={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 0.5 }} className="shrink-0">
        <DriverIcon3D iconName={iconName} tone={tone} size="sm" hover={false} />
      </motion.div>
      <span className="font-medium">{label}</span>
    </TabsTrigger>
  );
}
