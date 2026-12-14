import { ArrowRightIcon } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

import { Card } from "@/components/ui/card";

import { CardGridSkeleton } from "@/components/common/SkeletonLoading";

import { AnalyticsConfigRead } from "@/types/analyticsConfig";

/**
 * Grid of dashboard cards. Columns follow the nearest `@container`, so the
 * grid also fits narrower tabs such as the organization page.
 */
export function AnalyticsCards({
  configs,
  isLoading,
  onView,
}: {
  configs: AnalyticsConfigRead[];
  isLoading: boolean;
  onView: (id: string) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-3">
      {isLoading ? (
        <CardGridSkeleton count={6} />
      ) : (
        configs.map((config) => (
          <Card
            key={config.id}
            className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md"
          >
            <button
              type="button"
              onClick={() => onView(config.id)}
              className="flex flex-1 flex-col gap-1 rounded-lg p-4 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
            >
              <p className="text-base font-semibold text-foreground">
                {config.name}
              </p>
              {config.description && (
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {config.description}
                </p>
              )}
              <span className="mt-auto flex items-center gap-1 pt-2 text-sm font-medium text-primary">
                {t("view_dashboard")}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </span>
            </button>
          </Card>
        ))
      )}
    </div>
  );
}
