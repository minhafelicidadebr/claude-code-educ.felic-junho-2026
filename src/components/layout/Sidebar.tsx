import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as LucideIcons from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { SIDEBAR_SECTIONS, hasRole } from '@/lib/rbac';
import { isFlagEnabled } from '@/lib/flags';
import { foundationNavRoutes } from '@/lib/foundation-trail';
import { useNotifications } from '@/hooks/useNotifications';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import appFlowerIcon from '@/assets/logo-rede-bem-estar.png';
import AcolhimentoModal from './AcolhimentoModal';

const Icon = ({ name, className }: { name: string; className?: string }) => {
  // @ts-ignore
  const IconComponent = LucideIcons[name];
  return IconComponent ? <IconComponent className={className} /> : <LucideIcons.Circle className={className} />;
};

export const Sidebar: React.FC = () => {
  const { user } = useSupabaseAuth();
  const location = useLocation();
  const { unreadCount } = useNotifications();
  const [showAcolhimento, setShowAcolhimento] = useState(false);
  const [exploreAll, setExploreAll] = useState(false);

  if (!user) return null;

  // Modo Fundação: navegação reduzida ao trilho do Fluxo 1 até o usuário
  // pedir mais ("Explorar tudo"). Recomenda sem trancar (regra C3).
  const foundationOn = isFlagEnabled('foundation-mode');
  const allowedRoutes = foundationOn && !exploreAll ? foundationNavRoutes(user.role) : null;

  return (
    <aside className="w-64 h-screen bg-background/95 backdrop-blur-xl border-r border-border flex flex-col fixed left-0 top-0 z-40 hidden md:flex">
      {/* Brand */}
      <div className="p-5 border-b border-border flex items-center gap-3">
        <img
          src={appFlowerIcon}
          alt="Ícone Rede do Bem-Estar"
          className="h-10 w-10 object-contain"
        />
        <div className="flex flex-col">
          <span className="text-sm font-bold text-foreground leading-tight tracking-wide font-display">REDE DO</span>
          <span className="text-xs font-bold text-primary tracking-wider font-display">BEM-ESTAR</span>
        </div>
      </div>

      {/* Navigation with sections */}
      <ScrollArea className="flex-1 py-3">
        <nav className="px-3 space-y-4">
          {SIDEBAR_SECTIONS.map((section) => {
            const visibleItems = section.items
              .filter(item => hasRole(user.role, item.roles))
              .filter(item => !allowedRoutes || allowedRoutes.has(item.to));
            if (visibleItems.length === 0) return null;

            return (
              <div key={section.title}>
                <p className="text-[10px] font-bold text-muted-foreground/60 uppercase tracking-widest px-3 mb-1.5">
                  {section.title}
                </p>
                <ul className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const isActive = location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                    const showBadge = item.to === '/notificacoes' && unreadCount > 0;

                    return (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className={cn(
                            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 group relative",
                            isActive
                              ? "bg-primary/10 text-foreground border border-primary/20"
                              : "text-muted-foreground hover:bg-secondary/80 hover:text-foreground"
                          )}
                        >
                          {/* Active indicator */}
                          {isActive && (
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-primary rounded-r-full" />
                          )}

                          <Icon
                            name={item.icon}
                            className={cn(
                              "h-[18px] w-[18px] transition-colors shrink-0",
                              isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                            )}
                          />
                          <span className="truncate">{item.label}</span>

                          {showBadge && (
                            <Badge className="ml-auto bg-destructive text-destructive-foreground text-[10px] h-5 min-w-5 px-1.5 flex items-center justify-center">
                              {unreadCount > 9 ? '9+' : unreadCount}
                            </Badge>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
          {foundationOn && (
            <button
              onClick={() => setExploreAll((v) => !v)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-muted-foreground hover:bg-secondary/80 hover:text-foreground transition-all duration-200"
            >
              {exploreAll ? (
                <LucideIcons.ChevronUp className="h-4 w-4" />
              ) : (
                <LucideIcons.Compass className="h-4 w-4" />
              )}
              <span>{exploreAll ? 'Mostrar só o essencial' : 'Explorar tudo'}</span>
            </button>
          )}
        </nav>
      </ScrollArea>

      {/* Acolhimento CTA */}
      <div className="px-3 pb-2">
        <button
          onClick={() => setShowAcolhimento(true)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-200 group"
        >
          <div className="p-1.5 rounded-lg bg-emerald-500/20">
            <LucideIcons.HeartHandshake className="h-[18px] w-[18px] text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <span className="text-sm font-bold text-emerald-400 tracking-wide uppercase">
            Acolhimento
          </span>
        </button>
      </div>

      {/* User card + footer */}
      <div className="p-3 border-t border-border">
        <Link
          to="/perfil"
          className={cn(
            "flex items-center gap-3 p-2.5 rounded-xl transition-all hover:bg-secondary/80 group",
            location.pathname === '/perfil' && "bg-primary/10 border border-primary/20"
          )}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white text-sm font-bold shadow-md shadow-primary/20">
            {user.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-foreground truncate">{user.name}</p>
            <p className="text-[10px] text-muted-foreground truncate">{user.email}</p>
          </div>
        </Link>

        <div className="mt-2 px-2 flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground/50 font-medium uppercase tracking-widest">
            v3.0 • 2026
          </span>
          <span className="text-[10px] text-muted-foreground/50">
            Neuroscience Powered
          </span>
        </div>
      </div>

      {/* Acolhimento Modal */}
      <AcolhimentoModal open={showAcolhimento} onClose={() => setShowAcolhimento(false)} />
    </aside>
  );
};
