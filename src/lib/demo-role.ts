import type { Database } from '@/integrations/supabase/types';
import { Role } from '@/lib/types';

export type AppRole = Database['public']['Enums']['app_role'];

const ORIGINAL_ROLE_KEY = 'demoOriginalRole';
const ACTIVE_ROLE_KEY = 'demoActiveRole';

const roleMap: Record<AppRole, Role> = {
  admin_rede: Role.ADMIN_REDE,
  gestor_escolar: Role.GESTOR_ESCOLAR,
  professor_mentor: Role.PROFESSOR_MENTOR,
  lider_estudantil: Role.LIDER_ESTUDANTIL,
  estudante: Role.ESTUDANTE,
  familia: Role.FAMILIA,
  parceiro: Role.PARCEIRO,
  funcionario: Role.FUNCIONARIO,
};

const reverseRoleMap: Record<Role, AppRole> = {
  [Role.ADMIN_REDE]: 'admin_rede',
  [Role.GESTOR_ESCOLAR]: 'gestor_escolar',
  [Role.PROFESSOR_MENTOR]: 'professor_mentor',
  [Role.LIDER_ESTUDANTIL]: 'lider_estudantil',
  [Role.ESTUDANTE]: 'estudante',
  [Role.FAMILIA]: 'familia',
  [Role.PARCEIRO]: 'parceiro',
  [Role.FUNCIONARIO]: 'funcionario',
};

const readStorage = (key: string): AppRole | null => {
  try {
    return sessionStorage.getItem(key) as AppRole | null;
  } catch {
    return null;
  }
};

const writeStorage = (key: string, role: AppRole) => {
  try {
    sessionStorage.setItem(key, role);
  } catch { /* armazenamento indisponível: seguir sem persistir */ }
};

const removeStorage = (key: string) => {
  try {
    sessionStorage.removeItem(key);
  } catch { /* armazenamento indisponível: seguir sem persistir */ }
};

export const mapDbRoleToRole = (dbRole: AppRole): Role => roleMap[dbRole] || Role.ESTUDANTE;

export const mapRoleToDbRole = (role: Role): AppRole => reverseRoleMap[role] || 'estudante';

export const setDemoOriginalRole = (role: AppRole) => writeStorage(ORIGINAL_ROLE_KEY, role);

export const getDemoOriginalRole = (): AppRole | null => readStorage(ORIGINAL_ROLE_KEY);

export const clearDemoOriginalRole = () => removeStorage(ORIGINAL_ROLE_KEY);

export const setDemoActiveRole = (role: AppRole) => writeStorage(ACTIVE_ROLE_KEY, role);

export const getDemoActiveRole = (): AppRole | null => readStorage(ACTIVE_ROLE_KEY);

export const clearDemoActiveRole = () => removeStorage(ACTIVE_ROLE_KEY);

export const clearDemoSession = () => {
  clearDemoActiveRole();
  clearDemoOriginalRole();
};