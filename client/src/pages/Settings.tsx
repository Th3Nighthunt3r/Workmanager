import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Settings() {
  const { user } = useAuth();
  const { data: notifications = [] } = trpc.notification.list.useQuery({ limit: 20 });
  const { data: unreadNotifications = [] } = trpc.notification.unread.useQuery();
  const markAsReadMutation = trpc.notification.markAsRead.useMutation({
    onSuccess: () => {
      toast.success("Marked as read");
    },
  });
  const markAllReadMutation = trpc.notification.markAllRead.useMutation({
    onSuccess: () => {
      toast.success("All notifications marked as read");
    },
  });

  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "integrations">("profile");

  const tabs = [
    { id: "profile" as const, label: "PROFILE" },
    { id: "notifications" as const, label: "NOTIFICATIONS" },
    { id: "integrations" as const, label: "INTEGRATIONS" },
  ];

  return (
    <div className="p-12 max-w-4xl mx-auto">
      <h1 className="text-7xl font-black tracking-tighter mb-12">SETTINGS</h1>

      {/* Tab Navigation */}
      <div className="flex border-b-4 border-foreground mb-8">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-3 font-bold text-sm tracking-wide transition-colors border-b-4 -mb-1 ${
              activeTab === tab.id
                ? "border-b-foreground bg-foreground text-background"
                : "border-b-transparent hover:bg-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === "profile" && (
        <div className="space-y-8 max-w-lg">
          <div className="border-4 border-foreground p-8 space-y-6">
            <h2 className="text-2xl font-black">ACCOUNT INFORMATION</h2>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">NAME</label>
                <div className="input-brutalist bg-muted cursor-not-allowed">
                  {user?.name || "—"}
                </div>
              </div>

              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">EMAIL</label>
                <div className="input-brutalist bg-muted cursor-not-allowed">
                  {user?.email || "—"}
                </div>
              </div>

              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">ROLE</label>
                <div className="input-brutalist bg-muted cursor-not-allowed">
                  {user?.role?.toUpperCase() || "MEMBER"}
                </div>
              </div>

              <div>
                <label className="text-xs font-black tracking-wider text-muted-foreground mb-1 block">LOGIN METHOD</label>
                <div className="input-brutalist bg-muted cursor-not-allowed">
                  {user?.loginMethod?.toUpperCase() || "—"}
                </div>
              </div>
            </div>

            <p className="text-xs text-muted-foreground">
              Profile information is managed through your OAuth provider.
            </p>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === "notifications" && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black">NOTIFICATIONS</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {unreadNotifications.length} unread
              </p>
            </div>
            {unreadNotifications.length > 0 && (
              <button
                onClick={() => markAllReadMutation.mutate()}
                disabled={markAllReadMutation.isPending}
                className="btn-brutalist-outline text-sm"
              >
                MARK ALL READ
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="border-4 border-foreground p-12 text-center">
              <p className="font-bold text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((notif) => (
                <div
                  key={notif.id}
                  className={`border-4 border-foreground p-4 ${
                    !notif.isRead ? "bg-muted" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        {!notif.isRead && (
                          <span className="w-2 h-2 bg-foreground rounded-full flex-shrink-0" />
                        )}
                        <p className="font-black text-sm">{notif.title}</p>
                      </div>
                      {notif.content && (
                        <p className="text-sm text-muted-foreground">{notif.content}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-2 font-bold">
                        {new Date(notif.createdAt).toLocaleString()}
                      </p>
                    </div>
                    {!notif.isRead && (
                      <button
                        onClick={() => markAsReadMutation.mutate({ notificationId: notif.id })}
                        className="text-xs font-bold hover:underline whitespace-nowrap"
                      >
                        MARK READ
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Integrations Tab */}
      {activeTab === "integrations" && (
        <div className="space-y-8 max-w-lg">
          <div className="border-4 border-foreground p-8 space-y-6">
            <h2 className="text-2xl font-black">INTEGRATIONS</h2>

            <div className="space-y-4">
              <div className="border-4 border-foreground p-4 flex items-center justify-between">
                <div>
                  <p className="font-black">LLM / AI FEATURES</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Task generation and thread summarization
                  </p>
                </div>
                <span className="px-3 py-1 border-2 border-foreground text-xs font-black">
                  CONFIGURED
                </span>
              </div>

              <div className="border-4 border-foreground p-4 flex items-center justify-between opacity-50">
                <div>
                  <p className="font-black">EMAIL NOTIFICATIONS</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    SMTP / email service integration
                  </p>
                </div>
                <span className="px-3 py-1 border-2 border-muted-foreground text-xs font-black text-muted-foreground">
                  NOT SET UP
                </span>
              </div>

              <div className="border-4 border-foreground p-4 flex items-center justify-between opacity-50">
                <div>
                  <p className="font-black">FILE STORAGE</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    S3 / file upload integration
                  </p>
                </div>
                <span className="px-3 py-1 border-2 border-muted-foreground text-xs font-black text-muted-foreground">
                  NOT SET UP
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
