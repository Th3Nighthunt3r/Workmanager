import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Plus, Users, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

const ROLE_LABELS: Record<string, string> = {
  admin: "ADMIN",
  manager: "MANAGER",
  member: "MEMBER",
};

function TeamCard({ team }: { team: { id: number; name: string; description?: string | null; createdAt: Date | string } }) {
  const [expanded, setExpanded] = useState(false);
  const { data: members = [] } = trpc.team.members.useQuery(
    { teamId: team.id },
    { enabled: expanded }
  );
  const updateRoleMutation = trpc.team.updateMemberRole.useMutation({
    onSuccess: () => toast.success("Role updated"),
    onError: () => toast.error("Failed to update role"),
  });

  const handleRoleChange = (userId: number, role: "admin" | "manager" | "member") => {
    updateRoleMutation.mutate({ teamId: team.id, userId, role });
  };

  return (
    <div className="border-4 border-foreground">
      <div className="p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-3xl font-black mb-2">{team.name}</h3>
            {team.description && (
              <p className="text-sm text-muted-foreground mb-3">{team.description}</p>
            )}
            <p className="text-xs font-bold text-muted-foreground">
              Created {new Date(team.createdAt).toLocaleDateString()}
            </p>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 px-4 py-2 border-4 border-foreground font-bold text-sm hover:bg-muted transition-colors"
          >
            <Users size={16} />
            MEMBERS
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {/* Members Panel */}
      {expanded && (
        <div className="border-t-4 border-foreground">
          <div className="p-6">
            <h4 className="text-lg font-black mb-4">TEAM MEMBERS</h4>
            {members.length === 0 ? (
              <p className="text-sm font-bold text-muted-foreground">No members found</p>
            ) : (
              <div className="space-y-3">
                {members.map((member: any) => (
                  <div
                    key={member.id}
                    className="flex items-center justify-between gap-4 p-4 border-2 border-foreground"
                  >
                    <div>
                      <p className="font-black text-sm">{member.name || member.email || `User ${member.id}`}</p>
                      {member.email && member.name && (
                        <p className="text-xs text-muted-foreground">{member.email}</p>
                      )}
                    </div>
                    <select
                      defaultValue={member.role || "member"}
                      onChange={(e) =>
                        handleRoleChange(member.id, e.target.value as "admin" | "manager" | "member")
                      }
                      className="text-xs font-black border-2 border-foreground px-3 py-1.5 bg-background cursor-pointer"
                    >
                      <option value="member">MEMBER</option>
                      <option value="manager">MANAGER</option>
                      <option value="admin">ADMIN</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function Team() {
  const [showNewTeam, setShowNewTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamDescription, setNewTeamDescription] = useState("");
  const { data: teams = [] } = trpc.team.list.useQuery();
  const createTeamMutation = trpc.team.create.useMutation({
    onSuccess: () => {
      setNewTeamName("");
      setNewTeamDescription("");
      setShowNewTeam(false);
      toast.success("Team created");
    },
    onError: () => toast.error("Failed to create team"),
  });

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) {
      toast.error("Team name is required");
      return;
    }

    await createTeamMutation.mutateAsync({
      name: newTeamName,
      description: newTeamDescription || undefined,
    });
  };

  return (
    <div className="p-12 max-w-7xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">TEAM</h1>

      {/* New Team Button */}
      <div className="mb-12">
        {!showNewTeam ? (
          <button
            onClick={() => setShowNewTeam(true)}
            className="px-6 py-3 border-4 border-foreground font-bold hover:bg-muted transition-colors flex items-center gap-2"
          >
            <Plus size={20} /> NEW TEAM
          </button>
        ) : (
          <div className="border-4 border-foreground p-6 space-y-3 max-w-md">
            <h3 className="text-lg font-black">CREATE TEAM</h3>
            <input
              type="text"
              placeholder="Team name *"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              className="input-brutalist"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCreateTeam();
                if (e.key === "Escape") setShowNewTeam(false);
              }}
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newTeamDescription}
              onChange={(e) => setNewTeamDescription(e.target.value)}
              className="input-brutalist"
            />
            <div className="flex gap-3">
              <button
                onClick={handleCreateTeam}
                className="btn-brutalist text-sm"
                disabled={createTeamMutation.isPending}
              >
                CREATE
              </button>
              <button onClick={() => setShowNewTeam(false)} className="btn-brutalist-outline text-sm">
                CANCEL
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Teams List */}
      <div className="space-y-6">
        {teams.map((team) => (
          <TeamCard key={team.id} team={team} />
        ))}
      </div>

      {teams.length === 0 && !showNewTeam && (
        <div className="border-4 border-foreground p-12 text-center">
          <p className="text-lg font-bold text-muted-foreground">No teams yet. Create one to get started.</p>
        </div>
      )}
    </div>
  );
}
