import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function Addons() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const { data: teams = [] } = trpc.team.list.useQuery();
  const { data: addons = [] } = trpc.addon.list.useQuery(
    { teamId: selectedTeamId! },
    { enabled: !!selectedTeamId }
  );
  const toggleAddonMutation = trpc.addon.toggle.useMutation();

  if (!selectedTeamId && teams.length > 0) {
    setSelectedTeamId(teams[0].id);
  }

  const handleToggleAddon = async (addonId: number, isEnabled: boolean) => {
    try {
      await toggleAddonMutation.mutateAsync({
        addonId,
        isEnabled: !isEnabled,
      });
    } catch (error) {
      console.error("Failed to toggle addon");
    }
  };

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">ADDONS</h1>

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

          {/* Addons Grid */}
          <div className="grid grid-cols-2 gap-8">
            {addons.map((addon) => (
              <div key={addon.id} className="border-4 border-foreground p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-black mb-2">{addon.name}</h3>
                    {addon.description && <p className="text-sm text-muted-foreground mb-3">{addon.description}</p>}
                    <p className="text-xs font-bold text-muted-foreground">v{addon.version}</p>
                  </div>
                  <button
                    onClick={() => handleToggleAddon(addon.id, addon.isEnabled)}
                    className={`px-4 py-2 font-bold border-2 border-foreground text-sm whitespace-nowrap ${
                      addon.isEnabled ? "bg-foreground text-background" : "hover:bg-muted"
                    }`}
                  >
                    {addon.isEnabled ? "ENABLED" : "DISABLED"}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {addons.length === 0 && (
            <div className="border-4 border-foreground p-12 text-center">
              <p className="text-lg font-bold text-muted-foreground">No addons available yet.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
