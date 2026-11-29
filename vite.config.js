import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { pages } from "./src/lib/pages.js";

// Each route gets a real HTML entry so static hosts can serve deep links.
function staticPages() {
  return {
    name: "strings-of-hope-static-pages",
    enforce: "post",
    generateBundle(_, bundle) {
      const index = bundle["index.html"];
      if (!index || index.type !== "asset") {
        throw new Error("The homepage HTML is required to build the other pages.");
      }
      const entries = [
        ...pages.filter((page) => page.path !== "/").map((page) => ({
          ...page,
          fileName: `${page.path.slice(1)}/index.html`,
        })),
        {
          fileName: "404.html",
          title: "Page not found — Strings of Hope",
          description: "Find your way back to the Strings of Hope community.",
        },
      ];
      for (const page of entries) {
        const source = String(index.source)
          .replace(/<title>[^<]*<\/title>/, `<title>${page.title}</title>`)
          .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${page.description}$2`)
          .replace(/(<meta\s+property="og:title"\s+content=")[^"]*(")/, `$1${page.title}$2`)
          .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${page.description}$2`);
        this.emitFile({ type: "asset", fileName: page.fileName, source });
      }
    },
  };
}

export default defineConfig({
  plugins: [react(), staticPages()],
  server: { port: 5173 },
});
