import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, Heart, CalendarCheck, Trophy, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import appFlowerIcon from '@/assets/app-flower-icon.png';

const NAV_ITEMS = [
  { icon: LayoutGrid, label: 'Início', to: '/dashboard' },
  { icon: Heart, label: 'Check-in', to: '/checkin' },
  { icon: Sparkles, label: 'Missões', to: '/missoes', isCenter: true },
  { icon: Trophy, label: 'Ranking', to: '/scoreboard' },
  { icon: User, label: 'Perfil', to: '/perfil' },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex justify-around items-end h-16 px-1">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);

          if (item.isCenter) {
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center justify-center flex-1 -mt-4"
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all",
                  isActive
                    ? "bg-gradient-to-br from-primary to-accent shadow-primary/30 scale-105"
                    : "bg-gradient-to-br from-primary/80 to-accent/80 shadow-primary/20"
                )}>
                  <img src={appFlowerIcon} alt="Ícone Game da Felicidade" className="h-6 w-6 object-contain" />
                </div>
                <span className={cn(
                  "text-[10px] font-bold mt-1",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center flex-1 py-2 transition-all duration-200",
                isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-xl transition-all",
                isActive && "bg-primary/10"
              )}>
                <item.icon className={cn(
                  "h-5 w-5",
                  isActive && "drop-shadow-[0_0_8px_hsl(var(--primary))]"
                )} />
              </div>
              <span className="text-[10px] font-medium mt-0.5">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
