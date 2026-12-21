import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
    plugins: [react(), tailwindcss()],
    // listen on all interfaces so the port is reachable from outside the container
    server: {
        host: true,
        port: 5173,
        // "backend" is the Compose service name; /api/health becomes /health
        proxy: {
            "/api": {
                target: "http://backend:3000",
                rewrite: (path) => path.replace(/^\/api/, ""),
            },
        },
    },
});
