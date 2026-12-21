import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import AppRoutes from "./router/AppRoutes";
import "./index.css";

// cache for backend requests, shared by the whole app
const queryClient = new QueryClient();

// start the app; the pages and their paths are written in router/AppRoutes.tsx
createRoot(document.getElementById("root")!).render(
    <QueryClientProvider client={queryClient}>
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    </QueryClientProvider>,
);
