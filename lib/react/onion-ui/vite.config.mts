/// <reference types='vitest' />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import * as path from "node:path";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig(() => ({
	root: import.meta.dirname,
	cacheDir: "../../../node_modules/.vite/lib/react/onion-ui",
	plugins: [
		react(),
		viteStaticCopy({
			targets: [
				{ src: "*.md", dest: "." },
				{ src: "package.json", dest: "." },
				{ src: "src/lib/theme.css", dest: ".", rename: { stripBase: true } },
			],
		}),
		dts({
			entryRoot: "src",
			tsconfigPath: path.join(import.meta.dirname, "tsconfig.lib.json"),
			pathsToAliases: false,
		}),
	],
	resolve: {
		tsconfigPaths: true,
	},
	// Uncomment this if you are using workers.
	// worker: {
	//   plugins: () => [ nxViteTsPaths() ],
	// },
	// Configuration for building your library.
	// See: https://vite.dev/guide/build.html#library-mode
	build: {
		outDir: "../../../dist/lib/react/onion-ui",
		emptyOutDir: true,
		reportCompressedSize: true,
		commonjsOptions: {
			transformMixedEsModules: true,
		},
		lib: {
			// Could also be a dictionary or array of multiple entry points.
			entry: "src/index.ts",
			name: "onion-ui",
			fileName: "index",
			// Change this to the formats you want to support.
			// Don't forget to update your package.json as well.
			formats: ["es" as const],
		},
		rolldownOptions: {
			// External packages that should not be bundled into your library.
			external: ["react", "react-dom", "react/jsx-runtime"],
		},
	},
}));
