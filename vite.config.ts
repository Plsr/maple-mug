import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  define: {
    __PLAYTEST__: JSON.stringify(
      command === "serve" || process.env.VERCEL_ENV === "preview",
    ),
  },
}));
