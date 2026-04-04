import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Search as SearchIcon, FileText, CheckSquare, MessageSquare, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";

type ResultType = "task" | "page" | "message";

interface SearchResult {
  id: number;
  type: ResultType;
  title: string;
  subtitle?: string;
  teamName?: string;
  path: string;
}

const TYPE_META: Record<ResultType, { icon: React.ElementType; label: string; badge: string }> = {
  task:    { icon: CheckSquare,   label: "Task",    badge: "badge-primary" },
  page:    { icon: FileText,      label: "Page",    badge: "badge-muted" },
  message: { icon: MessageSquare, label: "Message", badge: "badge-muted" },
};

export default function Search() {
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<ResultType | "all">("all");
  const [, setLocation] = useLocation();

  const { data: teams = [] } = trpc.team.list.useQuery();
  const allTeamIds = teams.map((t) => t.id);

  const taskQueries = allTeamIds.map((teamId) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    trpc.task.list.useQuery({ teamId }, { enabled: allTeamIds.length > 0 })
  );
  const pageQueries = allTeamIds.map((teamId) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    trpc.page.list.useQuery({ teamId }, { enabled: allTeamIds.length > 0 })
  );

  const results = useMemo<SearchResult[]>(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase();
    const matches: SearchResult[] = [];

    if (filterType === "all" || filterType === "task") {
      taskQueries.forEach((qr, idx) => {
        const team = teams[idx];
        (qr.data || []).forEach((task) => {
          if (task.title.toLowerCase().includes(q) || task.description?.toLowerCase().includes(q)) {
            matches.push({
              id: task.id, type: "task", title: task.title,
              subtitle: task.description || `${task.priority} · ${task.status.replace("_", " ")}`,
              teamName: team?.name, path: "/tasks",
            });
          }
        });
      });
    }

    if (filterType === "all" || filterType === "page") {
      pageQueries.forEach((qr, idx) => {
        const team = teams[idx];
        (qr.data || []).forEach((page) => {
          if (page.title.toLowerCase().includes(q) || page.content?.toLowerCase().includes(q)) {
            matches.push({
              id: page.id, type: "page", title: page.title,
              subtitle: page.content ? page.content.substring(0, 100) + (page.content.length > 100 ? "…" : "") : undefined,
              teamName: team?.name, path: "/planner",
            });
          }
        });
      });
    }

    return matches;
  }, [query, filterType, taskQueries, pageQueries, teams]);

  const isLoading = taskQueries.some((q) => q.isLoading) || pageQueries.some((q) => q.isLoading);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Search</h1>
        <p className="text-sm text-muted-foreground mt-1">Search across tasks, pages, and more</p>
      </div>

      {/* Search input */}
      <div className="relative mb-5">
        <SearchIcon size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tasks, pages…"
          className="input-modern pl-9 text-sm"
          autoFocus
        />
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 mb-6">
        {(["all", "task", "page"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              filterType === type
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
            }`}
          >
            {type === "all" ? "All" : TYPE_META[type as ResultType].label + "s"}
          </button>
        ))}
      </div>

      {/* Results */}
      {query.length < 2 ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
          <SearchIcon className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">Start searching</p>
          <p className="text-xs text-muted-foreground mt-1">Type at least 2 characters to search</p>
        </div>
      ) : isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-lg p-4 animate-pulse">
              <div className="h-3.5 bg-muted rounded w-2/3 mb-2" />
              <div className="h-3 bg-muted rounded w-1/3" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-10 text-center shadow-sm">
          <p className="text-sm font-medium">No results found</p>
          <p className="text-xs text-muted-foreground mt-1">No matches for "{query}"</p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground mb-3">
            {results.length} result{results.length !== 1 ? "s" : ""} for "{query}"
          </p>
          {results.map((result, idx) => {
            const meta = TYPE_META[result.type];
            const Icon = meta.icon;
            return (
              <div
                key={`${result.type}-${result.id}-${idx}`}
                onClick={() => setLocation(result.path)}
                className="bg-card border border-border rounded-lg px-4 py-3.5 cursor-pointer hover:border-primary/40 hover:shadow-sm transition-all group flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center flex-shrink-0">
                  <Icon className="w-4 h-4 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`badge ${meta.badge} text-xs`}>{meta.label}</span>
                    {result.teamName && (
                      <span className="text-xs text-muted-foreground">in {result.teamName}</span>
                    )}
                  </div>
                  <p className="text-sm font-medium group-hover:text-primary transition-colors truncate">{result.title}</p>
                  {result.subtitle && (
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{result.subtitle}</p>
                  )}
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
