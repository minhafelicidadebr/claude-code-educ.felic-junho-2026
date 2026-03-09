// ============================================
// PAGE: AdminHealth
// Página de saúde do sistema para admins
// ============================================

import React from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { SystemHealthDashboard } from '@/components/admin/SystemHealthDashboard';

const AdminHealth: React.FC = () => {
  return (
    <AppShell>
      <SystemHealthDashboard />
    </AppShell>
  );
};

export default AdminHealth;
