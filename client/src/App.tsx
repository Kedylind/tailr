import { type ReactNode } from "react";
import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { UserProvider } from "@/lib/userContext";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Home from "@/pages/Home";
import Landing from "@/pages/Landing";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import Profile from "@/pages/Profile";
import Feed from "@/pages/Feed";
import CheckIn from "@/pages/CheckIn";
import Discovery from "@/pages/Discovery";
import Lists from "@/pages/Lists";
import ListDetail from "@/pages/ListDetail";
import Notifications from "@/pages/Notifications";
import Search from "@/pages/Search";
import Games from "@/pages/Games";
import MyPlaces from "@/pages/MyPlaces";

function ProtectedRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">TAILR</h1>
          <div className="animate-pulse text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }
  
  if (!isAuthenticated) {
    return <Redirect to="/" />;
  }
  
  return <Component />;
}

function PublicRoute({ component: Component }: { component: React.ComponentType<any> }) {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#FDFBF7]">
        <div className="text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-2">TAILR</h1>
          <div className="animate-pulse text-gray-400">Loading...</div>
        </div>
      </div>
    );
  }
  
  if (isAuthenticated) {
    return <Redirect to="/home" />;
  }
  
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/">
        <PublicRoute component={Landing} />
      </Route>
      <Route path="/login">
        <PublicRoute component={Login} />
      </Route>
      <Route path="/signup">
        <PublicRoute component={Signup} />
      </Route>
      <Route path="/home">
        <ProtectedRoute component={Home} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>
      <Route path="/profile/:id">
        <ProtectedRoute component={Profile} />
      </Route>
      <Route path="/feed">
        <ProtectedRoute component={Feed} />
      </Route>
      <Route path="/checkin">
        <ProtectedRoute component={CheckIn} />
      </Route>
      <Route path="/discovery">
        <ProtectedRoute component={Discovery} />
      </Route>
      <Route path="/lists">
        <ProtectedRoute component={Lists} />
      </Route>
      <Route path="/lists/:id">
        <ProtectedRoute component={ListDetail} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={Notifications} />
      </Route>
      <Route path="/search">
        <ProtectedRoute component={Search} />
      </Route>
      <Route path="/games">
        <ProtectedRoute component={Games} />
      </Route>
      <Route path="/my-places">
        <ProtectedRoute component={MyPlaces} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Mobile: full screen. Desktop: centered phone container */}
      <div
        className="desktop-phone-shell w-full h-full md:w-[430px] md:h-[896px] md:max-h-[96dvh] relative overflow-hidden md:rounded-[44px] md:shadow-[0_32px_100px_rgba(0,0,0,0.6),0_0_0_1px_rgba(255,255,255,0.08)]"
      >
        {children}
      </div>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <AppShell>
            <Router />
          </AppShell>
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;
