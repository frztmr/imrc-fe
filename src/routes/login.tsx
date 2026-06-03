import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store";
import { setCurrentUser } from "@/store/authSlice";
import { toast } from "sonner";
import { LogIn } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({ meta: [{ title: "Sign in — IMRC" }] }),
});

function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const accounts = useAppSelector((s) => s.auth.accounts);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const acc = accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase() && a.password === password);
    if (!acc) { toast.error("Invalid email or password"); return; }
    dispatch(setCurrentUser(acc.id));
    toast.success(`Welcome back, ${acc.name}`);
    navigate({ to: "/" });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><LogIn className="h-5 w-5 text-primary" /> Sign in</CardTitle>
            <CardDescription>Use your IMRC field account.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
              <Button type="submit" className="w-full">Sign in</Button>
              <div className="flex justify-between text-sm text-muted-foreground">
                <Link to="/signup" className="hover:text-foreground">Have an invitation? Create account</Link>
                <Link to="/admin" className="hover:text-foreground">Admin</Link>
              </div>
              <p className="rounded-md border bg-muted/40 p-2 text-xs text-muted-foreground">
                Dev seeds — admin: <code>admin@imrc.example</code> / <code>admin123</code>; user: <code>andre.wijaya@imrc.example</code> / <code>user1234</code>
              </p>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}