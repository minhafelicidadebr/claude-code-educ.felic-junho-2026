import React from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex text-foreground bg-background">
      <Sidebar />
      <div className="flex-1 flex flex-col md:pl-64 transition-all duration-200">
        <Topbar />
        <main className="flex-1 p-4 md:p-6 overflow-x-hidden mb-20 md:mb-0">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
};
