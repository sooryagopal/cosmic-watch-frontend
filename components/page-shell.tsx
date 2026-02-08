'use client';

import { ReactNode } from 'react';
import { Header } from '@/components/header';

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background relative">
      {/* Subtle background pattern — dark only */}
      <div className="fixed inset-0 pointer-events-none dark:block hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(217_91%_60%/0.08),transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,hsl(221_83%_53%/0.05),transparent_60%)]" />
      </div>
      {/* Light mode subtle gradient */}
      <div className="fixed inset-0 pointer-events-none dark:hidden block">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(217_91%_60%/0.04),transparent_60%)]" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
