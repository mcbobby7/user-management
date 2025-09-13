"use client";

import { ReactNode } from "react";
import { Sidebar } from "./sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    status: string;
    loginCount: number;
    createdAt: Date;
    updatedAt: Date;
  };
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        {/* Sidebar */}
        <Sidebar user={user} />
        
        {/* Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden lg:ml-0">
          {/* Main content area */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto">
            <div className="container mx-auto px-4 py-8 lg:px-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}