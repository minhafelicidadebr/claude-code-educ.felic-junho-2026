import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Sparkles, LogIn, AlertCircle, Heart, Zap, Users, Target, Trophy, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const PERMA_ICONS = [
  { icon: Heart, color: 'text-yellow-400', label: 'P', delay: '0s' },
  { icon: Zap, color: 'text-orange-400', label: 'E', delay: '0.1s' },
  { icon: Users, color: 'text-rose-400', label: 'R', delay: '0.2s' },
  { icon: Target, color: 'text-emerald-400', label: 'M', delay: '0.3s' },
  { icon: Trophy, color: 'text-blue-400', label: 'A', delay: '0.4s' },
  { icon: Activity, color: 'text-green-400', label: 'V', delay: '0.5s' },
];

export const Login = () => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    const success = await login(code);
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Código inválido. Tente: ALUNO, PROF, GESTOR, ADMIN, FAMILIA, LIDER');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[150px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-[150px] animate-pulse animation-delay-500" />

      {/* Content */}
      <div className="relative z-10 w-full max-w-md space-y-8">
        {/* Logo & Title */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-neon shadow-neon mb-4">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-foreground font-display tracking-tight">
            Rede do <span className="gradient-text-primary">Bem-Estar</span>
          </h1>
          <p className="text-muted-foreground text-lg">
            Plataforma gamificada de bem-estar escolar
          </p>
        </div>

        {/* PERMA Icons Row */}
        <div className="flex justify-center gap-3">
          {PERMA_ICONS.map((item, idx) => (
            <div 
              key={idx}
              className={`w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center float ${item.color}`}
              style={{ animationDelay: item.delay }}
            >
              <item.icon className="h-5 w-5" />
            </div>
          ))}
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6 space-y-4 shadow-card">
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                Código de Acesso
              </label>
              <Input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Digite seu código..."
                className="h-12 text-center text-lg font-mono uppercase bg-secondary border-border focus:border-primary focus:ring-primary"
                autoFocus
              />
            </div>

            {error && (
              <div className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg border border-destructive/20">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <Button 
              type="submit" 
              disabled={isLoading || !code}
              className="w-full h-12 bg-gradient-neon hover:opacity-90 text-white font-bold text-lg shadow-neon transition-all"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Entrando...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <LogIn className="h-5 w-5" />
                  Entrar na Rede
                </span>
              )}
            </Button>
          </div>

          {/* Helper Text */}
          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Códigos de teste: <span className="font-mono text-primary">ALUNO</span>, <span className="font-mono text-primary">PROF</span>, <span className="font-mono text-primary">GESTOR</span>, <span className="font-mono text-primary">ADMIN</span>
            </p>
          </div>
        </form>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground/60 space-y-1">
          <p>Powered by Neuroscience & Positive Psychology</p>
          <p>PERMA+V Model &bull; v3.0</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
