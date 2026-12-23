import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ArticlePagination } from "@/features/docs/components/ArticlePagination";
import { docsArticles } from "@/features/docs/content/docs-articles";

export const ArticlePage = () => {
  const { "*": slug } = useParams();
  const navigate = useNavigate();

  const articleIndex = docsArticles.findIndex((article) => article.slug === slug);

  if (articleIndex === -1) {
    return <Navigate to="/docs" replace />;
  }

  const article = docsArticles[articleIndex];
  const previousArticle = docsArticles[articleIndex - 1];
  const nextArticle = docsArticles[articleIndex + 1];

  return (
    <>
      <title>{article.seo.title}</title>
      <meta name="description" content={article.seo.description} />
      <meta property="og:title" content={article.seo.title} />
      <meta property="og:description" content={article.seo.description} />
      <meta property="og:type" content="article" />
      <meta name="twitter:card" content="summary" />

      <article className="@container">
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {article.title}
        </h1>

        <p className="mt-4 text-sm leading-7 text-muted-foreground">{article.description}</p>

        <div className="mt-10 space-y-10">
          {article.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <h2 className="text-lg font-semibold text-foreground">{section.title}</h2>

              <div className="text-sm docs-prose prose prose-neutral dark:prose-invert mt-3 max-w-none">
                {section.content}
              </div>
            </section>
          ))}
        </div>

        <ArticlePagination
          previousArticle={previousArticle}
          nextArticle={nextArticle}
          onNavigate={async (nextSlug) => {
            await navigate(`/docs/${nextSlug}`);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      </article>
    </>
  );
};
