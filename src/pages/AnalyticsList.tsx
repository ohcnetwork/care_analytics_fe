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
import Page from "@/components/common/Page";

import useFilters from "@/hooks/useFilters";

import { AnalyticsContextType } from "@/types/analyticsConfig";
import { useAnalyticsConfigList } from "@/lib/utils";

interface AnalyticsListProps {
  contextId: string;
  contextType: AnalyticsContextType;
}

export default function AnalyticsList({
  contextId,
  contextType,
}: AnalyticsListProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { qParams, updateQuery, Pagination, resultsPerPage } = useFilters({
    limit: 15,
    disableCache: true,
  });

  const { data: response, isLoading } = useAnalyticsConfigList({
    contextType,
    contextId,
    qParams,
    resultsPerPage,
  });

  const configs = response?.results || [];

  const handleView = (id: string) => {
    navigate({ to: `/${contextType}/${contextId}/analytics/${id}` });
  };

  return (
    <Page title={t("analytics")} hideTitleOnPage>
      <div className="@container container mx-auto min-w-0 space-y-4 py-6">
        <div>
          <h1 className="text-2xl font-bold">{t("analytics")}</h1>
          <p className="text-muted-foreground">
            {t("view_facility_analytics")}
          </p>
        </div>

        <InputGroup className="w-full min-w-0 bg-background sm:max-w-md">
          <InputGroupInput
            aria-label={t("search_analytics_configs")}
            placeholder={t("search_analytics_configs")}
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
            title={t("no_analytics_configs_found")}
            description={t("no_analytics_available_for_facility")}
          />
        )}

        {response && response.count > resultsPerPage && (
          <Pagination totalCount={response.count} />
        )}
      </div>
    </Page>
  );
}
