import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './assets/css/main.css'
import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "bootstrap/dist/css/bootstrap.min.css";
import GlobalLoader from './components/GlobalLoader.tsx';

const queryClient = new QueryClient();

createRoot(document.getElementById('root')!).render(
  <QueryClientProvider client={queryClient}>
    <GlobalLoader />
    <App />
    <Toaster richColors position="top-center" />
  </QueryClientProvider>
)
