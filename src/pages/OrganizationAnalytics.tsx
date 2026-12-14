import { useNavigate } from "@tanstack/react-router";
import { ChartLineIcon, SearchIcon } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

import { EmptyState } from "@/components/ui/empty-state";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

import { AnalyticsCards } from "@/components/common/AnalyticsCards";
import EntityBadge from "@/components/common/EntityBadge";

import useFilters from "@/hooks/useFilters";

import { ANALYTICS_SCOPE } from "@/lib/scope";
import { cn, useAnalyticsConfigList } from "@/lib/utils";
import { AnalyticsContextType } from "@/types/analyticsConfig";

export const OrganizationAnalytics = ({
  contextId,
  navOrganizationId,
}: {
  contextId: string;
  navOrganizationId?: string;
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { qParams, updateQuery, Pagination, resultsPerPage } = useFilters({
    limit: 15,
    disableCache: true,
  });

  const { data: response, isLoading } = useAnalyticsConfigList({
    contextType: AnalyticsContextType.organization,
    contextId: contextId,
    qParams,
    resultsPerPage,
  });

  const configs = response?.results || [];
  const totalCount = response?.count ?? 0;

  const handleView = (itemId: string) => {
    const baseUrl = navOrganizationId
      ? `/organization/${navOrganizationId}/children/${contextId}`
      : `/organization/${contextId}`;
    navigate({ to: `${baseUrl}/analytics/${itemId}` });
  };

  return (
    <div className={cn(ANALYTICS_SCOPE, "@container min-w-0 space-y-4")}>
      <EntityBadge
        title={t("analytics")}
        count={totalCount}
        isFetching={isLoading}
        customTranslation={t("analytics_count", { count: totalCount })}
      />

      <InputGroup className="w-full min-w-0 bg-background max-w-sm">
        <InputGroupInput
          aria-label={t("search_analytics")}
          placeholder={t("search_analytics")}
          value={qParams.name || ""}
          onChange={(e) => updateQuery({ name: e.target.value || undefined })}
        />
        <InputGroupAddon>
          <SearchIcon aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>

      {isLoading || configs.length ? (
        <AnalyticsCards
          configs={configs}
          isLoading={isLoading}
          onView={handleView}
        />
      ) : (
        <EmptyState
          icon={<ChartLineIcon aria-hidden="true" />}
          title={t("no_analytics_found")}
        />
      )}

      {totalCount > resultsPerPage && <Pagination totalCount={totalCount} />}
    </div>
  );
};
