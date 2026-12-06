import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Practice from "./pages/Practice";
import Manage from "./pages/Manage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner className="fixed" richColors={true} />
      <BrowserRouter future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,     
      }}>
        <Routes>
          <Route path="/Flash-Canvas/" element={<Index />} />
          <Route path="/Flash-Canvas/practice" element={<Practice />} />
          <Route path="/Flash-Canvas/manage" element={<Manage />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;