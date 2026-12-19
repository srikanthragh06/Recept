import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react()],
    // listen on all interfaces so the port is reachable from outside the container
    server: { host: true, port: 5173 },
});
