import { useState, useMemo } from "react";
import { trpc } from "@/lib/trpc";
import { Search as SearchIcon, FileText, CheckSquare, MessageSquare } from "lucide-react";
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

export default function Search() {
  const [query, setQuery] = useState("");
  const [filterType, setFilterType] = useState<ResultType | "all">("all");
  const [, setLocation] = useLocation();

  const { data: teams = [] } = trpc.team.list.useQuery();

  // Fetch all data from all teams for search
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

    // Search tasks
    if (filterType === "all" || filterType === "task") {
      taskQueries.forEach((queryResult, idx) => {
        const team = teams[idx];
        (queryResult.data || []).forEach((task) => {
          if (
            task.title.toLowerCase().includes(q) ||
            task.description?.toLowerCase().includes(q)
          ) {
            matches.push({
              id: task.id,
              type: "task",
              title: task.title,
              subtitle: task.description || `${task.priority.toUpperCase()} · ${task.status.replace("_", " ").toUpperCase()}`,
              teamName: team?.name,
              path: "/tasks",
            });
          }
        });
      });
    }

    // Search pages
    if (filterType === "all" || filterType === "page") {
      pageQueries.forEach((queryResult, idx) => {
        const team = teams[idx];
        (queryResult.data || []).forEach((page) => {
          if (
            page.title.toLowerCase().includes(q) ||
            page.content?.toLowerCase().includes(q)
          ) {
            matches.push({
              id: page.id,
              type: "page",
              title: page.title,
              subtitle: page.content
                ? page.content.substring(0, 100) + (page.content.length > 100 ? "..." : "")
                : undefined,
              teamName: team?.name,
              path: "/planner",
            });
          }
        });
      });
    }

    return matches;
  }, [query, filterType, taskQueries, pageQueries, teams]);

  const typeIcon = (type: ResultType) => {
    if (type === "task") return <CheckSquare size={18} />;
    if (type === "page") return <FileText size={18} />;
    return <MessageSquare size={18} />;
  };

  const typeLabel = (type: ResultType) => {
    if (type === "task") return "TASK";
    if (type === "page") return "PAGE";
    return "MESSAGE";
  };

  const isLoading = taskQueries.some((q) => q.isLoading) || pageQueries.some((q) => q.isLoading);

  return (
    <div className="p-12 max-w-4xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">SEARCH</h1>

      {/* Search Input */}
      <div className="relative mb-6">
        <SearchIcon size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tasks, pages..."
          className="input-brutalist pl-12 text-lg"
          autoFocus
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-8">
        {(["all", "task", "page"] as const).map((type) => (
          <button
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-4 py-2 font-bold text-sm border-2 border-foreground transition-colors ${
              filterType === type ? "bg-foreground text-background" : "hover:bg-muted"
            }`}
          >
            {type === "all" ? "ALL" : typeLabel(type as ResultType)}
          </button>
        ))}
      </div>

      {/* Results */}
      {query.length < 2 ? (
        <div className="border-4 border-foreground p-12 text-center">
          <SearchIcon size={32} className="mx-auto mb-4 text-muted-foreground" />
          <p className="font-bold text-muted-foreground">
            Type at least 2 characters to search across tasks and pages
          </p>
        </div>
      ) : isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border-4 border-foreground p-4 animate-pulse">
              <div className="h-4 bg-muted w-2/3 mb-2" />
              <div className="h-3 bg-muted w-1/3" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="border-4 border-foreground p-12 text-center">
          <p className="font-bold text-muted-foreground">
            No results found for "{query}"
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm font-bold text-muted-foreground mb-4">
            {results.length} result{results.length !== 1 ? "s" : ""} for "{query}"
          </p>
          {results.map((result, idx) => (
            <div
              key={`${result.type}-${result.id}-${idx}`}
              onClick={() => setLocation(result.path)}
              className="border-4 border-foreground p-5 cursor-pointer hover:bg-muted transition-colors group"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-0.5">{typeIcon(result.type)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-black tracking-wider text-muted-foreground">
                      {typeLabel(result.type)}
                    </span>
                    {result.teamName && (
                      <span className="text-xs font-bold text-muted-foreground">
                        in {result.teamName}
                      </span>
                    )}
                  </div>
                  <p className="font-black text-sm group-hover:underline">{result.title}</p>
                  {result.subtitle && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{result.subtitle}</p>
                  )}
                </div>
                <span className="text-xs font-black text-muted-foreground flex-shrink-0">
                  GO →
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
