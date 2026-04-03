import { useState } from "react";
import { trpc } from "@/lib/trpc";
import TaskBoard from "@/components/TaskBoard";

export default function Tasks() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const { data: teams = [] } = trpc.team.list.useQuery();

  if (!selectedTeamId && teams.length > 0) {
    setSelectedTeamId(teams[0].id);
  }

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">TASKS</h1>

      {teams.length === 0 ? (
        <div className="border-4 border-foreground p-8">
          <p className="text-lg font-bold">No teams yet. Create a team to get started.</p>
        </div>
      ) : (
        <>
          {/* Team Selector */}
          <div className="mb-8 flex gap-3">
            {teams.map((team) => (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`px-6 py-3 font-bold border-4 border-foreground transition-colors ${
                  selectedTeamId === team.id ? "bg-foreground text-background" : "hover:bg-muted"
                }`}
              >
                {team.name}
              </button>
            ))}
          </div>

          {/* Task Board */}
          {selectedTeamId && <TaskBoard teamId={selectedTeamId} />}
        </>
      )}
    </div>
  );
}
