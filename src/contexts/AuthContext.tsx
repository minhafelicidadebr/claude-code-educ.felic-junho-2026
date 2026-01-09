import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Role, User } from '../lib/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (code: string) => Promise<boolean>;
  logout: () => void;
  changeRole: (role: Role) => void;
  completeOnboarding: (avatarId: string) => void;
  updateAvatar: (avatarId: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const createMockUser = (role: Role, name: string = 'Usuário Teste'): User => ({
  id: `user-${Math.random().toString(36).substr(2, 9)}`,
  name: name,
  role: role,
  schoolId: 'school-abc',
  classId: role === Role.ESTUDANTE ? 'class-xyz' : undefined,
  league: role === Role.ESTUDANTE || role === Role.FAMILIA ? 'A' : 'B',
  hasCompletedOnboarding: false
});

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null); 
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  useEffect(() => {
    if (user) {
      localStorage.setItem('auth_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('auth_user');
    }
  }, [user]);

  const login = async (code: string): Promise<boolean> => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800));

    const upperCode = code.toUpperCase().trim();
    let newUser: User | null = null;

    switch (upperCode) {
      case 'ADMIN':
        newUser = createMockUser(Role.ADMIN_REDE, 'Admin da Rede');
        break;
      case 'GESTOR':
        newUser = createMockUser(Role.GESTOR_ESCOLAR, 'Diretora Maria');
        break;
      case 'PROF':
        newUser = createMockUser(Role.PROFESSOR_MENTOR, 'Prof. Carlos');
        break;
      case 'ALUNO':
        newUser = createMockUser(Role.ESTUDANTE, 'Joãozinho Silva');
        break;
      case 'LIDER':
        newUser = createMockUser(Role.LIDER_ESTUDANTIL, 'Ana Clara (Líder)');
        break;
      case 'FAMILIA':
        newUser = createMockUser(Role.FAMILIA, 'Mãe do João');
        break;
      default:
        newUser = null;
    }

    if (newUser) {
      const onboardingStatus = localStorage.getItem(`onboarding_${newUser.role}`);
      if (onboardingStatus) {
        newUser.hasCompletedOnboarding = true;
        newUser.avatarId = onboardingStatus;
      }
      
      setUser(newUser);
      setIsLoading(false);
      return true;
    } else {
      setIsLoading(false);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
  };

  const changeRole = (role: Role) => {
    if (user) {
      setUser({ ...user, role });
    }
  };

  const completeOnboarding = (avatarId: string) => {
    if (user) {
      const updatedUser = { ...user, hasCompletedOnboarding: true, avatarId };
      setUser(updatedUser);
      localStorage.setItem(`onboarding_${user.role}`, avatarId);
    }
  };

  const updateAvatar = (avatarId: string) => {
    if (user) {
      const updatedUser = { ...user, avatarId };
      setUser(updatedUser);
      localStorage.setItem(`onboarding_${user.role}`, avatarId);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, changeRole, completeOnboarding, updateAvatar }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
