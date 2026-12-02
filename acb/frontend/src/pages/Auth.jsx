import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { GraduationCap, Building2, ShieldCheck, Landmark, BadgeCheck, Loader2, Sparkles } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Field } from "@/components/common";
import { cn } from "@/lib/utils";

const ROLES = [
  { id: "student", label: "Student", icon: GraduationCap },
  { id: "institution", label: "Institution", icon: Building2 },
  { id: "admin", label: "Admin", icon: ShieldCheck },
];
const DEMO = {
  student: ["student@acb.edu", "Student@123"],
  institution: ["institution@acb.edu", "Inst@123"],
  admin: ["admin@acb.edu", "Admin@123"],
};
export const home = (r) => `/${r}`;

function RolePicker({ value, onChange, roles }) {
  return (
    <div className="grid grid-cols-3 gap-2" role="radiogroup">
      {ROLES.filter((r) => roles.includes(r.id)).map((r) => (
        <button type="button" key={r.id} role="radio" aria-checked={value === r.id} onClick={() => onChange(r.id)}
          className={cn("flex flex-col items-center gap-1.5 rounded-md border p-3 text-xs font-bold transition-all", value === r.id ? "border-primary bg-primary text-primary-foreground shadow-md" : "bg-card hover:border-primary/40")}>
          <r.icon className="size-5" />{r.label}
        </button>
      ))}
    </div>
  );
}

export default function Auth() {
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState("student");
  const [lf, setLf] = useState({ email: "", password: "" });
  const [rf, setRf] = useState({ name: "", email: "", password: "", institution_name: "" });
  const [errs, setErrs] = useState({});

  const onLogin = async (e) => {
    e.preventDefault();
    const er = {};
    if (!/^\S+@\S+\.\S+$/.test(lf.email)) er.email = "Enter a valid email address";
    if (!lf.password) er.password = "Enter your password";
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { const u = await login({ ...lf, role }); toast.success(`Welcome back, ${u.name.split(" ")[0]}`); nav(home(u.role)); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const onRegister = async (e) => {
    e.preventDefault();
    const er = {};
    if (rf.name.trim().length < 2) er.name = "Enter your full name";
    if (!/^\S+@\S+\.\S+$/.test(rf.email)) er.email = "Enter a valid email address";
    if (rf.password.length < 6) er.password = "Use at least 6 characters";
    if (role === "institution" && !rf.institution_name.trim()) er.institution_name = "Enter your institution name";
    setErrs(er); if (Object.keys(er).length) return;
    setBusy(true);
    try { const u = await register({ ...rf, role: role === "admin" ? "student" : role }); toast.success("Account created"); nav(home(u.role)); }
    catch (err) { toast.error(err.message); } finally { setBusy(false); }
  };
  const fill = () => setLf({ email: DEMO[role][0], password: DEMO[role][1] });

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Left: brand panel with the passbook as the one memorable element */}
      <div className="passbook relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <Link to="/" className="flex w-fit items-center gap-3" aria-label="Back to home">
          <div className="grid size-11 place-items-center rounded-xl bg-emerald-300 text-primary"><Landmark /></div>
          <span className="font-display text-xl font-extrabold">Academic Credit Bank</span>
        </Link>
        <div>
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-md text-5xl font-extrabold leading-[1.05]">
            Every credit you earn, kept safe and portable.
          </motion.h1>
          <p className="mt-4 max-w-sm text-white/70">Claim course credits, get them verified, and move them between institutions from one account.</p>
          <motion.div initial={{ opacity: 0, rotate: -6, y: 30 }} animate={{ opacity: 1, rotate: -3, y: 0 }} transition={{ delay: 0.3, type: "spring", stiffness: 90 }}
            className="animate-float relative mt-10 w-[360px] overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-6 shadow-2xl backdrop-blur">
            <div className="holo animate-shimmer absolute inset-0" />
            <div className="relative flex items-center justify-between text-xs font-semibold text-white/70"><span>CREDIT PASSBOOK</span><Sparkles className="size-4 text-amber-300" /></div>
            <p className="relative mt-6 font-display text-5xl font-extrabold">42.0 <span className="text-lg font-semibold text-white/60">credits</span></p>
            <div className="relative mt-6 flex items-end justify-between text-sm">
              <div><p className="text-white/60">Claim</p><p className="font-bold tracking-wider">ACB-2026-00124</p></div>
              <span className="flex items-center gap-1 rounded-full bg-emerald-300 px-2.5 py-1 text-xs font-bold text-primary"><BadgeCheck className="size-3.5" />Verified</span>
            </div>
          </motion.div>
        </div>
        <p className="text-sm text-white/50">Students · Institutions · Registrar admins</p>
      </div>

      {/* Right: auth form */}
      <div className="grid-paper flex items-center justify-center p-6">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md rounded-xl border bg-card p-7 shadow-xl">
          <Link to="/" className="mb-3 inline-block text-sm font-semibold text-muted-foreground hover:text-foreground">← Back to home</Link>
          <h2 className="text-2xl font-extrabold">Sign in to your account</h2>
          <p className="mb-5 mt-1 text-sm text-muted-foreground">Choose how you use the Credit Bank.</p>
          <Tabs defaultValue={params.get("tab") === "register" ? "register" : "login"} onValueChange={() => setErrs({})}>
            <TabsList className="w-full"><TabsTrigger value="login">Log in</TabsTrigger><TabsTrigger value="register">Register</TabsTrigger></TabsList>

            <TabsContent value="login">
              <form onSubmit={onLogin} className="space-y-4" noValidate>
                <RolePicker value={role} onChange={setRole} roles={["student", "institution", "admin"]} />
                <Field label="Email" error={errs.email}><Input type="email" autoComplete="email" value={lf.email} onChange={(e) => setLf({ ...lf, email: e.target.value })} placeholder="you@college.edu" /></Field>
                <Field label="Password" error={errs.password}><Input type="password" autoComplete="current-password" value={lf.password} onChange={(e) => setLf({ ...lf, password: e.target.value })} /></Field>
                <Button className="w-full" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Log in</Button>
                <button type="button" onClick={fill} className="w-full text-center text-sm font-semibold text-success hover:underline">Fill demo {role} credentials</button>
              </form>
            </TabsContent>

            <TabsContent value="register">
              <form onSubmit={onRegister} className="space-y-4" noValidate>
                <RolePicker value={role === "admin" ? "student" : role} onChange={setRole} roles={["student", "institution"]} />
                <Field label={role === "institution" ? "Contact person" : "Full name"} error={errs.name}><Input value={rf.name} onChange={(e) => setRf({ ...rf, name: e.target.value })} /></Field>
                {role === "institution" && <Field label="Institution name" error={errs.institution_name}><Input value={rf.institution_name} onChange={(e) => setRf({ ...rf, institution_name: e.target.value })} /></Field>}
                <Field label="Email" error={errs.email}><Input type="email" value={rf.email} onChange={(e) => setRf({ ...rf, email: e.target.value })} /></Field>
                <Field label="Password" error={errs.password} hint="At least 6 characters"><Input type="password" autoComplete="new-password" value={rf.password} onChange={(e) => setRf({ ...rf, password: e.target.value })} /></Field>
                <Button className="w-full" size="lg" disabled={busy}>{busy && <Loader2 className="animate-spin" />}Create account</Button>
              </form>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
