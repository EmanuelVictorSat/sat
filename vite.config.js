import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";
import { login } from "./js/storage";

export default defineConfig({
  base: "./", 
  plugins: [tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        cambio: resolve(import.meta.dirname, "cambio.html"),
        emprestimos: resolve(import.meta.dirname, "emprestimos.html"),
        cadastro: resolve(import.meta.dirname, "cadastro.html"),
        login: resolve(import.meta.dirname, "login.html"),
        dashboard: resolve(import.meta.dirname, "dashboard.html")
        // adicione dashboard e login aqui quando tiverem conteúdo
      },
    },
  },
});