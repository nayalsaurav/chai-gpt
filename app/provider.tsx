"use client"
import { ClerkProvider } from "@clerk/nextjs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode } from "react";
import { useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

export function Providers({ children }: { children: ReactNode }) {
    const [queryClient] = useState(() => new QueryClient())

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider>
                <ClerkProvider afterSignOutUrl="/sign-in">
                    <TooltipProvider>
                        {children}
                        <Toaster />
                    </TooltipProvider>
                </ClerkProvider>
            </ThemeProvider>
        </QueryClientProvider>
    )
} 