import type { ReactNode } from "react";

export type DocsNavigationItem = {
  title: string;
  slug: string;
  description?: string;
  children?: DocsNavigationItem[];
};

export type DocsSection = {
  id: string;
  title: string;
  content: ReactNode;
};

export type DocsArticleSeo = {
  title: string;
  description: string;
};

export type DocsArticle = {
  slug: string;
  title: string;
  description: string;
  category: string;
  seo: DocsArticleSeo;
  sections: DocsSection[];
};
