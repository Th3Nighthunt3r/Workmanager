import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, LayoutDashboard, MessageSquare, CalendarDays } from "lucide-react";

const FEATURES = [
  { icon: LayoutDashboard, label: "Kanban task board", desc: "Drag-and-drop tasks across status columns" },
  { icon: MessageSquare, label: "Team channels", desc: "Real-time messaging within your workspace" },
  { icon: CalendarDays, label: "Planner pages", desc: "Collaborative notes and planning documents" },
  { icon: CheckCircle2, label: "AI task generation", desc: "Generate and summarise tasks with LLM assistance" },
];

export default function Home() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error("Email and password are required"); return; }
    if (mode === "register" && !name) { toast.error("Name is required"); return; }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body = mode === "login" ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) { toast.error((data.error || "Something went wrong") + (data.cause ? " | " + data.cause : "")); return; }
      window.location.href = "/dashboard";
    } catch {
      toast.error("Network error — please try again");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      {/* ── Left Panel ─────────────────────────────────── */}
      <div
        className="hidden lg:flex flex-col justify-between w-[52%] p-12 text-white"
        style={{ background: "linear-gradient(145deg, oklch(0.12 0.03 265) 0%, oklch(0.17 0.06 280) 60%, oklch(0.14 0.04 255) 100%)" }}
      >
        {/* Logo */}
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <LayoutDashboard className="w-4 h-4 text-white/90" />
            </div>
            <span className="text-lg font-semibold tracking-tight">WorkManager</span>
          </div>
        </div>

        {/* Headline */}
        <div className="space-y-8">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight leading-snug text-white mb-4">
              One workspace for<br />your entire team.
            </h1>
            <p className="text-white/60 text-sm leading-relaxed max-w-sm">
              Tasks, channels, and planning pages — unified in a single, fast, and focused platform.
            </p>
          </div>

          {/* Feature list */}
          <div className="grid grid-cols-1 gap-4">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-3">
                <div className="mt-0.5 w-8 h-8 rounded-md bg-white/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-white/80" />
                </div>
                <div>
                  <p className="text-sm font-medium text-white/90">{label}</p>
                  <p className="text-xs text-white/50 mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <p className="text-xs text-white/30">© 2026 WorkManager</p>
      </div>

      {/* ── Right Panel — Auth ──────────────────────────── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Mobile logo */}
        <div className="flex items-center gap-2 mb-8 lg:hidden">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
            <LayoutDashboard className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-base font-semibold">WorkManager</span>
        </div>

        <div className="w-full max-w-sm">
          <div className="mb-8 text-center">
            <h2 className="text-2xl font-semibold tracking-tight">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              {mode === "login"
                ? "Sign in to continue to WorkManager"
                : "Get started for free today"}
            </p>
          </div>

          {/* Tab Toggle */}
          <div className="flex rounded-lg bg-muted p-1 mb-6">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                  mode === m
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {m === "login" ? "Sign in" : "Register"}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-sm font-medium mb-1.5">Full name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="input-modern"
                  autoFocus
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-modern"
                autoFocus={mode === "login"}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-modern"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-2.5 text-sm mt-2"
            >
              {loading
                ? "Please wait…"
                : mode === "login"
                ? "Sign in"
                : "Create account"}
            </button>
          </form>

          <p className="text-xs text-muted-foreground text-center mt-6">
            {mode === "login" ? "No account? " : "Already have an account? "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="text-primary hover:underline font-medium"
            >
              {mode === "login" ? "Create one" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
