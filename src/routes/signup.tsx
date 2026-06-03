import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAppDispatch, useAppSelector } from "@/store";
import { addAccount, markInvitationUsed, setCurrentUser } from "@/store/authSlice";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({ meta: [{ title: "Create account — IMRC" }] }),
});

function SignupPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const invitations = useAppSelector((s) => s.auth.invitations);
  const accounts = useAppSelector((s) => s.auth.accounts);

  const [pin, setPin] = useState("");
  const [verified, setVerified] = useState<null | { id: string; email: string }>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const verifyPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(pin)) { toast.error("PIN must be 6 digits"); return; }
    const inv = invitations.find((i) => i.pin === pin && !i.used);
    if (!inv) { toast.error("Invalid or already used PIN"); return; }
    setVerified({ id: inv.id, email: inv.email });
    setEmail(inv.email);
    toast.success("PIN verified — complete your account");
  };

  const createAccount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!verified) return;
    if (accounts.some((a) => a.email.toLowerCase() === email.trim().toLowerCase())) {
      toast.error("An account with this email already exists"); return;
    }
    if (password.length < 6) { toast.error("Password must be at least 6 characters"); return; }
    const action = addAccount({ name: name.trim(), email: email.trim(), password, role: "user" });
    dispatch(action);
    dispatch(markInvitationUsed(verified.id));
    dispatch(setCurrentUser(action.payload.id));
    toast.success("Account created");
    navigate({ to: "/" });
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl"><UserPlus className="h-5 w-5 text-primary" /> Create account</CardTitle>
            <CardDescription>
              {verified ? "Set your details below." : "Enter the 6-digit PIN from your invitation."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!verified ? (
              <form onSubmit={verifyPin} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="pin">Invitation PIN</Label>
                  <Input id="pin" inputMode="numeric" maxLength={6} value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                    placeholder="••••••" className="text-center text-2xl tracking-[0.5em]" />
                </div>
                <Button type="submit" className="w-full">Verify PIN</Button>
                <div className="text-center text-sm text-muted-foreground">
                  <Link to="/login" className="hover:text-foreground">Already have an account? Sign in</Link>
                </div>
              </form>
            ) : (
              <form onSubmit={createAccount} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">Full name</Label>
                  <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Password</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                <Button type="submit" className="w-full">Create account</Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}