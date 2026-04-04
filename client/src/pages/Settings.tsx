import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { User, Bell, Puzzle, CheckCircle2, XCircle } from "lucide-react";

const TABS = [
  { id: "profile" as const,      label: "Profile",      icon: User },
  { id: "notifications" as const,label: "Notifications", icon: Bell },
  { id: "integrations" as const, label: "Integrations",  icon: Puzzle },
];

export default function Settings() {
  const { user } = useAuth();
  const { data: notifications = [] } = trpc.notification.list.useQuery({ limit: 20 });
  const { data: unreadNotifications = [] } = trpc.notification.unread.useQuery();
  const markAsReadMutation    = trpc.notification.markAsRead.useMutation({ onSuccess: () => toast.success("Marked as read") });
  const markAllReadMutation   = trpc.notification.markAllRead.useMutation({ onSuccess: () => toast.success("All marked as read") });

  const [activeTab, setActiveTab] = useState<"profile" | "notifications" | "integrations">("profile");

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex gap-8">
        {/* ── Sidebar Nav ── */}
        <nav className="w-44 flex-shrink-0">
          <div className="space-y-0.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors ${
                  activeTab === id
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
                }`}
              >
                <Icon size={15} className={activeTab === id ? "text-primary" : ""} />
                {label}
              </button>
            ))}
          </div>
        </nav>

        {/* ── Content ── */}
        <div className="flex-1 min-w-0">

          {/* Profile */}
          {activeTab === "profile" && (
            <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-border">
                <h2 className="text-sm font-semibold">Account Information</h2>
              </div>
              <div className="p-6 space-y-5">
                {/* Avatar */}
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-semibold">
                    {user?.name?.charAt(0).toUpperCase() || "?"}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{user?.name || "—"}</p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-2">
                  {[
                    { label: "Name",         value: user?.name },
                    { label: "Email",        value: user?.email },
                    { label: "Role",         value: user?.role },
                    { label: "Login method", value: user?.loginMethod },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <label className="block text-xs font-medium text-muted-foreground mb-1">{label}</label>
                      <p className="text-sm bg-muted/50 rounded-md px-3 py-2 capitalize">{value || "—"}</p>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground pt-1">
                  Profile information is managed through your OAuth provider.
                </p>
              </div>
            </div>
          )}

          {/* Notifications */}
          {activeTab === "notifications" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-semibold">Notifications</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">{unreadNotifications.length} unread</p>
                </div>
                {unreadNotifications.length > 0 && (
                  <button onClick={() => markAllReadMutation.mutate()} disabled={markAllReadMutation.isPending} className="btn-outline text-xs py-1.5">
                    Mark all read
                  </button>
                )}
              </div>

              <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden">
                {notifications.length === 0 ? (
                  <div className="p-12 text-center">
                    <Bell className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">No notifications yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {notifications.map((notif) => (
                      <div key={notif.id} className={`flex items-start justify-between gap-4 px-5 py-4 ${!notif.isRead ? "bg-accent/30" : ""}`}>
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {!notif.isRead && <span className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium">{notif.title}</p>
                            {notif.content && <p className="text-xs text-muted-foreground mt-0.5">{notif.content}</p>}
                            <p className="text-xs text-muted-foreground mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                          </div>
                        </div>
                        {!notif.isRead && (
                          <button
                            onClick={() => markAsReadMutation.mutate({ notificationId: notif.id })}
                            className="text-xs text-muted-foreground hover:text-foreground whitespace-nowrap flex-shrink-0"
                          >
                            Mark read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Integrations */}
          {activeTab === "integrations" && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold">Integrations</h2>
              <div className="bg-card border border-border rounded-lg shadow-sm overflow-hidden divide-y divide-border">
                {[
                  { name: "LLM / AI Features", desc: "Task generation and thread summarization", status: true },
                  { name: "Email Notifications", desc: "SMTP / email service integration", status: false },
                  { name: "File Storage", desc: "S3 / file upload integration", status: false },
                ].map(({ name, desc, status }) => (
                  <div key={name} className={`flex items-center justify-between px-5 py-4 ${!status ? "opacity-60" : ""}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${status ? "bg-emerald-100 dark:bg-emerald-900/30" : "bg-muted"}`}>
                        {status
                          ? <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          : <XCircle className="w-4 h-4 text-muted-foreground" />}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{name}</p>
                        <p className="text-xs text-muted-foreground">{desc}</p>
                      </div>
                    </div>
                    <span className={`badge ${status ? "badge-success" : "badge-muted"}`}>
                      {status ? "Configured" : "Not set up"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
