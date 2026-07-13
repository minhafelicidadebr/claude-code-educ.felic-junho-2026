import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Share2, Copy, Check, Zap, Flame, Trophy, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ROLE_LABELS } from '@/lib/rbac';
import { calculateLevel } from '@/lib/gamification-data';

interface ShareProfileCardProps {
  userName: string;
  role: string;
  xp: number;
  streak: number;
  badges: number;
  missions: number;
}

export const ShareProfileCard: React.FC<ShareProfileCardProps> = ({
  userName, role, xp, streak, badges, missions,
}) => {
  const [copied, setCopied] = useState(false);
  const level = calculateLevel(xp);

  const handleShare = () => {
    const text = `🌟 Perfil na Game da Felicidade\n👤 ${userName} | ${(ROLE_LABELS as Record<string, string>)[role] || role}\n⚡ ${xp.toLocaleString()} XP | Nível ${level.current.level}\n🔥 ${streak} dias de streak\n🏆 ${badges} badges | 🎯 ${missions} missões\n\nJunte-se à rede! 🚀`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="bg-gradient-to-br from-primary/10 via-card to-accent/5 rounded-2xl p-5 border border-primary/20"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-foreground flex items-center gap-2 text-sm">
          <Share2 className="h-4 w-4 text-primary" />
          Compartilhar Perfil
        </h3>
      </div>

      {/* Mini card preview */}
      <div className="bg-background/50 rounded-xl p-4 border border-border mb-4 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-gradient-neon flex items-center justify-center text-lg shadow-neon">
            {userName.charAt(0)}
          </div>
          <div>
            <p className="font-bold text-foreground text-sm">{userName}</p>
            <p className="text-[10px] text-muted-foreground">{(ROLE_LABELS as Record<string, string>)[role] || role} · Nível {level.current.level}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {[
            { icon: Zap, value: xp.toLocaleString(), label: 'XP', color: 'text-xp' },
            { icon: Flame, value: streak, label: 'Streak', color: 'text-streak' },
            { icon: Trophy, value: badges, label: 'Badges', color: 'text-badge' },
            { icon: Star, value: missions, label: 'Missões', color: 'text-primary' },
          ].map((item) => (
            <div key={item.label} className="text-center">
              <item.icon className={`h-3 w-3 mx-auto mb-0.5 ${item.color}`} />
              <p className="text-xs font-bold text-foreground">{item.value}</p>
              <p className="text-[8px] text-muted-foreground uppercase">{item.label}</p>
            </div>
          ))}
        </div>
      </div>

      <Button onClick={handleShare} variant="outline" className="w-full" size="sm">
        {copied ? <><Check className="h-4 w-4 mr-2 text-perma-m" /> Copiado!</> : <><Copy className="h-4 w-4 mr-2" /> Copiar Perfil</>}
      </Button>
    </motion.div>
  );
};
