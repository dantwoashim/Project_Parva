import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
const data = JSON.parse(readFileSync("../src/parva/data/festivals.json", "utf8"));
export default defineConfig({
  plugins: [react()],
  define: {
    __PARVA_NAMES__: JSON.stringify(
      data.festivals.map(({ id, name, name_nepali }) => ({ id, name, name_nepali })),
    ),
  },
  server: { proxy: { "/v1": "http://127.0.0.1:8000" } },
});
