import js from "@eslint/js";
import react from "@eslint-react/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import astro from "eslint-plugin-astro";
import hooks from "eslint-plugin-react-hooks";
import ts from "typescript-eslint";

export default defineConfig([
  globalIgnores([".astro/", "dist/"], "Astro output"),
  globalIgnores([
    "src/components/fluid-hover-highlight.tsx",
    "src/components/sidebar-app/search-field.tsx",
    "src/components/ui/breadcrumb.tsx",
    "src/components/ui/button.tsx",
    "src/components/ui/card.tsx",
    "src/components/ui/code-block.tsx",
    "src/components/ui/dialog.tsx",
    "src/components/ui/input.tsx",
    "src/components/ui/scroll-area.tsx",
    "src/components/ui/sidebar-core.tsx",
    "src/components/ui/sidebar-menu.tsx",
    "src/components/ui/sidebar.tsx",
    "src/components/ui/switch.tsx",
    "src/components/ui/tabs.tsx",
    "src/components/ui/tooltip.tsx",
    "src/hooks/use-fluid-hover.ts",
    "src/hooks/use-touch-primary.tsx",
    "src/lib/fluid-provider.tsx",
    "src/lib/font-weight.ts",
    "src/lib/icon-context.tsx",
    "src/lib/key-cap.tsx",
    "src/lib/omit.ts",
    "src/lib/shape-context.tsx",
    "src/lib/size-context.tsx",
    "src/lib/springs.ts",
    "src/lib/surface-classes.ts",
    "src/lib/surface-context.tsx",
    "src/lib/type-scale.ts",
  ], "Stock Fluid registry files"),
  js.configs.recommended,
  {
    files: ["src/**/*.{ts,tsx,astro}"],
    extends: [ts.configs.recommended],
  },
  {
    ...ts.configs.eslintRecommended,
    files: ["src/**/*.astro"],
  },
  {
    files: ["src/**/*.astro", "src/**/*.astro/*.{js,ts}"],
    extends: [astro.configs.recommended],
  },
  {
    files: ["src/**/*.tsx"],
    extends: [react.configs["recommended-typescript"]],
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [hooks.configs.flat.recommended],
  },
]);
