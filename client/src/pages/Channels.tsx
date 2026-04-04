import { useState } from "react";
import { trpc } from "@/lib/trpc";
import MessageThread from "@/components/MessageThread";
import { Plus, Hash, X } from "lucide-react";
import { toast } from "sonner";

export default function Channels() {
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null);
  const [selectedChannelId, setSelectedChannelId] = useState<number | null>(null);
  const [showNewChannel, setShowNewChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const { data: teams = [] } = trpc.team.list.useQuery();
  const { data: channels = [] } = trpc.channel.list.useQuery(
    { teamId: selectedTeamId! },
    { enabled: !!selectedTeamId }
  );
  const createChannelMutation = trpc.channel.create.useMutation();

  if (!selectedTeamId && teams.length > 0) {
    setSelectedTeamId(teams[0].id);
  }

  const handleCreateChannel = async () => {
    if (!newChannelName.trim() || !selectedTeamId) {
      toast.error("Channel name is required");
      return;
    }
    try {
      await createChannelMutation.mutateAsync({ teamId: selectedTeamId, name: newChannelName });
      setNewChannelName("");
      setShowNewChannel(false);
      toast.success("Channel created");
    } catch {
      toast.error("Failed to create channel");
    }
  };

  const selectedChannel = channels.find((c) => c.id === selectedChannelId);

  return (
    <div className="flex h-[calc(100vh-3.5rem)] overflow-hidden">
      {teams.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Hash className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm font-medium">No teams yet</p>
            <p className="text-xs text-muted-foreground mt-1">Create a team to start using channels</p>
          </div>
        </div>
      ) : (
        <>
          {/* ── Channels Sidebar ──────────────────────── */}
          <aside className="w-56 flex-shrink-0 border-r border-border bg-sidebar flex flex-col">
            {/* Team selector */}
            <div className="px-3 py-3 border-b border-border">
              <select
                value={selectedTeamId || ""}
                onChange={(e) => { setSelectedTeamId(Number(e.target.value)); setSelectedChannelId(null); }}
                className="input-modern text-xs py-1.5"
              >
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
            </div>

            {/* Channel list */}
            <div className="flex-1 overflow-y-auto py-2">
              <p className="px-3 mb-1 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Channels</p>
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannelId(channel.id)}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm rounded-md mx-1 transition-colors ${
                    selectedChannelId === channel.id
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                  }`}
                  style={{ width: "calc(100% - 8px)" }}
                >
                  <Hash size={13} className="flex-shrink-0" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}
              {channels.length === 0 && (
                <p className="px-3 py-2 text-xs text-muted-foreground">No channels yet</p>
              )}
            </div>

            {/* New channel */}
            <div className="p-2 border-t border-border">
              {!showNewChannel ? (
                <button
                  onClick={() => setShowNewChannel(true)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/50 rounded-md transition-colors"
                >
                  <Plus size={13} /> Add channel
                </button>
              ) : (
                <div className="space-y-2 p-1">
                  <div className="flex items-center gap-1">
                    <input
                      type="text"
                      placeholder="channel-name"
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      className="input-modern text-xs py-1.5 flex-1"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleCreateChannel();
                        if (e.key === "Escape") setShowNewChannel(false);
                      }}
                    />
                    <button onClick={() => setShowNewChannel(false)} className="text-muted-foreground hover:text-foreground">
                      <X size={13} />
                    </button>
                  </div>
                  <button
                    onClick={handleCreateChannel}
                    className="btn-primary text-xs py-1.5 w-full"
                    disabled={createChannelMutation.isPending}
                  >
                    Create
                  </button>
                </div>
              )}
            </div>
          </aside>

          {/* ── Message Area ──────────────────────────── */}
          <div className="flex-1 flex flex-col min-w-0 bg-background">
            {selectedChannelId ? (
              <>
                {/* Channel header */}
                <div className="h-12 flex items-center gap-2 px-5 border-b border-border flex-shrink-0">
                  <Hash size={15} className="text-muted-foreground" />
                  <p className="text-sm font-medium">{selectedChannel?.name}</p>
                </div>
                <div className="flex-1 min-h-0">
                  <MessageThread channelId={selectedChannelId} />
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <Hash className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm font-medium">Select a channel</p>
                  <p className="text-xs text-muted-foreground mt-1">Choose a channel from the sidebar to start messaging</p>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
