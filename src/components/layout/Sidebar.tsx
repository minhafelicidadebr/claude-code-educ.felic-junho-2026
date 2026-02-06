import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { SIDEBAR_ITEMS, hasRole } from '@/lib/rbac';
import institutoFlowerLogo from '@/assets/instituto-felicidade-flower.png';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <LucideIcons.Circle className={className} />;
};

export const Sidebar: React.FC = () => {
  const { user } = useSupabaseAuth();
  const location = useLocation();

  if (!user) return null;

  return (
    <aside className="w-64 h-screen bg-background/95 backdrop-blur-xl border-r border-border flex flex-col fixed left-0 top-0 z-40 hidden md:flex shadow-2xl">
      {/* Brand with Instituto Logo */}
      <div className="p-6 border-b border-border flex items-center gap-3">
        <img 
          src={institutoFlowerLogo} 
          alt="Instituto Felicidade" 
          className="h-10 w-10 object-contain"
        />
        <div className="flex flex-col">
          <span className="text-sm font-bold text-foreground leading-tight tracking-wide font-display">REDE DO</span>
          <span className="text-xs font-bold text-primary tracking-wider font-display">BEM-ESTAR</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
        <ul className="space-y-1">
          {SIDEBAR_ITEMS.filter(item => hasRole(user.role, item.roles)).map((item) => {
            const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300
                  ${isActive 
                    ? 'bg-secondary text-foreground shadow-inner border border-border' 
                    : 'text-muted-foreground hover:bg-secondary/50 hover:text-foreground hover:translate-x-1'
                  }`}
                >
                  <Icon name={item.icon} className={`h-5 w-5 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-card/30">
        <div className="text-[10px] text-muted-foreground font-medium uppercase tracking-widest">
          Neuroscience Powered
        </div>
        <div className="text-[10px] text-muted-foreground/60 mt-1">
          v3.0 MVP &bull; 2026
        </div>
      </div>
    </aside>
  );
};
