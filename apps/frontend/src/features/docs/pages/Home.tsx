import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { docsNavigation } from "@/features/docs/content/docs-navigation";

export const Home = () => {
  return (
    <article className="@container">
      <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
        Investigate incidents with evidence.
      </h1>

      <p className="mt-5 max-w-2xl text-xs leading-7 text-muted-foreground">
        Learn how to use Causolve to coordinate incident response, evaluate competing hypotheses,
        and authorize safer remediation.
      </p>

      <div className="mt-10 grid gap-4 @[450px]:grid-cols-2">
        {docsNavigation.map((item) => (
          <Link
            key={item.slug}
            to={`/docs/${item.slug}`}
            className="flex flex-col group rounded-lg border border-border bg-surface p-5 transition-colors hover:border-primary/50 hover:bg-surface-raised"
          >
            <h2 className="font-medium text-foreground text-base">{item.title}</h2>

            {item.description && (
              <p className="grow mt-2 text-xs leading-6 text-muted-foreground">
                {item.description}
              </p>
            )}

            <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-primary">
              Read guide
              <ArrowRight
                className="size-3 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </div>
    </article>
  );
};
