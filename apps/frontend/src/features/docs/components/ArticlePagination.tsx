import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DocsArticle } from "../docs.types";

type ArticlePaginationProps = {
  previousArticle?: DocsArticle;
  nextArticle?: DocsArticle;
  onNavigate: (slug: string) => void;
};

export const ArticlePagination = ({
  previousArticle,
  nextArticle,
  onNavigate,
}: ArticlePaginationProps) => {
  return (
    <nav
      aria-label="Documentation pagination"
      className="mt-16 flex flex-col @[440px]:flex-row @[440px]:items-center @[440px]:justify-between gap-4 border-t border-border pt-6"
    >
      <Button
        type="button"
        variant="subtle"
        className="h-auto min-h-16 w-full @[440px]:max-w-64 justify-start px-4 py-3 text-left"
        disabled={!previousArticle}
        onClick={() => {
          if (previousArticle) {
            onNavigate(previousArticle.slug);
          }
        }}
        aria-label={
          previousArticle
            ? `Go to previous article: ${previousArticle.title}`
            : "No previous article"
        }
      >
        <ArrowLeft aria-hidden="true" />

        <span className="flex min-w-0 flex-col items-start">
          <span className="text-xs text-muted-foreground">Previous</span>

          <span className="truncate text-xs">{previousArticle?.title ?? ""}</span>
        </span>
      </Button>

      <Button
        type="button"
        variant="subtle"
        className="h-auto min-h-16 w-full @[440px]:max-w-64 justify-end px-4 py-3 text-right"
        disabled={!nextArticle}
        onClick={() => {
          if (nextArticle) {
            onNavigate(nextArticle.slug);
          }
        }}
        aria-label={nextArticle ? `Go to next article: ${nextArticle.title}` : "No next article"}
      >
        <span className="flex min-w-0 flex-col items-end">
          <span className="text-xs text-muted-foreground">Next</span>

          <span className="truncate text-xs">{nextArticle?.title ?? ""}</span>
        </span>

        <ArrowRight aria-hidden="true" />
      </Button>
    </nav>
  );
};
