import { createBrowserRouter } from "react-router-dom";
import { AppLoading } from "@/components/loading/AppLoading";
import RouteErrorBoundary from "@/features/errors/pages/RouteErrorBoundary";
import { publicAuthRoutes, protectedOnboardingRoutes } from "@/app/router/auth";
import { docsRoutes } from "@/app/router/docs";
import { personalRoutes, workspaceRoutes } from "@/app/routes/setting-routes";

export const router = createBrowserRouter([
  {
    id: "root",
    HydrateFallback: AppLoading,
    ErrorBoundary: RouteErrorBoundary,
    lazy: async () => {
      const module = await import("@/app/App");

      return { Component: module.default };
    },

    children: [
      {
        lazy: async () => {
          const module = await import("@/app/routes/PublicRoute");

          return { Component: module.PublicRoute };
        },

        children: [
          {
            lazy: async () => {
              const module = await import("@/layouts/MarketingLayout");

              return { Component: module.default };
            },

            children: [
              {
                index: true,
                lazy: async () => {
                  const module = await import("@/features/marketing/pages/HomePage");

                  return { Component: module.default };
                },
              },
              {
                path: "privacy",
                lazy: async () => {
                  const module = await import("@/features/legal/pages/PrivacyPolicy");

                  return { Component: module.default };
                },
              },
              {
                path: "terms",
                lazy: async () => {
                  const module = await import("@/features/legal/pages/TermsOfUse");

                  return { Component: module.default };
                },
              },
            ],
          },
        ],
      },

      {
        path: "docs",
        lazy: async () => {
          const module = await import("@/layouts/DocLayout");

          return { Component: module.DocLayout };
        },

        children: docsRoutes,
      },

      {
        lazy: async () => {
          const module = await import("@/layouts/AuthLayout");

          return { Component: module.default };
        },

        children: [
          {
            lazy: async () => {
              const module = await import("@/app/routes/PublicRoute");

              return { Component: module.PublicRoute };
            },

            children: publicAuthRoutes,
          },
          {
            lazy: async () => {
              const module = await import("@/app/routes/ProtectedRoute");

              return { Component: module.ProtectedRoute };
            },

            children: protectedOnboardingRoutes,
          },
        ],
      },

      {
        lazy: async () => {
          const module = await import("@/app/routes/ProtectedRoute");

          return { Component: module.ProtectedRoute };
        },

        children: [
          {
            lazy: async () => {
              const module = await import("@/layouts/AppLayout");

              return { Component: module.AppLayout };
            },

            children: [
              {
                path: "workspace",
                lazy: async () => {
                  const module = await import("@/features/workspace/pages/Overview");

                  return { Component: module.Overview };
                },
              },
              {
                path: "settings",
                lazy: async () => {
                  const module = await import("@/features/workspace/pages/PersonalSettings");

                  return { Component: module.PersonalSettings };
                },

                children: personalRoutes,
              },
              {
                path: "workspace/settings",
                lazy: async () => {
                  const module = await import("@/features/workspace/pages/WorkspaceSettings");

                  return { Component: module.WorkspaceSettings };
                },

                children: workspaceRoutes,
              },
            ],
          },
        ],
      },

      {
        path: "*",
        lazy: async () => {
          const module = await import("@/features/errors/pages/NotFound");

          return { Component: module.default };
        },
      },
    ],
  },
]);
