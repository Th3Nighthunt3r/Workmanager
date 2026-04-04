import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Plus, Users, ChevronDown, ChevronUp, X } from "lucide-react";
import { toast } from "sonner";

const ROLE_COLOR: Record<string, string> = {
  admin:   "badge-danger",
  manager: "badge-warning",
  member:  "badge-muted",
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
    <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
      {/* Card header */}
      <div className="flex items-center justify-between p-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-sm font-semibold">
            {team.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h3 className="text-sm font-semibold">{team.name}</h3>
            {team.description && (
              <p className="text-xs text-muted-foreground mt-0.5">{team.description}</p>
            )}
            <p className="text-xs text-muted-foreground mt-0.5">
              Created {new Date(team.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="btn-outline text-xs flex items-center gap-1.5 py-1.5"
        >
          <Users size={13} />
          Members
          {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        </button>
      </div>

      {/* Members panel */}
      {expanded && (
        <div className="border-t border-border">
          <div className="p-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Team Members
            </p>
            {members.length === 0 ? (
              <p className="text-xs text-muted-foreground py-2">No members found</p>
            ) : (
              <div className="space-y-2">
                {members.map((member: any) => (
                  <div key={member.id} className="flex items-center justify-between gap-3 py-2.5 px-3 rounded-md bg-muted/40">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-semibold flex-shrink-0">
                        {(member.name || member.email || "?").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-xs font-medium">{member.name || member.email || `User ${member.id}`}</p>
                        {member.email && member.name && (
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        )}
                      </div>
                    </div>
                    <select
                      defaultValue={member.role || "member"}
                      onChange={(e) => handleRoleChange(member.id, e.target.value as "admin" | "manager" | "member")}
                      className="input-modern text-xs py-1 w-28"
                    >
                      <option value="member">Member</option>
                      <option value="manager">Manager</option>
                      <option value="admin">Admin</option>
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
    if (!newTeamName.trim()) { toast.error("Team name is required"); return; }
    await createTeamMutation.mutateAsync({ name: newTeamName, description: newTeamDescription || undefined });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Teams</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage your teams and member roles</p>
        </div>
        {!showNewTeam && (
          <button onClick={() => setShowNewTeam(true)} className="btn-primary text-sm flex items-center gap-2">
            <Plus size={15} /> New Team
          </button>
        )}
      </div>

      {/* New Team Form */}
      {showNewTeam && (
        <div className="bg-card border border-border rounded-lg p-5 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Create Team</h3>
            <button onClick={() => setShowNewTeam(false)} className="text-muted-foreground hover:text-foreground">
              <X size={15} />
            </button>
          </div>
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Team name *"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              className="input-modern"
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
              className="input-modern"
            />
            <div className="flex gap-2 pt-1">
              <button onClick={handleCreateTeam} className="btn-primary text-sm" disabled={createTeamMutation.isPending}>
                Create team
              </button>
              <button onClick={() => setShowNewTeam(false)} className="btn-outline text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Teams List */}
      {teams.length === 0 && !showNewTeam ? (
        <div className="bg-card border border-border rounded-lg p-12 text-center shadow-sm">
          <Users className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium">No teams yet</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4">Create your first team to start collaborating</p>
          <button onClick={() => setShowNewTeam(true)} className="btn-primary text-sm mx-auto">
            <Plus size={15} /> Create Team
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {teams.map((team) => (
            <TeamCard key={team.id} team={team} />
          ))}
        </div>
      )}
    </div>
  );
}
