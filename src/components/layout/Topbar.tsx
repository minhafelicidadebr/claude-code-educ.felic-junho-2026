import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useGamification } from '@/contexts/GamificationContext';
import { Role } from '@/lib/types';
import { ROLE_LABELS } from '@/lib/rbac';
import { Bell, LogOut, Zap, Star, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Topbar: React.FC = () => {
  const { user, changeRole, logout } = useAuth();
  const { stats, currentLevel } = useGamification();
  
  if (!user) return null;

  return (
    <header className="h-16 bg-background/80 backdrop-blur-md border-b border-border flex items-center justify-between px-6 sticky top-0 z-30 transition-all duration-300">
      <div className="flex items-center gap-4">
        <div className="md:hidden text-foreground">
          <Menu className="h-6 w-6" />
        </div>
        <div className="hidden md:flex text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full uppercase tracking-wider">
          {user?.schoolId ? "Escola Viva Taguatinga" : "Visão de Rede"}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Stats Widget (Gamified) */}
        <div className="hidden md:flex items-center gap-4 mr-2 ml-2">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-xp/10 rounded-full border border-xp/20">
            <Zap className="h-4 w-4 text-xp fill-xp" />
            <span className="text-sm font-bold text-xp">{stats.xp} XP</span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 bg-level/10 rounded-full border border-level/20">
            <Star className="h-3.5 w-3.5 text-level" />
            <span className="text-xs font-bold text-level">Lvl {currentLevel.level}</span>
          </div>
        </div>

        {/* Dev Context Switcher */}
        <div className="hidden lg:flex items-center gap-2 mr-2 border-l border-border pl-4">
          <select 
            className="text-xs border border-border rounded p-1 bg-card text-muted-foreground hover:text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
            value={user?.role}
            onChange={(e) => changeRole(e.target.value as Role)}
          >
            {Object.values(Role).map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>

        {/* Notification Bell */}
        <button className="p-2 rounded-full text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors relative">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-destructive rounded-full border border-background"></span>
        </button>
        
        {/* User Profile */}
        <Link to="/perfil" className="flex items-center gap-3 pl-2 group">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold text-foreground leading-none group-hover:text-primary transition-colors">{user?.name}</div>
            <div className="text-[10px] text-muted-foreground font-medium mt-1 uppercase tracking-wider">{ROLE_LABELS[user?.role]}</div>
          </div>
          <div className="h-9 w-9 rounded-full bg-gradient-neon flex items-center justify-center text-lg shadow-inner group-hover:ring-2 group-hover:ring-primary/50 transition-all text-white font-bold">
            {user?.avatarId || user?.name.charAt(0)}
          </div>
        </Link>

        <button 
          onClick={logout}
          className="ml-2 p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-all"
          title="Sair"
        >
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
};
