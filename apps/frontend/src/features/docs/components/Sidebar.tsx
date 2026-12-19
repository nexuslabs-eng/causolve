import { ChevronDown } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { useLocation, useNavigate, NavLink } from "react-router-dom";
import { docsNavigation } from "@/features/docs/content/docs-navigation";
import { cn } from "@/lib/utils";

type SidebarProps = {
  onNavigate?: () => void;
};

export const Sidebar = ({ onNavigate }: SidebarProps) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const baseId = useId();

  const firstExpandableSection = docsNavigation.find((item) => item.children?.length)?.slug ?? null;

  const activeExpandableSection =
    docsNavigation.find(
      (item) => item.children?.length && pathname.startsWith(`/docs/${item.slug}`),
    )?.slug ?? null;

  const [openSection, setOpenSection] = useState<string | null>(
    activeExpandableSection ?? firstExpandableSection,
  );

  useEffect(() => {
    if (activeExpandableSection) {
      setOpenSection(activeExpandableSection);
    }
  }, [activeExpandableSection]);

  const toggleSection = (slug: string) => {
    setOpenSection((current) => (current === slug ? null : slug));
  };

  const handleTopicClick = async (slug: string) => {
    toggleSection(slug);
    await navigate(`/docs/${slug}`);
  };

  return (
    <nav aria-label="Documentation navigation" className="space-y-1">
      {docsNavigation.map((item, index) => {
        const hasChildren = Boolean(item.children?.length);

        if (!hasChildren) {
          return (
            <NavLink
              key={item.slug}
              to={`/docs/${item.slug}`}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "block rounded-md px-3 py-2 text-xs transition-colors",
                  isActive
                    ? "bg-primary/10 font-medium text-primary"
                    : "text-foreground hover:bg-surface-raised",
                )
              }
            >
              {item.title}
            </NavLink>
          );
        }

        const isOpen = openSection === item.slug;
        const sectionId = `${baseId}-section-${index}`;

        return (
          <div key={item.slug} className="space-y-1">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={sectionId}
              onClick={() => handleTopicClick(item.slug)}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition-colors cursor-pointer",
                isOpen
                  ? "bg-surface-raised font-medium text-primary"
                  : "text-foreground hover:bg-surface-raised",
              )}
            >
              <span>{item.title}</span>

              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform",
                  isOpen && "rotate-180 text-primary",
                )}
              />
            </button>

            {isOpen && (
              <div id={sectionId} className="ml-3 space-y-1 border-l border-border pl-3">
                {item.children?.map((child) => (
                  <NavLink
                    key={child.slug}
                    to={`/docs/${child.slug}`}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "block rounded-md px-3 py-1.5 text-xs transition-colors",
                        isActive
                          ? "bg-primary/10 font-medium text-primary"
                          : "text-muted-foreground hover:bg-surface-raised hover:text-foreground",
                      )
                    }
                  >
                    {child.title}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );
};
