"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

import { HugeiconsIcon } from "@hugeicons/react";
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";

import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
    const { resolvedTheme, setTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon-sm" disabled />
        );
    }

    return (
        <Tooltip>
            <TooltipTrigger render={(<Button
                variant="ghost"
                size="icon-sm"
                aria-label="Toggle theme"
                onClick={() =>
                    setTheme(resolvedTheme === "dark" ? "light" : "dark")
                }
            >
                <HugeiconsIcon
                    icon={resolvedTheme === "dark" ? Sun03Icon : Moon02Icon}
                    strokeWidth={2}
                />
            </Button>)} />

            <TooltipContent>Toggle theme</TooltipContent>
        </Tooltip>
    );
}