import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { useState } from "react";
import { Menu, X, Bell, Search } from "lucide-react";

interface MainLayoutProps {
  children: React.ReactNode;
}

function NotificationDropdown({ onClose }: { onClose: () => void }) {
  const { data: notifications = [] } = trpc.notification.list.useQuery({ limit: 10 });
  const markAsReadMutation = trpc.notification.markAsRead.useMutation({
    onSuccess: () => {
      // Refetch will happen via invalidation
    },
  });
  const markAllReadMutation = trpc.notification.markAllRead.useMutation();

  return (
    <div className="absolute right-0 top-full mt-2 w-80 border-4 border-foreground bg-background z-50 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex items-center justify-between p-4 border-b-4 border-foreground">
        <p className="font-black text-sm">NOTIFICATIONS</p>
        <div className="flex items-center gap-2">
          {notifications.some((n) => !n.isRead) && (
            <button
              onClick={() => markAllReadMutation.mutate()}
              className="text-xs font-bold hover:underline"
            >
              ALL READ
            </button>
          )}
          <button onClick={onClose}>
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <p className="p-4 text-sm font-bold text-muted-foreground text-center">No notifications</p>
        ) : (
          notifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 border-b-2 border-foreground/20 ${!notif.isRead ? "bg-muted" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    {!notif.isRead && <span className="w-1.5 h-1.5 bg-foreground rounded-full flex-shrink-0" />}
                    <p className="font-bold text-xs truncate">{notif.title}</p>
                  </div>
                  {notif.content && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{notif.content}</p>
                  )}
                </div>
                {!notif.isRead && (
                  <button
                    onClick={() => markAsReadMutation.mutate({ notificationId: notif.id })}
                    className="text-xs font-bold hover:underline flex-shrink-0"
                  >
                    ✓
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <div className="p-3 border-t-4 border-foreground">
        <a
          href="/settings"
          className="text-xs font-black hover:underline block text-center"
          onClick={onClose}
        >
          VIEW ALL IN SETTINGS →
        </a>
      </div>
    </div>
  );
}

export default function MainLayout({ children }: MainLayoutProps) {
  const { user, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);

  const { data: unreadNotifications = [] } = trpc.notification.unread.useQuery(undefined, {
    refetchInterval: 30000, // Poll every 30s
  });

  const navItems = [
    { label: "DASHBOARD", path: "/dashboard" },
    { label: "TASKS", path: "/tasks" },
    { label: "CHANNELS", path: "/channels" },
    { label: "PLANNER", path: "/planner" },
    { label: "TEAM", path: "/team" },
    { label: "ADDONS", path: "/addons" },
    { label: "SEARCH", path: "/search" },
    { label: "SETTINGS", path: "/settings" },
  ];

  const isActive = (path: string) => location === path;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-0"
        } border-r-4 border-foreground bg-background transition-all duration-300 overflow-hidden flex flex-col flex-shrink-0`}
      >
        <div className="p-8 border-b-4 border-foreground">
          <h1 className="text-3xl font-black tracking-tighter">WM</h1>
          <p className="text-xs font-bold mt-2 tracking-wider">WORKMANAGER</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-6 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={`w-full text-left px-4 py-3 font-bold text-sm tracking-wide transition-colors ${
                isActive(item.path)
                  ? "bg-foreground text-background border-l-4 border-foreground"
                  : "hover:bg-muted border-l-4 border-transparent"
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t-4 border-foreground space-y-3">
          <div className="text-xs font-bold">
            <p className="text-muted-foreground">LOGGED IN AS</p>
            <p className="truncate">{user?.name || user?.email}</p>
          </div>
          <button
            onClick={() => logout()}
            className="w-full px-4 py-2 bg-foreground text-background font-bold text-sm hover:bg-background hover:text-foreground border-2 border-foreground transition-colors"
          >
            LOGOUT
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="border-b-4 border-foreground bg-background px-8 py-4 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-muted transition-colors"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div className="flex items-center gap-4">
            {/* Search button */}
            <button
              onClick={() => setLocation("/search")}
              className="p-2 hover:bg-muted transition-colors"
              title="Search"
            >
              <Search size={20} />
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 hover:bg-muted transition-colors relative"
                title="Notifications"
              >
                <Bell size={20} />
                {unreadNotifications.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-foreground text-background text-xs font-black w-4 h-4 flex items-center justify-center">
                    {unreadNotifications.length > 9 ? "9+" : unreadNotifications.length}
                  </span>
                )}
              </button>

              {showNotifications && (
                <NotificationDropdown onClose={() => setShowNotifications(false)} />
              )}
            </div>

            <div className="text-right">
              <p className="text-xs font-bold text-muted-foreground">WORKSPACE</p>
              <p className="text-lg font-black tracking-tight">WORKMANAGER</p>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-auto bg-background">{children}</div>
      </main>

      {/* Overlay to close notifications */}
      {showNotifications && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
}
