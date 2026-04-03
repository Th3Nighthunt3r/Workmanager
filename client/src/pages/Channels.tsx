import { useState } from "react";
import { trpc } from "@/lib/trpc";
import MessageThread from "@/components/MessageThread";
import { Plus } from "lucide-react";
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
      await createChannelMutation.mutateAsync({
        teamId: selectedTeamId,
        name: newChannelName,
      });
      setNewChannelName("");
      setShowNewChannel(false);
      toast.success("Channel created");
    } catch (error) {
      toast.error("Failed to create channel");
    }
  };

  return (
    <div className="p-12 max-w-7xl mx-auto h-full flex flex-col">
      <h1 className="text-7xl font-black tracking-tighter mb-8">CHANNELS</h1>

      {teams.length === 0 ? (
        <div className="border-4 border-foreground p-8">
          <p className="text-lg font-bold">No teams yet. Create a team to get started.</p>
        </div>
      ) : (
        <div className="flex gap-8 flex-1 min-h-0">
          {/* Sidebar */}
          <div className="w-64 border-4 border-foreground flex flex-col">
            {/* Team Selector */}
            <div className="p-4 border-b-4 border-foreground">
              <select
                value={selectedTeamId || ""}
                onChange={(e) => setSelectedTeamId(Number(e.target.value))}
                className="input-brutalist text-sm"
              >
                {teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Channels List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {channels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => setSelectedChannelId(channel.id)}
                  className={`w-full text-left px-3 py-2 text-sm font-bold border-l-4 transition-colors ${
                    selectedChannelId === channel.id
                      ? "bg-foreground text-background border-l-foreground"
                      : "border-l-transparent hover:bg-muted"
                  }`}
                >
                  # {channel.name}
                </button>
              ))}
            </div>

            {/* New Channel Button */}
            <div className="border-t-4 border-foreground p-4">
              {!showNewChannel ? (
                <button
                  onClick={() => setShowNewChannel(true)}
                  className="w-full px-3 py-2 border-4 border-foreground font-bold text-sm flex items-center justify-center gap-2 hover:bg-muted"
                >
                  <Plus size={16} /> NEW
                </button>
              ) : (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Channel name"
                    value={newChannelName}
                    onChange={(e) => setNewChannelName(e.target.value)}
                    className="input-brutalist text-sm"
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleCreateChannel();
                      if (e.key === "Escape") setShowNewChannel(false);
                    }}
                  />
                  <button
                    onClick={handleCreateChannel}
                    className="w-full btn-brutalist text-xs"
                    disabled={createChannelMutation.isPending}
                  >
                    CREATE
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 border-4 border-foreground flex flex-col min-h-0">
            {selectedChannelId ? (
              <MessageThread channelId={selectedChannelId} />
            ) : (
              <div className="flex items-center justify-center h-full text-muted-foreground font-bold">
                SELECT A CHANNEL
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
