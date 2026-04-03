import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "./_core/hooks/useAuth";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import Channels from "./pages/Channels";
import Planner from "./pages/Planner";
import Team from "./pages/Team";
import Addons from "./pages/Addons";
import Settings from "./pages/Settings";
import Search from "./pages/Search";
import MainLayout from "./components/MainLayout";

function Router() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <div className="text-4xl font-black tracking-tighter">WORKMANAGER</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path={"/*"} component={Home} />
      </Switch>
    );
  }

  return (
    <MainLayout>
      <Switch>
        <Route path={"/dashboard"} component={Dashboard} />
        <Route path={"/tasks"} component={Tasks} />
        <Route path={"/channels"} component={Channels} />
        <Route path={"/planner"} component={Planner} />
        <Route path={"/team"} component={Team} />
        <Route path={"/addons"} component={Addons} />
        <Route path={"/settings"} component={Settings} />
        <Route path={"/search"} component={Search} />
        <Route path={"/*"} component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
