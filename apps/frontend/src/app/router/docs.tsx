import type { RouteObject } from "react-router-dom";

export const docsRoutes: RouteObject[] = [
  {
    index: true,
    lazy: async () => {
      const module = await import("@/features/docs/pages/Home");

      return {
        Component: module.Home,
      };
    },
  },
  {
    path: "*",
    lazy: async () => {
      const module = await import("@/features/docs/pages/ArticlePage");

      return {
        Component: module.ArticlePage,
      };
    },
  },
];
