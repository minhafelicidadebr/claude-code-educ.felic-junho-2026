import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Role } from '@/lib/types';
import type { Database } from '@/integrations/supabase/types';
import {
  clearDemoSession,
  getDemoActiveRole,
  mapDbRoleToRole,
} from '@/lib/demo-role';

type AppRole = Database['public']['Enums']['app_role'];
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
  signUp: (email: string, password: string, name?: string, metadata?: Record<string, any>) => Promise<{ error: Error | null }>;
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

  const fetchUserData = async (userId: string) => {
    try {
      // Fetch profile
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (profileError && profileError.code !== 'PGRST116') {
        console.error('Error fetching profile:', profileError);
      }

      // Fetch role
      const { data: roleData, error: roleError } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .single();

      if (roleError && roleError.code !== 'PGRST116') {
        console.error('Error fetching role:', roleError);
      }

      // Fetch gamification stats
      const { data: statsData, error: statsError } = await supabase
        .from('gamification_stats')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (statsError && statsError.code !== 'PGRST116') {
        console.error('Error fetching stats:', statsError);
      }

      if (profileData) {
        // Troca de papel demo só para admins reais (QA em AdminUsers) ou build dev —
        // sessionStorage não pode elevar o papel de usuário comum em produção.
        const canUseDemoRole = import.meta.env.DEV || roleData?.role === 'admin_rede';
        const effectiveDbRole = (canUseDemoRole ? getDemoActiveRole() : null) || roleData?.role || 'estudante';
        setProfile(profileData);
        setUser({
          id: userId,
          email: profileData.email,
          name: profileData.name,
          role: mapDbRoleToRole(effectiveDbRole),
          schoolId: profileData.school_id,
          classId: profileData.class_id,
          league: profileData.league,
          avatarId: profileData.avatar_id,
          hasCompletedOnboarding: profileData.has_completed_onboarding,
          bio: profileData.bio
        });
      } else {
        // No profile row yet — clear user to avoid stale state
        setUser(null);
      }

      if (statsData) {
        setStats(statsData);
      }
    } catch (err) {
      console.error('Error in fetchUserData:', err);
    }
  };

  useEffect(() => {
    let mounted = true;

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        setSession(currentSession);

        if (currentSession?.user) {
          // Keep isLoading=true until user/profile is hydrated to avoid
          // race conditions where ProtectedRoute redirects to /auth while
          // session exists but user is still null (causes flickering loop).
          setIsLoading(true);
          // Defer Supabase calls with setTimeout to prevent deadlock
          setTimeout(async () => {
            await fetchUserData(currentSession.user.id);
            if (mounted) setIsLoading(false);
          }, 0);
        } else {
          setUser(null);
          setProfile(null);
          setStats(null);
          setIsLoading(false);
        }
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(async ({ data: { session: existingSession } }) => {
      setSession(existingSession);
      if (existingSession?.user) {
        await fetchUserData(existingSession.user.id);
      }
      if (mounted) setIsLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, name?: string, metadata?: Record<string, any>) => {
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
    clearDemoSession();
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setStats(null);
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!session?.user) {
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
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      profile,
      stats,
      isLoading,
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
