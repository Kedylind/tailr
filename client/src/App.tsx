import { Switch, Route } from "wouter";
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

function Router() {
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

  return (
    <Switch>
      {!isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/login" component={Login} />
          <Route path="/signup" component={Signup} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/home" component={Home} />
          <Route path="/profile" component={Profile} />
          <Route path="/profile/:id" component={Profile} />
          <Route path="/feed" component={Feed} />
          <Route path="/checkin" component={CheckIn} />
          <Route path="/discovery" component={Discovery} />
          <Route path="/lists" component={Lists} />
          <Route path="/lists/:id" component={ListDetail} />
          <Route path="/notifications" component={Notifications} />
          <Route path="/search" component={Search} />
          <Route path="/games" component={Games} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <UserProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </UserProvider>
    </QueryClientProvider>
  );
}

export default App;
