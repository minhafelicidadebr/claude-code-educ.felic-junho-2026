import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  ArrowRight,
  Heart,
  Zap,
  Users,
  Target,
  Trophy,
  Activity,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { useSupabaseAuth } from '@/hooks/useAuth';
import {
  signInSchema,
  signUpSchema,
  SignInFormData,
  SignUpFormData,
  getAuthErrorMessage
} from '@/lib/validations/auth';

const PERMA_ICONS = [
  { icon: Heart, color: 'text-yellow-400', label: 'Positive Emotions', delay: 0 },
  { icon: Zap, color: 'text-orange-400', label: 'Engagement', delay: 0.1 },
  { icon: Users, color: 'text-rose-400', label: 'Relationships', delay: 0.2 },
  { icon: Target, color: 'text-emerald-400', label: 'Meaning', delay: 0.3 },
  { icon: Trophy, color: 'text-blue-400', label: 'Accomplishment', delay: 0.4 },
  { icon: Activity, color: 'text-green-400', label: 'Vitality', delay: 0.5 }
];

type AuthMode = 'signin' | 'signup';

export const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const preselectedRole = searchParams.get('role');

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { signIn, signUp, user, isLoading } = useSupabaseAuth();

  const ROLE_DISPLAY: Record<string, string> = {
    estudante: '🎓 Estudante',
    lider_estudantil: '⭐ Líder Estudantil',
    professor_mentor: '📖 Professor Mentor',
    gestor_escolar: '📊 Gestor Escolar',
    familia: '❤️ Família',
    funcionario: '👤 Funcionário',
    parceiro: '🌐 Parceiro',
    admin_rede: '🛡️ Admin',
  };

  // Redirect if already authenticated
  useEffect(() => {
    if (user && !isLoading) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [user, isLoading, navigate, location]);

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const handleSignIn = async (data: SignInFormData) => {
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    const { error: authError } = await signIn(data.email, data.password);

    if (authError) {
      setError(getAuthErrorMessage(authError));
      setIsSubmitting(false);
      return;
    }

    setSuccess('Login realizado com sucesso! Redirecionando...');
    // Navigation will happen automatically via useEffect
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    const { error: authError } = await signUp(data.email, data.password, data.name);

    if (authError) {
      setError(getAuthErrorMessage(authError));
      setIsSubmitting(false);
      return;
    }

    setSuccess('Conta criada com sucesso! Bem-vindo à Rede do Bem-Estar! 🎉');
    // Navigation will happen automatically via useEffect
  };

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError(null);
    setSuccess(null);
    signInForm.reset();
    signUpForm.reset();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-12 w-12 text-primary animate-spin" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5" />
      <div className="absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-primary/20 rounded-full blur-[120px] sm:blur-[150px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-accent/20 rounded-full blur-[120px] sm:blur-[150px] animate-pulse" style={{ animationDelay: '500ms' }} />

      {/* Content */}
      <motion.div
        className="relative z-10 w-full max-w-md space-y-6 sm:space-y-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo & Title */}
        <div className="text-center space-y-3 sm:space-y-4">
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-neon shadow-neon"
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <Sparkles className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground font-display tracking-tight">
            Rede do <span className="gradient-text-primary">Bem-Estar</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg px-4">
            {mode === 'signin' 
              ? 'Entre para sua jornada de florescimento'
              : 'Comece sua transformação hoje'
            }
          </p>
          {preselectedRole && mode === 'signup' && ROLE_DISPLAY[preselectedRole] && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-sm font-medium text-primary"
            >
              {ROLE_DISPLAY[preselectedRole]}
            </motion.div>
          )}
        </div>

        {/* PERMA Icons Row */}
        <div className="flex justify-center gap-2 sm:gap-3">
          {PERMA_ICONS.map((item, idx) => (
            <motion.div
              key={idx}
              className={`w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-card border border-border flex items-center justify-center ${item.color}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: item.delay, duration: 0.3 }}
              whileHover={{ scale: 1.1, y: -2 }}
            >
              <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
            </motion.div>
          ))}
        </div>

        {/* Auth Form Card */}
        <motion.div
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-5 sm:p-6 shadow-card"
          layout
        >
          <AnimatePresence mode="wait">
            {mode === 'signin' ? (
              <motion.div
                key="signin"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.3 }}
              >
                <Form {...signInForm}>
                  <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                    <FormField
                      control={signInForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Email
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="seu@email.com"
                                className="h-11 sm:h-12 pl-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="email"
                                disabled={isSubmitting}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signInForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Senha
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="current-password"
                                disabled={isSubmitting}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                tabIndex={-1}
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {/* Error Message */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg border border-destructive/20"
                        >
                          <AlertCircle className="h-4 w-4 flex-shrink-0" />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Success Message */}
                    <AnimatePresence>
                      {success && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 p-3 rounded-lg border border-green-500/20"
                        >
                          <CheckCircle className="h-4 w-4 flex-shrink-0" />
                          <span>{success}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-11 sm:h-12 bg-gradient-neon hover:opacity-90 text-white font-bold text-base sm:text-lg shadow-neon transition-all"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Entrando...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <LogIn className="h-5 w-5" />
                          Entrar na Rede
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>
              </motion.div>
            ) : (
              <motion.div
                key="signup"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Form {...signUpForm}>
                  <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                    <FormField
                      control={signUpForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Nome Completo
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type="text"
                                placeholder="Seu nome"
                                className="h-11 sm:h-12 pl-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="name"
                                disabled={isSubmitting}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Email
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type="email"
                                placeholder="seu@email.com"
                                className="h-11 sm:h-12 pl-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="email"
                                disabled={isSubmitting}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Senha
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Mínimo 6 caracteres"
                                className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="new-password"
                                disabled={isSubmitting}
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                tabIndex={-1}
                              >
                                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={signUpForm.control}
                      name="confirmPassword"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                            Confirmar Senha
                          </FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                              <Input
                                {...field}
                                type={showConfirmPassword ? 'text' : 'password'}
                                placeholder="Repita a senha"
                                className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border focus:border-primary focus:ring-primary"
                                autoComplete="new-password"
                                disabled={isSubmitting}
                              />
                              <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                tabIndex={-1}
                              >
                                {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage className="text-xs" />
                        </FormItem>
                      )}
                    />

                    {/* Error Message */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg border border-destructive/20"
                        >
                          <AlertCircle className="h-4 w-4 flex-shrink-0" />
                          <span>{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Success Message */}
                    <AnimatePresence>
                      {success && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 p-3 rounded-lg border border-green-500/20"
                        >
                          <CheckCircle className="h-4 w-4 flex-shrink-0" />
                          <span>{success}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full h-11 sm:h-12 bg-gradient-neon hover:opacity-90 text-white font-bold text-base sm:text-lg shadow-neon transition-all"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center gap-2">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          Criando conta...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <UserPlus className="h-5 w-5" />
                          Criar Conta
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mode Toggle */}
          <div className="mt-5 pt-5 border-t border-border">
            <button
              onClick={toggleMode}
              disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group disabled:opacity-50"
            >
              <span>
                {mode === 'signin' 
                  ? 'Não tem uma conta?' 
                  : 'Já tem uma conta?'
                }
              </span>
              <span className="font-semibold text-primary group-hover:underline flex items-center gap-1">
                {mode === 'signin' ? 'Criar conta' : 'Fazer login'}
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="text-center text-xs text-muted-foreground/60 space-y-1">
          <p>Powered by Neuroscience & Positive Psychology</p>
          <p>PERMA+V Model • v3.0</p>
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
