"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FlaskConical, LogIn, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

const ROLE_HINTS = [
  { role: "Admin", email: "admin@example.com", password: "admin", color: "text-red-500" },
  { role: "Manager", email: "manager@example.com", password: "manager", color: "text-blue-500" },
  { role: "QA", email: "qa@example.com", password: "qa", color: "text-green-500" },
  { role: "Developer", email: "developer@example.com", password: "developer", color: "text-yellow-500" },
];

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "Login failed");
        return;
      }

      toast.success(`Welcome back, ${data.user.name}!`);
      router.push(callbackUrl);
      router.refresh();
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  function fillCredentials(hint: (typeof ROLE_HINTS)[number]) {
    setEmail(hint.email);
    setPassword(hint.password);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="rounded-xl bg-primary/10 p-3">
            <FlaskConical className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">TC Generator</h1>
          <p className="text-sm text-muted-foreground">
            Sign in to access your workspace
          </p>
        </div>

        {/* Login Card */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Sign in</CardTitle>
            <CardDescription>Enter your credentials to continue</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete="current-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full gap-2" disabled={loading}>
                <LogIn className="h-4 w-4" />
                {loading ? "Signing in…" : "Sign in"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Demo credentials */}
        <Card className="bg-muted/40">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Demo Accounts</CardTitle>
            <CardDescription className="text-xs">
              Click any role to auto-fill credentials
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2">
            {ROLE_HINTS.map((hint) => (
              <button
                key={hint.role}
                type="button"
                onClick={() => fillCredentials(hint)}
                className="flex flex-col items-start rounded-lg border bg-background p-3 text-left text-xs hover:bg-accent transition-colors"
              >
                <span className={`font-semibold ${hint.color}`}>{hint.role}</span>
                <span className="text-muted-foreground truncate w-full">{hint.email}</span>
                <span className="text-muted-foreground/70">pw: {hint.password}</span>
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Role permissions legend */}
        <div className="rounded-lg border bg-muted/20 p-4 text-xs text-muted-foreground space-y-1.5">
          <p className="font-medium text-foreground mb-2">Role Permissions</p>
          <div className="grid gap-1">
            <div className="flex gap-2"><span className="text-red-500 font-medium w-20">Admin</span><span>Full access — all features</span></div>
            <div className="flex gap-2"><span className="text-blue-500 font-medium w-20">Manager</span><span>View &amp; approve test cases</span></div>
            <div className="flex gap-2"><span className="text-green-500 font-medium w-20">QA</span><span>Generate, edit &amp; delete test cases</span></div>
            <div className="flex gap-2"><span className="text-yellow-500 font-medium w-20">Developer</span><span>View only</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
