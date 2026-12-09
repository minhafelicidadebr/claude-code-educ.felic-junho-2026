import { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Role } from '@/lib/types';
import { Constants, type Database } from '@/integrations/supabase/types';
import { useQueryClient } from '@tanstack/react-query';
import {
  clearDemoSession,
  getDemoActiveRole,
  mapDbRoleToRole,
} from '@/lib/demo-role';

export type AccessIssue = 'unlinked' | 'error' | null;
type Profile = Database['public']['Tables']['profiles']['Row'];
type GamificationStats = Database['public']['Tables']['gamification_stats']['Row'];

interface AuthUser {
  id: string;
  email: string | null;
  name: string;
  role: Role;
  schoolId?: string | null;
  classId?: string | null;
  league?: 'A' | 'B' | null;
  avatarId?: string | null;
  hasCompletedOnboarding?: boolean | null;
  bio?: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  profile: Profile | null;
  stats: GamificationStats | null;
  isLoading: boolean;
  accessIssue: AccessIssue;
  signUp: (email: string, password: string, name?: string, metadata?: Record<string, unknown>) => Promise<{ error: Error | null }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ error: Error | null }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<GamificationStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [accessIssue, setAccessIssue] = useState<AccessIssue>(null);
  const requestVersion = useRef(0);
  const activeUserId = useRef<string | null>(null);
  const queryClient = useQueryClient();

  const clearIdentity = useCallback(() => {
    setUser(null);
    setProfile(null);
    setStats(null);
  }, []);

  const fetchUserData = useCallback(async (userId: string, requestedVersion?: number) => {
    if (activeUserId.current !== userId) return;
    const version = requestedVersion ?? ++requestVersion.current;
    setIsLoading(true);
    queryClient.clear();
    clearIdentity();
    setAccessIssue(null);
    try {
      const [{ data: profileData, error: profileError }, { data: roleData, error: roleError }] = await Promise.all([
        supabase.from('profiles').select('*').eq('user_id', userId).single(),
        supabase.from('user_roles').select('role').eq('user_id', userId).single(),
      ]);
      if (version !== requestVersion.current) return;
      if ((profileError && profileError.code !== 'PGRST116') || (roleError && roleError.code !== 'PGRST116')) {
        setAccessIssue('error');
        return;
      }
      // No missing/unknown role may fall back to student, even in a development build.
      if (!profileData || !roleData || !Constants.public.Enums.app_role.includes(roleData.role)) {
        setAccessIssue('unlinked');
        return;
      }
      const schoolRequired = ['gestor_escolar', 'professor_mentor', 'lider_estudantil', 'estudante', 'funcionario'].includes(roleData.role);
      if (schoolRequired && !profileData.school_id) {
        setAccessIssue('unlinked');
        return;
      }
      // Demo navigation remains available only to a verified network administrator.
      const demoRole = roleData.role === 'admin_rede' ? getDemoActiveRole() : null;
      const effectiveRole = demoRole && Constants.public.Enums.app_role.includes(demoRole) ? demoRole : roleData.role;
      setProfile(profileData);
      setUser({
        id: userId,
        email: profileData.email,
        name: profileData.name,
        role: mapDbRoleToRole(effectiveRole),
        schoolId: profileData.school_id,
        classId: profileData.class_id,
        league: profileData.league,
        avatarId: profileData.avatar_id,
        hasCompletedOnboarding: profileData.has_completed_onboarding,
        bio: profileData.bio,
      });
      setIsLoading(false);
      // Optional gamification must not block entry into the school.
      const { data: statsData } = await supabase.from('gamification_stats').select('*').eq('user_id', userId).single();
      if (version === requestVersion.current) setStats(statsData ?? null);
    } catch {
      if (version === requestVersion.current) {
        clearIdentity();
        setAccessIssue('error');
      }
    } finally {
      if (version === requestVersion.current) setIsLoading(false);
    }
  }, [clearIdentity, queryClient]);

  const applySession = useCallback((currentSession: Session | null) => {
    const version = ++requestVersion.current;
    const nextId = currentSession?.user.id ?? null;
    if (activeUserId.current !== nextId) {
      queryClient.clear();
      clearDemoSession();
    }
    activeUserId.current = nextId;
    setSession(currentSession);
    clearIdentity();
    setAccessIssue(null);
    setIsLoading(!!nextId);
    if (nextId) {
      // Defer API work outside Supabase's auth callback lock.
      setTimeout(() => {
        if (version === requestVersion.current) void fetchUserData(nextId, version);
      }, 0);
    }
  }, [clearIdentity, fetchUserData, queryClient]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      applySession(currentSession);
    });
    const initialVersion = requestVersion.current;
    void supabase.auth.getSession().then(({ data, error }) => {
      if (initialVersion !== requestVersion.current) return;
      if (error) {
        setAccessIssue('error');
        setIsLoading(false);
      } else applySession(data.session);
    }).catch(() => {
      if (initialVersion === requestVersion.current) {
        setAccessIssue('error');
        setIsLoading(false);
      }
    });
    return () => {
      ++requestVersion.current;
      subscription.unsubscribe();
    };
  }, [applySession]);

  const signUp = async (email: string, password: string, name?: string, metadata?: Record<string, unknown>) => {
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            name: name || email.split('@')[0],
            ...metadata
          }
        }
      });

      if (error) {
        return { error };
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) {
        return { error };
      }

      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const signOut = async () => {
    applySession(null);
    clearDemoSession();
    // Clear this device immediately even if the network is unavailable.
    await supabase.auth.signOut({ scope: 'local' });
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!session?.user || !user || accessIssue || activeUserId.current !== session.user.id) {
      return { error: new Error('Not authenticated') };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('user_id', session.user.id);

      if (error) {
        return { error };
      }

      // Refresh profile data
      await fetchUserData(session.user.id);
      return { error: null };
    } catch (err) {
      return { error: err as Error };
    }
  };

  const refreshProfile = async () => {
    if (session?.user) {
      await fetchUserData(session.user.id);
    } else {
      const version = ++requestVersion.current;
      setIsLoading(true);
      try {
        const { data, error } = await supabase.auth.getSession();
        if (version !== requestVersion.current) return;
        if (error) throw error;
        applySession(data.session);
      } catch {
        if (version === requestVersion.current) {
          setAccessIssue('error');
          setIsLoading(false);
        }
      }
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      stats,
      isLoading,
      accessIssue,
      signUp,
      signIn,
      signOut,
      updateProfile,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useSupabaseAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useSupabaseAuth must be used within an AuthProvider');
  }
  return context;
};
