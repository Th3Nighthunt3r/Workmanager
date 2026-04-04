import { useState } from "react";
import { toast } from "sonner";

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
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="border-b-4 border-foreground px-12 py-8">
        <h1 className="text-5xl font-black tracking-tighter">WORKMANAGER</h1>
        <p className="text-sm font-bold mt-2 tracking-widest text-muted-foreground">UNIFIED WORK MANAGEMENT</p>
      </header>

      <main className="flex-1 flex items-center justify-center px-12 py-16">
        <div className="w-full max-w-6xl grid grid-cols-2 gap-16 items-center">
          {/* Left — pitch */}
          <div className="space-y-8">
            <h2 className="text-7xl font-black tracking-tighter leading-none">
              TASK TRACKING<br />TEAM CHAT<br />FLEXIBLE PLANNING
            </h2>
            <p className="text-lg font-bold text-muted-foreground max-w-md">
              A brutalist work management platform combining task boards, team channels, and planner pages.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {["Kanban board", "Team channels", "Planner pages", "AI task generation", "Global search", "Role management"].map((feat) => (
                <div key={feat} className="flex items-center gap-3">
                  <span className="w-3 h-3 border-2 border-foreground bg-foreground flex-shrink-0" />
                  <p className="font-bold text-sm">{feat}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right — auth form */}
          <div className="border-4 border-foreground">
            <div className="flex border-b-4 border-foreground">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-4 font-black text-sm tracking-wide transition-colors ${
                    mode === m ? "bg-foreground text-background" : "hover:bg-muted"
                  }`}
                >
                  {m === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              {mode === "register" && (
                <div>
                  <label className="text-xs font-black tracking-wider text-muted-foreground block mb-1">FULL NAME</label>
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="input-brutalist" autoFocus />
                </div>
              )}
              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground block mb-1">EMAIL</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input-brutalist" autoFocus={mode === "login"} />
              </div>
              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground block mb-1">PASSWORD</label>
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input-brutalist" />
              </div>
              <button type="submit" disabled={loading} className="w-full btn-brutalist py-4 text-base">
                {loading ? "LOADING..." : mode === "login" ? "SIGN IN →" : "CREATE ACCOUNT →"}
              </button>
              <p className="text-xs text-muted-foreground text-center font-bold">
                {mode === "login" ? "No account? " : "Have an account? "}
                <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")} className="underline hover:no-underline">
                  {mode === "login" ? "Create one" : "Sign in"}
                </button>
              </p>
            </form>
          </div>
        </div>
      </main>

      <footer className="border-t-4 border-foreground px-12 py-8 text-xs font-bold text-muted-foreground tracking-widest">
        <p>© 2026 WORKMANAGER. BUILT WITH UNCOMPROMISING CLARITY.</p>
      </footer>
    </div>
  );
}
