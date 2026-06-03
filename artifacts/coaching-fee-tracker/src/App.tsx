import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import AddStudent from "@/pages/AddStudent";
import EditStudent from "@/pages/EditStudent";
import StudentDetail from "@/pages/StudentDetail";
import { Navbar } from "@/components/Navbar";
import { usePageTracking } from "@/hooks/usePageTracking";

const queryClient = new QueryClient();

function Router() {
  usePageTracking();
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/students/add" component={AddStudent} />
          <Route path="/students/:id" component={StudentDetail} />
          <Route path="/students/:id/edit" component={EditStudent} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
