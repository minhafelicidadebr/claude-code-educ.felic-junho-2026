import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, LogIn, UserPlus, Mail, Lock, User, Eye, EyeOff,
  AlertCircle, CheckCircle, ArrowRight, Heart, Zap, Users,
  Target, Trophy, Activity, Loader2, GraduationCap, BookOpen,
  BarChart3, Home, Star, Shield, Briefcase, ChevronDown, School
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage
} from '@/components/ui/form';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { useSupabaseAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import {
  signInSchema, signUpSchema, SignInFormData, SignUpFormData, getAuthErrorMessage
} from '@/lib/validations/auth';
import appFlowerIcon from '@/assets/logo-rede-bem-estar.png';

const PERMA_ICONS = [
  { icon: Heart, color: 'text-yellow-400', label: 'P', delay: 0 },
  { icon: Zap, color: 'text-orange-400', label: 'E', delay: 0.1 },
  { icon: Users, color: 'text-rose-400', label: 'R', delay: 0.2 },
  { icon: Target, color: 'text-emerald-400', label: 'M', delay: 0.3 },
  { icon: Trophy, color: 'text-blue-400', label: 'A', delay: 0.4 },
  { icon: Activity, color: 'text-green-400', label: 'V', delay: 0.5 }
];

const ROLE_OPTIONS = [
  { value: 'admin_rede', label: 'Administrador', icon: Shield, emoji: '🛡️', description: 'Gerencia toda a rede escolar', requiresSchool: false, canCreateSchool: true },
  { value: 'gestor_escolar', label: 'Gestor Escolar', icon: BarChart3, emoji: '📊', description: 'Arquiteto da cultura escolar', requiresSchool: true, canCreateSchool: true },
  { value: 'professor_mentor', label: 'Professor Mentor', icon: BookOpen, emoji: '📖', description: 'Guardião do clima emocional', requiresSchool: true, canCreateSchool: false },
  { value: 'estudante', label: 'Estudante', icon: GraduationCap, emoji: '🎓', description: 'Aluno participante da jornada', requiresSchool: true, canCreateSchool: false },
  { value: 'lider_estudantil', label: 'Líder Estudantil', icon: Star, emoji: '⭐', description: 'Embaixador do bem-estar na turma', requiresSchool: true, canCreateSchool: false },
  { value: 'familia', label: 'Família', icon: Home, emoji: '❤️', description: 'Suporte na jornada do estudante', requiresSchool: false, canCreateSchool: false },
  { value: 'funcionario', label: 'Funcionário', icon: Briefcase, emoji: '👤', description: 'Colaborador da comunidade escolar', requiresSchool: true, canCreateSchool: false },
];

type AuthMode = 'signin' | 'signup';

interface SchoolNode {
  id: string;
  school_id: string;
  node_name: string;
}

export const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'signin';
  const preselectedRole = searchParams.get('role') || '';
  const planFromUrl = searchParams.get('plan') || 'free';
  const trialFromUrl = searchParams.get('trial') === 'true';
  const inviteToken = searchParams.get('invite') || '';

  const [mode, setMode] = useState<AuthMode>(inviteToken ? 'signup' : initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedRole, setSelectedRole] = useState(preselectedRole);
  const [selectedSchool, setSelectedSchool] = useState('');
  const [schools, setSchools] = useState<SchoolNode[]>([]);
  const [loadingSchools, setLoadingSchools] = useState(false);
  const [isCreatingSchool, setIsCreatingSchool] = useState(false);
  const [newSchoolName, setNewSchoolName] = useState('');
  const [inviteInfo, setInviteInfo] = useState<{ school_name?: string; role?: string; email?: string } | null>(null);

  const { signIn, signUp, user, isLoading } = useSupabaseAuth();

  const currentRoleOption = ROLE_OPTIONS.find(r => r.value === selectedRole);
  const needsSchool = currentRoleOption?.requiresSchool ?? false;
  const canCreateSchool = currentRoleOption?.canCreateSchool ?? false;

  // Fetch schools
  useEffect(() => {
    const fetchSchools = async () => {
      setLoadingSchools(true);
      const { data } = await supabase
        .from('school_nodes')
        .select('id, school_id, node_name')
        .order('node_name');
      if (data) setSchools(data);
      setLoadingSchools(false);
    };
    fetchSchools();
  }, []);

  useEffect(() => {
    if (user && !isLoading) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [user, isLoading, navigate, location]);

  const signInForm = useForm<SignInFormData>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' }
  });

  const signUpForm = useForm<SignUpFormData>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' }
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
    setIsSubmitting(false);
  };

  const handleSignUp = async (data: SignUpFormData) => {
    setError(null);
    setSuccess(null);

    if (!selectedRole) {
      setError('Selecione seu perfil para continuar.');
      return;
    }
    if (needsSchool && !selectedSchool && !isCreatingSchool) {
      setError('Selecione sua escola para continuar.');
      return;
    }
    if (isCreatingSchool && !newSchoolName.trim()) {
      setError('Digite o nome da escola para continuar.');
      return;
    }

    setIsSubmitting(true);

    const metadata: Record<string, any> = {
      role: selectedRole,
      school_id: (!isCreatingSchool && needsSchool) ? selectedSchool : null,
    };
    if (isCreatingSchool && newSchoolName.trim()) {
      metadata.new_school_name = newSchoolName.trim();
    }
    if (inviteToken) metadata.invite_token = inviteToken;

    const { error: authError, data: authData } = await signUp(data.email, data.password, data.name, metadata) as any;

    if (authError) {
      setError(getAuthErrorMessage(authError));
      setIsSubmitting(false);
      return;
    }

    // Consome o invite token (gera vínculo escola+role no servidor)
    if (inviteToken && authData?.user?.id) {
      try {
        await (supabase as any).rpc('consume_invite_token', {
          p_token: inviteToken, p_user_id: authData.user.id,
        });
      } catch (e) {
        console.warn('consume_invite_token failed', e);
      }
    }

    if (trialFromUrl && planFromUrl !== 'free') {
      try {
        localStorage.setItem('pending_plan_upgrade', JSON.stringify({
          plan: planFromUrl, trial: true,
          trial_ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        }));
      } catch {}
    }

    setSuccess('Conta criada com sucesso! Verifique seu email para confirmar. 🎉');
    setIsSubmitting(false);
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
      <div className="absolute top-1/4 left-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-primary/20 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 sm:w-96 h-64 sm:h-96 bg-accent/20 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '500ms' }} />

      <motion.div
        className="relative z-10 w-full max-w-md space-y-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Logo & Title */}
        <div className="text-center space-y-3">
          <motion.div
            className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-neon shadow-neon p-3"
            whileHover={{ scale: 1.05, rotate: 5 }}
          >
            <img
              src={appFlowerIcon}
              alt="Ícone Rede do Bem-Estar"
              className="h-full w-full object-contain"
              loading="eager"
            />
          </motion.div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground font-display tracking-tight">
            Rede do <span className="gradient-text-primary">Bem-Estar</span>
          </h1>
          <p className="text-muted-foreground text-base sm:text-lg">
            {mode === 'signin' ? 'Entre para sua jornada de florescimento' : 'Comece sua transformação hoje'}
          </p>
        </div>

        {/* PERMA Icons */}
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

        {/* Auth Form */}
        <motion.div className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-5 sm:p-6 shadow-card" layout>
          <AnimatePresence mode="wait">
            {mode === 'signin' ? (
              <motion.div key="signin" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3 }}>
                <Form {...signInForm}>
                  <form onSubmit={signInForm.handleSubmit(handleSignIn)} className="space-y-4">
                    <FormField control={signInForm.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type="email" placeholder="seu@email.com" className="h-11 sm:h-12 pl-10 bg-secondary border-border" autoComplete="email" disabled={isSubmitting} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    <FormField control={signInForm.control} name="password" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Senha</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type={showPassword ? 'text' : 'password'} placeholder="••••••••" className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border" autoComplete="current-password" disabled={isSubmitting} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors" tabIndex={-1}>
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    <AuthMessages error={error} success={success} />

                    <Button type="submit" disabled={isSubmitting} className="w-full h-11 sm:h-12 bg-gradient-neon hover:opacity-90 text-white font-bold text-base sm:text-lg shadow-neon">
                      {isSubmitting ? (
                        <span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" />Entrando...</span>
                      ) : (
                        <span className="flex items-center gap-2"><LogIn className="h-5 w-5" />Entrar na Rede</span>
                      )}
                    </Button>
                  </form>
                </Form>
              </motion.div>
            ) : (
              <motion.div key="signup" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                {inviteToken ? (
                  <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div className="text-xs">
                      <p className="font-bold text-emerald-300">Convite válido detectado</p>
                      <p className="text-emerald-200/80">Você foi convidado para integrar uma escola. Complete o cadastro abaixo.</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
                    <p className="text-xs font-bold text-amber-300 mb-1">⚠ Acesso restrito a escolas contratantes</p>
                    <p className="text-[11px] text-amber-200/80 mb-2">
                      A Rede do Bem-Estar é um SaaS B2B. Só é possível criar perfis (estudantes, professores, famílias, funcionários) dentro de uma escola que já contratou a plataforma. Se você é um <strong>gestor</strong>, contrate o plano da sua escola. Se foi convidado, peça ao gestor um link de convite.
                    </p>
                    <div className="flex gap-2">
                      <a href="/contratar" className="flex-1 text-center text-xs font-bold bg-primary text-primary-foreground py-2 px-3 rounded-lg hover:bg-primary/90 transition">
                        Contratar para minha escola
                      </a>
                    </div>
                  </div>
                )}
                <Form {...signUpForm}>
                  <form onSubmit={signUpForm.handleSubmit(handleSignUp)} className="space-y-4">
                    {/* ===== ROLE SELECTOR ===== */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                        Seu Perfil *
                      </label>
                      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
                        {ROLE_OPTIONS.map((role) => {
                          const Icon = role.icon;
                          const isSelected = selectedRole === role.value;
                          return (
                            <motion.button
                              key={role.value}
                              type="button"
                              onClick={() => {
                                setSelectedRole(role.value);
                                setSelectedSchool('');
                                setIsCreatingSchool(false);
                                setNewSchoolName('');
                                setError(null);
                              }}
                              className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all ${
                                isSelected
                                  ? 'border-primary bg-primary/10 shadow-sm'
                                  : 'border-border bg-secondary/50 hover:border-muted-foreground/30'
                              }`}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm ${
                                isSelected ? 'bg-primary/20' : 'bg-muted'
                              }`}>
                                {role.emoji}
                              </div>
                              <div className="min-w-0">
                                <p className={`text-xs font-semibold truncate ${isSelected ? 'text-primary' : 'text-foreground'}`}>
                                  {role.label}
                                </p>
                                <p className="text-[10px] text-muted-foreground truncate">{role.description}</p>
                              </div>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ===== SCHOOL SELECTOR (conditional) ===== */}
                    <AnimatePresence>
                      {(needsSchool || canCreateSchool) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-2 overflow-hidden"
                        >
                          <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider block">
                            <School className="inline h-3 w-3 mr-1" />
                            Escola {needsSchool ? '*' : '(opcional)'}
                          </label>

                          {!isCreatingSchool ? (
                            <>
                              {loadingSchools ? (
                                <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
                                  <Loader2 className="h-4 w-4 animate-spin" /> Carregando escolas...
                                </div>
                              ) : schools.length === 0 && !canCreateSchool ? (
                                <div className="p-3 rounded-lg bg-muted/50 border border-border text-sm text-muted-foreground">
                                  Nenhuma escola cadastrada ainda. Contate o administrador.
                                </div>
                              ) : (
                                <>
                                  {schools.length > 0 && (
                                    <Select value={selectedSchool} onValueChange={(v) => { setSelectedSchool(v); setError(null); }}>
                                      <SelectTrigger className="h-11 sm:h-12 bg-secondary border-border">
                                        <SelectValue placeholder="Selecione sua escola" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        {schools.map((school) => (
                                          <SelectItem key={school.school_id} value={school.school_id}>
                                            {school.node_name}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                  )}
                                  {canCreateSchool && (
                                    <button
                                      type="button"
                                      onClick={() => { setIsCreatingSchool(true); setSelectedSchool(''); setError(null); }}
                                      className="w-full flex items-center justify-center gap-2 p-2.5 rounded-lg border-2 border-dashed border-primary/30 text-primary text-sm font-medium hover:bg-primary/5 hover:border-primary/50 transition-all"
                                    >
                                      <School className="h-4 w-4" />
                                      Cadastrar Nova Escola
                                    </button>
                                  )}
                                </>
                              )}
                            </>
                          ) : (
                            <motion.div
                              initial={{ opacity: 0, y: -8 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="space-y-2"
                            >
                              <div className="relative">
                                <School className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  value={newSchoolName}
                                  onChange={(e) => setNewSchoolName(e.target.value)}
                                  placeholder="Nome da nova escola"
                                  className="h-11 sm:h-12 pl-10 bg-secondary border-border"
                                  disabled={isSubmitting}
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => { setIsCreatingSchool(false); setNewSchoolName(''); setError(null); }}
                                className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                              >
                                ← Selecionar escola existente
                              </button>
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Name */}
                    <FormField control={signUpForm.control} name="name" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Nome Completo *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type="text" placeholder="Seu nome" className="h-11 sm:h-12 pl-10 bg-secondary border-border" autoComplete="name" disabled={isSubmitting} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    {/* Email */}
                    <FormField control={signUpForm.control} name="email" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Email *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type="email" placeholder="seu@email.com" className="h-11 sm:h-12 pl-10 bg-secondary border-border" autoComplete="email" disabled={isSubmitting} />
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    {/* Password */}
                    <FormField control={signUpForm.control} name="password" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Senha *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type={showPassword ? 'text' : 'password'} placeholder="Mínimo 6 caracteres" className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border" autoComplete="new-password" disabled={isSubmitting} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" tabIndex={-1}>
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    {/* Confirm Password */}
                    <FormField control={signUpForm.control} name="confirmPassword" render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Confirmar Senha *</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input {...field} type={showConfirmPassword ? 'text' : 'password'} placeholder="Repita a senha" className="h-11 sm:h-12 pl-10 pr-10 bg-secondary border-border" autoComplete="new-password" disabled={isSubmitting} />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" tabIndex={-1}>
                              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )} />

                    {/* Selected role badge */}
                    {currentRoleOption && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/20 text-xs"
                      >
                        <span>{currentRoleOption.emoji}</span>
                        <span className="text-muted-foreground">Cadastrando como</span>
                        <span className="font-semibold text-primary">{currentRoleOption.label}</span>
                        {isCreatingSchool && newSchoolName && (
                          <>
                            <span className="text-muted-foreground">· Nova escola:</span>
                            <span className="font-semibold text-foreground truncate">{newSchoolName}</span>
                          </>
                        )}
                        {!isCreatingSchool && selectedSchool && (
                          <>
                            <span className="text-muted-foreground">em</span>
                            <span className="font-semibold text-foreground truncate">
                              {schools.find(s => s.school_id === selectedSchool)?.node_name}
                            </span>
                          </>
                        )}
                      </motion.div>
                    )}

                    <AuthMessages error={error} success={success} />

                    <Button type="submit" disabled={isSubmitting} className="w-full h-11 sm:h-12 bg-gradient-neon hover:opacity-90 text-white font-bold text-base sm:text-lg shadow-neon">
                      {isSubmitting ? (
                        <span className="flex items-center gap-2"><Loader2 className="h-5 w-5 animate-spin" />Criando conta...</span>
                      ) : (
                        <span className="flex items-center gap-2"><UserPlus className="h-5 w-5" />Criar Conta</span>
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
              <span>{mode === 'signin' ? 'Não tem uma conta?' : 'Já tem uma conta?'}</span>
              <span className="font-semibold text-primary group-hover:underline flex items-center gap-1">
                {mode === 'signin' ? 'Criar conta' : 'Fazer login'}
                <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
          </div>
        </motion.div>

        <div className="text-center text-xs text-muted-foreground/60 space-y-1">
          <p>Powered by Neuroscience & Positive Psychology</p>
          <p>PERMA+V Model • v3.0</p>
        </div>
      </motion.div>
    </div>
  );
};

// Extracted sub-component for messages
const AuthMessages = ({ error, success }: { error: string | null; success: string | null }) => (
  <>
    <AnimatePresence>
      {error && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-2 text-destructive text-sm bg-destructive/10 p-3 rounded-lg border border-destructive/20">
          <AlertCircle className="h-4 w-4 flex-shrink-0" /><span>{error}</span>
        </motion.div>
      )}
    </AnimatePresence>
    <AnimatePresence>
      {success && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
          className="flex items-center gap-2 text-green-400 text-sm bg-green-500/10 p-3 rounded-lg border border-green-500/20">
          <CheckCircle className="h-4 w-4 flex-shrink-0" /><span>{success}</span>
        </motion.div>
      )}
    </AnimatePresence>
  </>
);

export default Auth;
