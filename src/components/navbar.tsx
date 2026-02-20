"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { FlaskConical, ListChecks, Home, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Session, Role } from "@/types";

const ROLE_COLORS: Record<Role, string> = {
  Admin: "bg-red-500/10 text-red-600 border-red-200",
  Manager: "bg-blue-500/10 text-blue-600 border-blue-200",
  QA: "bg-green-500/10 text-green-600 border-green-200",
  Developer: "bg-yellow-500/10 text-yellow-600 border-yellow-200",
};

function navItemsForRole(role: Role) {
  const items = [{ href: "/", label: "Home", icon: Home }];

  if (role === "QA" || role === "Admin") {
    items.push({ href: "/generate", label: "Generate", icon: FlaskConical });
  }

  // Manager, QA, Developer, and Admin can view test cases
  items.push({ href: "/test-cases", label: "Test Cases", icon: ListChecks });

  return items;
}

interface NavbarProps {
  session: Session | null;
}

export function Navbar({ session }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  // On login page, show minimal navbar
  if (pathname === "/login") {
    return null;
  }

  const navItems = session ? navItemsForRole(session.role) : [];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-14 items-center px-4 gap-4">
        <Link href="/" className="mr-4 flex items-center gap-2 font-semibold shrink-0">
          <FlaskConical className="h-5 w-5 text-primary" />
          <span className="hidden sm:inline">TC Generator</span>
        </Link>

        <nav className="flex items-center gap-1 flex-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground",
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-muted-foreground",
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            );
          })}
        </nav>

        {session && (
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">{session.name}</span>
              <Badge
                variant="outline"
                className={cn("text-xs font-medium", ROLE_COLORS[session.role])}
              >
                {session.role}
              </Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
