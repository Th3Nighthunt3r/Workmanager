import { useState } from "react";
import { trpc } from "@/lib/trpc";
import TaskBoard from "@/components/TaskBoard";
import { CheckSquare } from "lucide-react";

export default function Tasks() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const { data: teams = [] } = trpc.team.list.useQuery();

  if (!selectedTeamId && teams.length > 0) {
    setSelectedTeamId(teams[0].id);
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Tasks</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage and track work across your teams</p>
      </div>

      {teams.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
          <CheckSquare className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">No teams yet</p>
          <p className="text-xs text-muted-foreground mt-1">Create a team to start managing tasks</p>
        </div>
      ) : (
        <>
          {/* Team tabs */}
          <div className="flex gap-2 mb-6">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  selectedTeamId === team.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {team.name}
              </button>
            ))}
          </div>

          {selectedTeamId && <TaskBoard teamId={selectedTeamId} />}
        </>
      )}
    </div>
  );
}
