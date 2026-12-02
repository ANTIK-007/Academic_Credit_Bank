import { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Landmark, Menu, X, FilePlus2, ShieldCheck, ArrowLeftRight, BarChart3, Building2, GraduationCap,
  Search, Wallet, ChevronDown, ArrowRight, CheckCircle2, ListChecks, FileSearch, CopyX,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [["Features", "#features"], ["How it works", "#how"], ["Who it's for", "#roles"], ["FAQ", "#faq"]];

function Navbar() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-primary text-emerald-300"><Landmark className="size-5" /></span>
          <span className="font-display text-lg font-extrabold">Credit Bank</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {LINKS.map(([l, h]) => <a key={h} href={h} className="rounded-md px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">{l}</a>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? <Button asChild><Link to={`/${user.role}`}>Go to dashboard<ArrowRight /></Link></Button> : (
            <><Button asChild variant="ghost"><Link to="/login">Log in</Link></Button><Button asChild><Link to="/login?tab=register">Get started</Link></Button></>
          )}
        </div>
        <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</Button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t bg-background md:hidden">
            <div className="flex flex-col gap-1 p-4">
              {LINKS.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="rounded-md px-3 py-2.5 text-sm font-semibold hover:bg-secondary">{l}</a>)}
              <div className="mt-2 flex gap-2">
                {user ? <Button asChild className="flex-1"><Link to={`/${user.role}`}>Dashboard</Link></Button> : <><Button asChild variant="outline" className="flex-1"><Link to="/login">Log in</Link></Button><Button asChild className="flex-1"><Link to="/login?tab=register">Get started</Link></Button></>}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

const FEATURES = [
  { icon: FilePlus2, title: "Claim credits with proof", text: "Enter course details and attach a PDF, PNG or JPG. Each claim gets a unique Claim ID the moment it is stored." },
  { icon: ListChecks, title: "Automatic validation", text: "Every claim is checked for missing fields, a valid supporting document and duplicates before an admin ever sees it." },
  { icon: Search, title: "Live claim tracking", text: "Look up any Claim ID to see its status, a step-by-step timeline and your current credit balance." },
  { icon: ShieldCheck, title: "Admin verification", text: "Registrars review pending claims, approve or reject with remarks, and verified credits reach the balance immediately." },
  { icon: ArrowLeftRight, title: "Transfer and redeem", text: "Move credits to another institution or redeem them for a course or exemption. Requests above your balance are blocked." },
  { icon: BarChart3, title: "Reports on demand", text: "Filter by status, student, institution and dates, then export the credit or transfer report as CSV or print it." },
];

const STEPS = [
  { icon: FilePlus2, title: "Submit a claim", text: "A student enters the course, credits and a supporting document." },
  { icon: CheckCircle2, title: "Validation runs", text: "Fields, document and duplicate checks pass or return a clear error." },
  { icon: ShieldCheck, title: "Admin verifies", text: "The claim joins the review queue and is approved or rejected with remarks." },
  { icon: Wallet, title: "Credits are banked", text: "Verified credits join the balance, ready to transfer or redeem." },
];

const ROLES = [
  { icon: GraduationCap, name: "Students", points: ["Register and log in", "Claim credits and track every Claim ID", "Transfer or redeem available credits"] },
  { icon: Building2, name: "Institutions", points: ["Submit earned credit records by student email or ID", "Records are verified on arrival", "Review everything you have issued"] },
  { icon: ShieldCheck, name: "Admins", points: ["Work through the verification queue", "Approve or reject with remarks", "Generate and export credit reports"] },
];

const FAQ = [
  ["What is the Academic Credit Bank?", "It is a single place where a student's earned academic credits are recorded, verified and kept as a balance. The balance can later be transferred to another institution or redeemed."],
  ["What documents can I upload with a claim?", "A PDF, PNG or JPG up to 2 MB, such as a marksheet, certificate or transcript. The system rejects other file types, empty files and oversized files."],
  ["Why was my claim rejected before submission?", "One of the three validation checks failed: a required field was missing, the document was not acceptable, or the same course is already recorded for you. The message tells you which."],
  ["How is my credit balance calculated?", "Balance equals verified credits minus credits already transferred or redeemed. Pending claims are shown separately until an admin verifies them."],
  ["Do institution records need admin approval?", "No. Records submitted by a registered institution are marked verified on arrival and added to the student's balance."],
];

function Faq() {
  const [i, setI] = useState(0);
  return (
    <div className="divide-y rounded-xl border bg-card">
      {FAQ.map(([q, a], n) => (
        <div key={q}>
          <button onClick={() => setI(i === n ? -1 : n)} aria-expanded={i === n} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold">
            {q}<ChevronDown className={cn("size-5 shrink-0 text-muted-foreground transition-transform", i === n && "rotate-180")} />
          </button>
          <AnimatePresence initial={false}>
            {i === n && <motion.p initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden px-5 text-sm leading-relaxed text-muted-foreground"><span className="block pb-4">{a}</span></motion.p>}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}

const Section = ({ id, title, subtitle, children }) => (
  <section id={id} className="scroll-mt-20 px-5 py-16 sm:py-20">
    <div className="mx-auto max-w-6xl">
      <h2 className="max-w-2xl text-3xl font-extrabold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mt-3 max-w-xl text-muted-foreground">{subtitle}</p>}
      <div className="mt-10">{children}</div>
    </div>
  </section>
);

function CampusIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[32rem] lg:ml-auto lg:mr-0">
      <svg viewBox="0 0 520 420" role="img" aria-labelledby="campus-illustration-title" className="block h-auto w-full">
        <defs>
          <linearGradient id="campus-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e9f8f2" />
            <stop offset="100%" stopColor="#f3f5ff" />
          </linearGradient>
          <linearGradient id="campus-building" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#e4ebf6" />
          </linearGradient>
        </defs>

        <circle cx="260" cy="210" r="190" fill="url(#campus-sky)" />
        <circle cx="87" cy="185" r="24" fill="#d0f0e2" />
        <circle cx="430" cy="180" r="31" fill="#e1e8fb" />
        <path d="M56 344h408" stroke="#bcc9dc" strokeWidth="3" strokeLinecap="round" />
        <path d="M78 342c14-35 22-45 38-45s25 10 38 45M370 342c14-35 22-45 38-45s25 10 38 45" fill="#b9e2d0" />
        <path d="M100 300v-24m33 24v-24m271 24v-24m33 24v-24" stroke="#628f79" strokeWidth="4" strokeLinecap="round" />

        <g>
          <path d="m166 150 94-55 94 55H166Z" fill="#1d2b63" />
          <path d="M185 151h150v12H185z" fill="#6b7897" />
          <path d="M196 163h128v125H196z" fill="url(#campus-building)" stroke="#c4cfdf" strokeWidth="2" />
          <path d="M178 288h164v13H178z" fill="#bdc9db" />
          <path d="M167 301h186v11H167z" fill="#8998b4" />
          <path d="M214 177h15v93h-15zm31 0h15v93h-15zm31 0h15v93h-15zm31 0h15v93h-15z" fill="#ffffff" stroke="#d3dce9" strokeWidth="2" />
          <path d="M250 252h21v36h-21z" fill="#273a76" />
          <path d="M168 151h184" stroke="#9eabc2" strokeWidth="3" />
          <path d="M246 126h28v17h-28z" fill="#ffffff" />
          <text x="260" y="138" fill="#1d2b63" fontSize="7" fontWeight="700" textAnchor="middle" letterSpacing="1">INSTITUTION</text>
        </g>

        <g>
          <path d="M101 76h126a15 15 0 0 1 15 15v31a15 15 0 0 1-15 15h-49l-17 14v-14h-60a15 15 0 0 1-15-15V91a15 15 0 0 1 15-15Z" fill="#ffffff" stroke="#d7e0ed" strokeWidth="2" />
          <text x="122" y="105" fill="#1d2b63" fontSize="13" fontWeight="700">Course credits?</text>
          <text x="122" y="124" fill="#62708a" fontSize="10">Tell me how it works!</text>
          <path d="M296 57h113a15 15 0 0 1 15 15v31a15 15 0 0 1-15 15h-43l-17 14v-14h-53a15 15 0 0 1-15-15V72a15 15 0 0 1 15-15Z" fill="#1d2b63" />
          <text x="313" y="86" fill="#ffffff" fontSize="12" fontWeight="700">Ready to transfer!</text>
          <text x="313" y="104" fill="#c6d4ef" fontSize="10">Your credits go with you.</text>
        </g>

        <g>
          <path d="M166 345c3-39 9-68 20-81 7-8 17-11 30-11s24 4 31 12c12 15 17 42 20 80H166Z" fill="#72cfad" />
          <path d="M187 260c9 12 20 17 32 17 13 0 22-5 30-17l10 14c-11 17-24 25-40 25-17 0-30-8-41-25l9-14Z" fill="#ffffff" />
          <path d="M179 343h34l-2 48h-31zm39 0h35l9 48h-32z" fill="#25366c" />
          <path d="M239 284c16 4 31 2 43-9l12 9c-10 18-31 28-55 23" fill="#efb38c" />
          <path d="M192 218c0-19 11-31 28-31s28 12 28 31v10c0 18-12 30-28 30s-28-12-28-30v-10Z" fill="#e9ad83" />
          <path d="M190 219c-2-26 9-41 31-41 18 0 30 12 29 34-7-3-13-8-17-16-9 10-23 15-43 15Z" fill="#26345c" />
          <path d="M198 219c6-1 12-4 17-8 4 7 11 12 21 14v-7c-9-5-14-12-16-22-6 11-14 17-22 20Z" fill="#344978" />
          <circle cx="209" cy="224" r="2" fill="#26345c" />
          <circle cx="231" cy="224" r="2" fill="#26345c" />
          <path d="M214 237c5 4 10 4 15 0" fill="none" stroke="#a7524d" strokeWidth="2" strokeLinecap="round" />
        </g>

        <g>
          <path d="M273 345c3-39 9-68 20-81 7-8 17-11 30-11s24 4 31 12c12 15 17 42 20 80H273Z" fill="#f3b35f" />
          <path d="M291 260c9 12 20 17 32 17 13 0 22-5 30-17l10 14c-11 17-24 25-40 25-17 0-30-8-41-25l9-14Z" fill="#fff7eb" />
          <path d="M286 343h34l-2 48h-31zm39 0h35l9 48h-32z" fill="#344978" />
          <path d="M289 284c-16 4-31 2-43-9l-12 9c10 18 31 28 55 23" fill="#c9825e" />
          <path d="M296 218c0-19 11-31 28-31s28 12 28 31v10c0 18-12 30-28 30s-28-12-28-30v-10Z" fill="#c9825e" />
          <path d="M294 215c-1-25 11-38 31-38 21 0 31 13 29 36-8-5-13-12-16-20-10 10-25 16-44 17Z" fill="#253047" />
          <path d="M300 218c7-2 13-5 18-10 5 7 12 12 22 14v-7c-9-5-14-12-16-22-6 11-14 18-24 21Z" fill="#34405a" />
          <circle cx="311" cy="224" r="2" fill="#253047" />
          <circle cx="333" cy="224" r="2" fill="#253047" />
          <path d="M316 237c5 4 10 4 15 0" fill="none" stroke="#7d3f3b" strokeWidth="2" strokeLinecap="round" />
        </g>

        <g transform="translate(382 275)">
          <rect width="47" height="58" rx="7" fill="#ffffff" stroke="#cbd5e3" strokeWidth="2" />
          <path d="M11 16h25M11 24h25M11 32h17" stroke="#9eabc2" strokeWidth="3" strokeLinecap="round" />
          <circle cx="33" cy="43" r="7" fill="#d9f5e9" />
          <path d="m30 43 2 2 4-5" fill="none" stroke="#16846b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <path d="M149 369h222" stroke="#aebbd0" strokeWidth="2" strokeLinecap="round" />
        <path d="M174 376h173" stroke="#d2dae6" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function Landing() {
  const { user } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero */}
      <section className="grid-paper relative overflow-hidden px-5 pb-20 pt-14 sm:pt-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <motion.h1 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-4xl font-extrabold leading-[1.05] sm:text-6xl">
              Every credit you earn, kept safe and portable.
            </motion.h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              The Academic Credit Bank records, verifies and stores course credits for students, institutions and registrars, so credits can move between institutions without paperwork.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {user ? <Button asChild size="lg"><Link to={`/${user.role}`}>Go to dashboard<ArrowRight /></Link></Button> : (
                <><Button asChild size="lg"><Link to="/login?tab=register">Create a free account<ArrowRight /></Link></Button>
                  <Button asChild size="lg" variant="outline"><Link to="/login">Log in</Link></Button></>
              )}
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-muted-foreground">
              {["Document-backed claims", "Duplicate protection", "Admin-verified balance"].map((t) => <li key={t} className="flex items-center gap-1.5"><CheckCircle2 className="size-4 text-success" />{t}</li>)}
            </ul>
          </div>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="relative mx-auto w-full max-w-[32rem]">
            <CampusIllustration />
          </motion.div>
        </div>
      </section>

      <Section id="features" title="Everything a credit lifecycle needs" subtitle="From the first claim to the final transfer, each step is recorded in one system.">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-40px" }} transition={{ delay: (i % 3) * 0.08 }}
              className="rounded-xl border bg-card p-6 transition-shadow hover:shadow-lg">
              <span className="grid size-11 place-items-center rounded-lg bg-accent text-accent-foreground"><f.icon className="size-5" /></span>
              <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
            </motion.div>
          ))}
        </div>
      </Section>

      <div className="bg-primary text-primary-foreground">
        <Section id="how" title="From claim to banked credit in four steps" subtitle={<span className="text-white/70">Each claim follows the same path, so students always know where it stands.</span>}>
          <ol className="grid gap-4 md:grid-cols-4">
            {STEPS.map((s, i) => (
              <motion.li key={s.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="relative rounded-xl border border-white/15 bg-white/5 p-5">
                <span className="grid size-10 place-items-center rounded-full bg-emerald-300 font-display font-extrabold text-primary">{i + 1}</span>
                <s.icon className="absolute right-5 top-5 size-5 text-white/40" />
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-white/70">{s.text}</p>
              </motion.li>
            ))}
          </ol>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[[ListChecks, "Mandatory fields are complete"], [FileSearch, "Supporting document is acceptable"], [CopyX, "No duplicate claim exists"]].map(([I, t]) => (
              <div key={t} className="flex items-center gap-3 rounded-lg bg-white/10 px-4 py-3 text-sm font-semibold"><I className="size-5 text-emerald-300" />{t}</div>
            ))}
          </div>
        </Section>
      </div>

      <Section id="roles" title="Built for the three people who handle credits" subtitle="Each role signs in to its own workspace with only the tools it needs.">
        <div className="grid gap-4 md:grid-cols-3">
          {ROLES.map((r) => (
            <div key={r.name} className="rounded-xl border bg-card p-6">
              <div className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-lg bg-primary text-emerald-300"><r.icon className="size-5" /></span><h3 className="text-xl font-bold">{r.name}</h3></div>
              <ul className="mt-5 space-y-2.5 text-sm">
                {r.points.map((p) => <li key={p} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />{p}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <Section id="faq" title="Questions, answered"><div className="max-w-3xl"><Faq /></div></Section>

      <section className="px-5 pb-20">
        <div className="passbook mx-auto max-w-6xl rounded-2xl px-6 py-14 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-xl text-3xl font-extrabold sm:text-4xl">Start banking your credits today</h2>
          <p className="mx-auto mt-3 max-w-md text-white/70">Create an account in under a minute, or use the demo logins on the sign-in page.</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="bg-emerald-300 text-primary hover:bg-emerald-200"><Link to={user ? `/${user.role}` : "/login?tab=register"}>{user ? "Go to dashboard" : "Get started"}</Link></Button>
            {!user && <Button asChild size="lg" variant="ghost" className="text-white hover:bg-white/10 hover:text-white"><Link to="/login">I already have an account</Link></Button>}
          </div>
        </div>
      </section>

      <footer className="border-t bg-card px-5 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Landmark className="size-4 text-primary" /><span className="font-semibold text-foreground">Academic Credit Bank System</span></div>
          <nav className="flex gap-5" aria-label="Footer">{LINKS.map(([l, h]) => <a key={h} href={h} className="hover:text-foreground">{l}</a>)}</nav>
          <p>Prototype by Antik Mondal · Roll No. 13000124139</p>
        </div>
      </footer>
    </div>
  );
}
