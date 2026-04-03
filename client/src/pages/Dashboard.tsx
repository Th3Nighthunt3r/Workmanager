import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { CheckSquare, Clock, AlertCircle } from "lucide-react";

const PRIORITY_COLORS: Record<string, string> = {
  low: "text-muted-foreground",
  medium: "text-foreground",
  high: "font-black",
  urgent: "text-destructive font-black",
};

export default function Dashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: tasks = [] } = trpc.task.assigned.useQuery();
  const { data: teams = [] } = trpc.team.list.useQuery();

  // Get activity for first team
  const firstTeamId = teams[0]?.id;
  const { data: activity = [] } = trpc.activity.list.useQuery(
    { teamId: firstTeamId!, limit: 10 },
    { enabled: !!firstTeamId }
  );

  const todoTasks = tasks.filter((t) => t.status === "todo");
  const inProgressTasks = tasks.filter((t) => t.status === "in_progress");
  const urgentTasks = tasks.filter((t) => t.priority === "urgent" || t.priority === "high");

  const overdueTasks = tasks.filter((t) => {
    if (!t.dueDate || t.status === "done") return false;
    return new Date(t.dueDate) < new Date();
  });

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <div className="mb-12">
        <h1 className="text-7xl font-black tracking-tighter">DASHBOARD</h1>
        <p className="text-lg font-bold text-muted-foreground mt-2">
          Welcome back, {user?.name || user?.email}
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-6 mb-12">
        <div className="border-4 border-foreground p-6">
          <div className="flex items-center gap-3 mb-2">
            <CheckSquare size={20} />
            <p className="text-xs font-black tracking-wider text-muted-foreground">ASSIGNED</p>
          </div>
          <p className="text-5xl font-black">{tasks.length}</p>
          <p className="text-xs font-bold text-muted-foreground mt-1">total tasks</p>
        </div>

        <div className="border-4 border-foreground p-6">
          <div className="flex items-center gap-3 mb-2">
            <Clock size={20} />
            <p className="text-xs font-black tracking-wider text-muted-foreground">IN PROGRESS</p>
          </div>
          <p className="text-5xl font-black">{inProgressTasks.length}</p>
          <p className="text-xs font-bold text-muted-foreground mt-1">active now</p>
        </div>

        <div className="border-4 border-foreground p-6">
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle size={20} />
            <p className="text-xs font-black tracking-wider text-muted-foreground">HIGH PRIORITY</p>
          </div>
          <p className="text-5xl font-black">{urgentTasks.length}</p>
          <p className="text-xs font-bold text-muted-foreground mt-1">need attention</p>
        </div>

        <div
          className={`border-4 p-6 ${
            overdueTasks.length > 0 ? "border-destructive" : "border-foreground"
          }`}
        >
          <div className="flex items-center gap-3 mb-2">
            <AlertCircle size={20} className={overdueTasks.length > 0 ? "text-destructive" : ""} />
            <p className={`text-xs font-black tracking-wider ${overdueTasks.length > 0 ? "text-destructive" : "text-muted-foreground"}`}>
              OVERDUE
            </p>
          </div>
          <p className={`text-5xl font-black ${overdueTasks.length > 0 ? "text-destructive" : ""}`}>
            {overdueTasks.length}
          </p>
          <p className="text-xs font-bold text-muted-foreground mt-1">past due date</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12">
        {/* My Tasks */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-black">MY TASKS</h2>
            <button
              onClick={() => setLocation("/tasks")}
              className="text-sm font-bold hover:underline"
            >
              VIEW ALL →
            </button>
          </div>

          {tasks.length === 0 ? (
            <div className="border-4 border-foreground p-8 text-center">
              <p className="font-bold text-muted-foreground">No tasks assigned to you</p>
              <button
                onClick={() => setLocation("/tasks")}
                className="mt-4 text-sm font-black hover:underline"
              >
                GO TO TASK BOARD →
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {[...inProgressTasks, ...todoTasks].slice(0, 6).map((task) => (
                <div
                  key={task.id}
                  onClick={() => setLocation("/tasks")}
                  className="border-4 border-foreground p-4 cursor-pointer hover:bg-muted transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{task.title}</p>
                      {task.dueDate && (
                        <p className={`text-xs mt-1 font-bold ${
                          new Date(task.dueDate) < new Date() ? "text-destructive" : "text-muted-foreground"
                        }`}>
                          Due {new Date(task.dueDate).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs font-black ${PRIORITY_COLORS[task.priority]}`}>
                        {task.priority.toUpperCase()}
                      </span>
                      <span className="text-xs px-2 py-0.5 border-2 border-foreground font-bold">
                        {task.status.replace("_", " ").toUpperCase()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {tasks.length > 6 && (
                <button
                  onClick={() => setLocation("/tasks")}
                  className="w-full p-3 border-2 border-dashed border-muted-foreground font-bold text-sm text-muted-foreground hover:border-foreground hover:text-foreground transition-colors"
                >
                  +{tasks.length - 6} more tasks
                </button>
              )}
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-3xl font-black">RECENT ACTIVITY</h2>
            {teams.length > 1 && (
              <select className="text-sm font-bold border-2 border-foreground px-2 py-1 bg-background">
                {teams.map((t) => (
                  <option key={t.id}>{t.name}</option>
                ))}
              </select>
            )}
          </div>

          {activity.length === 0 ? (
            <div className="border-4 border-foreground p-8 text-center">
              <p className="font-bold text-muted-foreground">
                {teams.length === 0
                  ? "Create a team to see activity"
                  : "No recent activity yet"}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {activity.map((item: any) => (
                <div key={item.id} className="border-l-4 border-muted-foreground pl-4 py-2">
                  <p className="text-sm font-bold">{item.action}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Teams quick overview */}
          {teams.length > 0 && (
            <div className="mt-8">
              <h3 className="text-xl font-black mb-4">TEAMS</h3>
              <div className="space-y-2">
                {teams.map((team) => (
                  <div key={team.id} className="border-4 border-foreground p-4 flex items-center justify-between">
                    <p className="font-bold">{team.name}</p>
                    <button
                      onClick={() => setLocation("/team")}
                      className="text-xs font-black hover:underline"
                    >
                      MANAGE →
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
