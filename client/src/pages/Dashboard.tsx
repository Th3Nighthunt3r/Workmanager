import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { CheckSquare, Clock, AlertTriangle, AlertCircle, ArrowRight } from "lucide-react";

const PRIORITY_BADGE: Record<string, string> = {
  low:    "badge-muted",
  medium: "badge-primary",
  high:   "badge-warning",
  urgent: "badge-danger",
};

const STATUS_BADGE: Record<string, string> = {
  todo:        "badge-muted",
  in_progress: "badge-primary",
  done:        "badge-success",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: tasks = [] } = trpc.task.assigned.useQuery();
  const { data: teams = [] } = trpc.team.list.useQuery();

  const firstTeamId = teams[0]?.id;
  const { data: activity = [] } = trpc.activity.list.useQuery(
    { teamId: firstTeamId!, limit: 10 },
    { enabled: !!firstTeamId }
  );

  const todoTasks       = tasks.filter((t) => t.status === "todo");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const urgentTasks     = tasks.filter((t) => t.priority === "urgent" || t.priority === "high");
  const overdueTasks    = tasks.filter((t) => {
    if (!t.dueDate || t.status === "done") return false;
    return new Date(t.dueDate) < new Date();
  });

  const stats = [
    { label: "Assigned",    value: tasks.length,          sub: "total tasks",    icon: CheckSquare, color: "text-primary",     bg: "bg-primary/8" },
    { label: "In progress", value: inProgressTasks.length, sub: "active now",    icon: Clock,        color: "text-amber-500",   bg: "bg-amber-500/8" },
    { label: "High priority", value: urgentTasks.length,  sub: "need attention", icon: AlertTriangle,color: "text-orange-500",  bg: "bg-orange-500/8" },
    { label: "Overdue",     value: overdueTasks.length,   sub: "past due date",  icon: AlertCircle,  color: "text-destructive", bg: "bg-destructive/8" },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Welcome back, {user?.name || user?.email}
        </p>
      </div>

      {/* ── Stat Cards ─────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-lg p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <div className={`w-8 h-8 rounded-md ${bg} flex items-center justify-center`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
            </div>
            <p className={`text-3xl font-bold tracking-tight ${value > 0 && label === "Overdue" ? "text-destructive" : ""}`}>
              {value}
            </p>
            <p className="text-xs text-muted-foreground mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ── My Tasks ─────────────────────────────────── */}
        <div className="bg-card border border-border rounded-lg shadow-sm">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold">My Tasks</h2>
            <button
              onClick={() => setLocation("/tasks")}
              className="flex items-center gap-1 text-xs text-primary hover:underline font-medium"
            >
              View all <ArrowRight size={12} />
            </button>
          </div>

          <div className="divide-y divide-border">
            {tasks.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-muted-foreground">No tasks assigned to you</p>
                <button
                  onClick={() => setLocation("/tasks")}
                  className="mt-3 text-xs text-primary hover:underline font-medium"
                >
                  Go to task board →
                </button>
              </div>
            ) : (
              [...inProgressTasks, ...todoTasks].slice(0, 6).map((task) => (
                <div
                  key={task.id}
                  onClick={() => setLocation("/tasks")}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{task.title}</p>
                    {task.dueDate && (
                      <p className={`text-xs mt-0.5 ${
                        new Date(task.dueDate) < new Date() ? "text-destructive" : "text-muted-foreground"
                      }`}>
                        Due {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`badge ${PRIORITY_BADGE[task.priority]}`}>
                      {task.priority}
                    </span>
                    <span className={`badge ${STATUS_BADGE[task.status]}`}>
                      {task.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              ))
            )}
            {tasks.length > 6 && (
              <div className="px-5 py-3 text-center">
                <button
                  onClick={() => setLocation("/tasks")}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  +{tasks.length - 6} more tasks
                </button>
              </div>
            )}
          </div>
        </div>

        {/* ── Recent Activity ───────────────────────────── */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-lg shadow-sm">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="text-sm font-semibold">Recent Activity</h2>
            </div>
            <div className="divide-y divide-border">
              {activity.length === 0 ? (
                <div className="px-5 py-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    {teams.length === 0 ? "Create a team to see activity" : "No recent activity yet"}
                  </p>
                </div>
              ) : (
                activity.map((item: any) => (
                  <div key={item.id} className="flex items-start gap-3 px-5 py-3.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm">{item.action}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Teams */}
          {teams.length > 0 && (
            <div className="bg-card border border-border rounded-lg shadow-sm">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <h2 className="text-sm font-semibold">Teams</h2>
              </div>
              <div className="divide-y divide-border">
                {teams.map((team) => (
                  <div key={team.id} className="flex items-center justify-between px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold">
                        {team.name.charAt(0).toUpperCase()}
                      </div>
                      <p className="text-sm font-medium">{team.name}</p>
                    </div>
                    <button
                      onClick={() => setLocation("/team")}
                      className="text-xs text-primary hover:underline font-medium"
                    >
                      Manage →
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
