import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Set VITE_BASE=/sub-path/ only if the site is served from a sub-path.
// Leave unset (default "/") for Vercel, Netlify, or a custom domain.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: process.env.VITE_BASE || "/",
})
