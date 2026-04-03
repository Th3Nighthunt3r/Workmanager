import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="border-b-4 border-foreground px-12 py-8">
        <h1 className="text-5xl font-black tracking-tighter">WORKMANAGER</h1>
        <p className="text-sm font-bold mt-2 tracking-widest text-muted-foreground">UNIFIED WORK MANAGEMENT</p>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-12 py-24">
        <div className="max-w-4xl w-full space-y-16">
          {/* Main Headline */}
          <div className="space-y-8">
            <h2 className="text-7xl font-black tracking-tighter leading-none">
              TASK TRACKING
              <br />
              TEAM COLLABORATION
              <br />
              FLEXIBLE PLANNING
            </h2>
            <p className="text-xl font-bold leading-relaxed text-muted-foreground max-w-2xl">
              A brutalist work management platform that combines Jira-style task tracking, Slack-like team
              communication, and Notion-style flexible planning in one uncompromising interface.
            </p>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 gap-8">
            <div className="border-4 border-foreground p-8">
              <h3 className="text-2xl font-black mb-3">TASK BOARD</h3>
              <p className="text-sm font-bold text-muted-foreground">
                Drag-and-drop cards with assignments, priorities, and status tracking
              </p>
            </div>
            <div className="border-4 border-foreground p-8">
              <h3 className="text-2xl font-black mb-3">CHANNELS</h3>
              <p className="text-sm font-bold text-muted-foreground">
                Real-time team communication with threaded discussions
              </p>
            </div>
            <div className="border-4 border-foreground p-8">
              <h3 className="text-2xl font-black mb-3">PLANNER</h3>
              <p className="text-sm font-bold text-muted-foreground">
                Rich text pages with nested sections and block organization
              </p>
            </div>
            <div className="border-4 border-foreground p-8">
              <h3 className="text-2xl font-black mb-3">ADDONS</h3>
              <p className="text-sm font-bold text-muted-foreground">
                Extensible plugin system for future integrations
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="pt-8 border-t-4 border-foreground">
            <a href={getLoginUrl()}>
              <Button className="px-12 py-6 text-lg font-black tracking-wide bg-foreground text-background hover:bg-background hover:text-foreground border-4 border-foreground transition-colors">
                GET STARTED
              </Button>
            </a>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t-4 border-foreground px-12 py-8 text-xs font-bold text-muted-foreground tracking-widest">
        <p>© 2026 WORKMANAGER. BUILT WITH UNCOMPROMISING CLARITY.</p>
      </footer>
    </div>
  );
}
