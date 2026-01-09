import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutGrid, CalendarCheck, Trophy, ShoppingBag, User } from 'lucide-react';

const NAV_ITEMS = [
  { icon: LayoutGrid, label: 'Início', to: '/dashboard' },
  { icon: CalendarCheck, label: 'Missões', to: '/missoes' },
  { icon: Trophy, label: 'Ranking', to: '/scoreboard' },
  { icon: ShoppingBag, label: 'Loja', to: '/loja' },
  { icon: User, label: 'Perfil', to: '/perfil' },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border safe-area-bottom">
      <div className="flex justify-around items-center h-16 px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center flex-1 py-2 transition-all duration-200
                ${isActive 
                  ? 'text-primary' 
                  : 'text-muted-foreground hover:text-foreground'
                }`}
            >
              <div className={`p-1.5 rounded-xl transition-all ${isActive ? 'bg-primary/10' : ''}`}>
                <item.icon className={`h-5 w-5 ${isActive ? 'drop-shadow-[0_0_8px_hsl(var(--primary))]' : ''}`} />
              </div>
              <span className="text-[10px] font-medium mt-1">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
