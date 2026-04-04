import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Puzzle } from "lucide-react";

export default function Addons() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const { data: teams = [] } = trpc.team.list.useQuery();
  const { data: addons = [] } = trpc.addon.list.useQuery(
    { teamId: selectedTeamId! },
    { enabled: !!selectedTeamId }
  );
  const toggleAddonMutation = trpc.addon.toggle.useMutation();

  if (!selectedTeamId && teams.length > 0) setSelectedTeamId(teams[0].id);

  const handleToggleAddon = async (addonId: number, isEnabled: boolean) => {
    try {
      await toggleAddonMutation.mutateAsync({ addonId, isEnabled: !isEnabled });
    } catch {
      console.error("Failed to toggle addon");
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Add-ons</h1>
        <p className="text-sm text-muted-foreground mt-1">Extensions and integrations for your workspace</p>
      </div>

      {teams.length === 0 ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
          <Puzzle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">No teams yet</p>
          <p className="text-xs text-muted-foreground mt-1">Create a team to manage add-ons</p>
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

          {/* Addons grid */}
          {addons.length === 0 ? (
            <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
              <Puzzle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm font-medium">No add-ons available</p>
              <p className="text-xs text-muted-foreground mt-1">Check back later for new extensions</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {addons.map((addon) => (
                <div key={addon.id} className="bg-card border border-border rounded-lg p-5 shadow-sm flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Puzzle className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{addon.name}</h3>
                      {addon.description && (
                        <p className="text-xs text-muted-foreground mt-0.5">{addon.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">v{addon.version}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleAddon(addon.id, addon.isEnabled)}
                    className={`flex-shrink-0 px-3 py-1.5 rounded-md text-xs font-medium transition-colors border ${
                      addon.isEnabled
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800/40"
                        : "bg-muted text-muted-foreground border-border hover:bg-accent hover:text-foreground"
                    }`}
                  >
                    {addon.isEnabled ? "Enabled" : "Disabled"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
