import React from 'react';
import { useAuthorization } from '@/hooks/useAuthorization';

interface RequirePermissionProps {
  action: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  mode?: 'hide' | 'disable';
}

export const RequirePermission: React.FC<RequirePermissionProps> = ({
  action,
  children,
  fallback = null,
  mode = 'hide',
}) => {
  const { can } = useAuthorization();

  if (can(action)) return <>{children}</>;

  if (mode === 'disable') {
    return (
      <div className="opacity-40 pointer-events-none select-none" aria-disabled="true">
        {children}
      </div>
    );
  }

  return <>{fallback}</>;
};
