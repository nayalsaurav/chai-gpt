"use client";

import { AppSidebar } from "@/features/conversation/component/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";

export function ChatShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-h-svh overflow-hidden flex flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 px-4 border-b">
          <SidebarTrigger />
          {/* <div className="w-px h-4 bg-border mx-1" /> */}
        </header>
        <div className="flex flex-1 flex-col p-4">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
