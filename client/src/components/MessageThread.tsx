import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Send, Reply, X, ChevronDown } from "lucide-react";
import { toast } from "sonner";

interface MessageThreadProps {
  channelId: number;
}

export default function MessageThread({ channelId }: MessageThreadProps) {
  const { user } = useAuth();
  const [messageContent, setMessageContent] = useState("");
  const [replyingTo, setReplyingTo] = useState<{ id: number; content: string } | null>(null);
  const [expandedThreads, setExpandedThreads] = useState<Set<number>>(new Set());
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { data: messages = [], refetch } = trpc.message.list.useQuery(
    { channelId, limit: 100 },
    {
      refetchInterval: 5000, // Poll every 5 seconds for new messages
    }
  );
  const sendMessageMutation = trpc.message.send.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSendMessage = async () => {
    if (!messageContent.trim()) return;

    try {
      await sendMessageMutation.mutateAsync({
        channelId,
        content: messageContent,
        threadParentId: replyingTo?.id,
      });
      setMessageContent("");
      setReplyingTo(null);
    } catch {
      toast.error("Failed to send message");
    }
  };

  const toggleThread = (messageId: number) => {
    setExpandedThreads((prev) => {
      const next = new Set(prev);
      if (next.has(messageId)) {
        next.delete(messageId);
      } else {
        next.add(messageId);
      }
      return next;
    });
  };

  const topLevelMessages = messages.filter((m) => !m.threadParentId);
  const getReplies = (parentId: number) => messages.filter((m) => m.threadParentId === parentId);

  const formatTime = (date: Date | string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return d.toLocaleDateString();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-card">
        {topLevelMessages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-muted-foreground font-bold">No messages yet. Start the conversation!</p>
          </div>
        ) : (
          topLevelMessages.map((message) => {
            const isOwn = message.authorId === user?.id;
            const replies = getReplies(message.id);
            const isThreadExpanded = expandedThreads.has(message.id);

            return (
              <div key={message.id} className="group">
                {/* Main Message */}
                <div className={`border-l-4 pl-4 py-1 ${isOwn ? "border-foreground" : "border-muted-foreground"}`}>
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <p className={`font-black text-sm ${isOwn ? "" : "text-muted-foreground"}`}>
                      {isOwn ? "YOU" : `USER ${message.authorId}`}
                    </p>
                    <p className="text-xs text-muted-foreground">{formatTime(message.createdAt)}</p>
                  </div>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>

                  {/* Action buttons */}
                  <div className="mt-2 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => setReplyingTo({ id: message.id, content: message.content })}
                      className="text-xs font-bold flex items-center gap-1 hover:underline text-muted-foreground"
                    >
                      <Reply size={12} /> REPLY
                    </button>
                    {replies.length > 0 && (
                      <button
                        onClick={() => toggleThread(message.id)}
                        className="text-xs font-bold flex items-center gap-1 hover:underline text-muted-foreground"
                      >
                        <ChevronDown
                          size={12}
                          className={`transition-transform ${isThreadExpanded ? "rotate-180" : ""}`}
                        />
                        {replies.length} {replies.length === 1 ? "REPLY" : "REPLIES"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Thread Replies */}
                {replies.length > 0 && isThreadExpanded && (
                  <div className="ml-8 mt-2 space-y-2 border-l-2 border-muted-foreground/30 pl-4">
                    {replies.map((reply) => (
                      <div key={reply.id} className="py-1">
                        <div className="flex items-baseline justify-between gap-2 mb-0.5">
                          <p className="font-black text-xs text-muted-foreground">
                            {reply.authorId === user?.id ? "YOU" : `USER ${reply.authorId}`}
                          </p>
                          <p className="text-xs text-muted-foreground">{formatTime(reply.createdAt)}</p>
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{reply.content}</p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Collapsed thread indicator */}
                {replies.length > 0 && !isThreadExpanded && (
                  <button
                    onClick={() => toggleThread(message.id)}
                    className="ml-8 mt-1 text-xs font-bold text-muted-foreground hover:underline flex items-center gap-1"
                  >
                    <ChevronDown size={12} />
                    {replies.length} {replies.length === 1 ? "reply" : "replies"}
                  </button>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Indicator */}
      {replyingTo && (
        <div className="border-t-4 border-foreground px-6 py-2 bg-muted flex items-center justify-between">
          <p className="text-xs font-bold truncate">
            REPLYING TO: "{replyingTo.content.substring(0, 60)}{replyingTo.content.length > 60 ? "..." : ""}"
          </p>
          <button
            onClick={() => setReplyingTo(null)}
            className="text-xs font-bold hover:underline flex items-center gap-1 flex-shrink-0 ml-4"
          >
            <X size={12} /> CANCEL
          </button>
        </div>
      )}

      {/* Message Input */}
      <div className="border-t-4 border-foreground p-4 bg-background space-y-2">
        <textarea
          ref={textareaRef}
          value={messageContent}
          onChange={(e) => setMessageContent(e.target.value)}
          placeholder="Type your message... (Ctrl+Enter to send)"
          className="input-brutalist resize-none h-16 text-sm"
          onKeyDown={(e) => {
            if (e.key === "Enter" && e.ctrlKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
        />
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground font-bold">
            {messages.length} messages · refreshes every 5s
          </p>
          <button
            onClick={handleSendMessage}
            disabled={sendMessageMutation.isPending || !messageContent.trim()}
            className="btn-brutalist flex items-center gap-2 text-sm"
          >
            <Send size={16} /> SEND
          </button>
        </div>
      </div>
    </div>
  );
}
