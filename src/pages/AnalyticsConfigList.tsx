import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Archive,
  ChartLineIcon,
  Pencil,
  PlusIcon,
  SearchIcon,
} from "lucide-react";
import { useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Frame,
  FrameFooter,
  FrameHeader,
  FramePanel,
} from "@/components/ui/frame";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import Page from "@/components/common/Page";
import { TableSkeleton } from "@/components/common/SkeletonLoading";

import useFilters from "@/hooks/useFilters";

import { query, request } from "@/lib/requests";
import { AnalyticsConfigRead } from "@/types/analyticsConfig";
import analyticsConfigApi from "@/types/analyticsConfigApi";

interface ConfigListProps {
  configs: AnalyticsConfigRead[];
  onEdit: (id: string) => void;
  onArchive: (id: string) => void;
}

function ConfigActions({
  config,
  onEdit,
  onArchive,
}: { config: AnalyticsConfigRead } & Omit<ConfigListProps, "configs">) {
  const { t } = useTranslation();
  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={() => onEdit(config.id)}>
        <Pencil data-icon="inline-start" aria-hidden="true" />
        {t("edit")}
      </Button>
      <Button variant="outline" size="sm" onClick={() => onArchive(config.id)}>
        <Archive data-icon="inline-start" aria-hidden="true" />
        {t("archive")}
      </Button>
    </div>
  );
}

// Below `md` the table becomes a stacked list inside the same panel.
function ConfigRows({ configs, onEdit, onArchive }: ConfigListProps) {
  const { t } = useTranslation();
  return (
    <ul className="divide-y md:hidden">
      {configs.map((config) => (
        <li key={config.id} className="space-y-3 p-4">
          <p className="font-semibold text-foreground">{config.name}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">{t("handler")}</p>
              <Badge variant="outline">{config.handler}</Badge>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">
                {t("context_type")}
              </p>
              <Badge variant="outline">{config.context_type}</Badge>
            </div>
          </div>
          {config.description && (
            <p className="text-sm text-muted-foreground line-clamp-3 break-words">
              {config.description}
            </p>
          )}
          <ConfigActions
            config={config}
            onEdit={onEdit}
            onArchive={onArchive}
          />
        </li>
      ))}
    </ul>
  );
}

function ConfigTable({ configs, onEdit, onArchive }: ConfigListProps) {
  const { t } = useTranslation();
  return (
    <div className="hidden md:block">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="px-4">{t("name")}</TableHead>
            <TableHead className="px-4">{t("handler")}</TableHead>
            <TableHead className="px-4">{t("context_type")}</TableHead>
            <TableHead className="px-4">{t("description")}</TableHead>
            <TableHead className="px-4">{t("actions")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {configs.map((config) => (
            <TableRow key={config.id}>
              <TableCell className="px-4 py-3 font-medium">
                {config.name}
              </TableCell>
              <TableCell className="px-4 py-3">
                <Badge variant="outline">{config.handler}</Badge>
              </TableCell>
              <TableCell className="px-4 py-3">
                <Badge variant="outline">{config.context_type}</Badge>
              </TableCell>
              <TableCell className="px-4 py-3">
                <div className="max-w-md truncate text-muted-foreground">
                  {config.description || "-"}
                </div>
              </TableCell>
              <TableCell className="px-4 py-3">
                <ConfigActions
                  config={config}
                  onEdit={onEdit}
                  onArchive={onArchive}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function AnalyticsConfigList() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [configToArchive, setConfigToArchive] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const { qParams, updateQuery, Pagination, resultsPerPage } = useFilters({
    limit: 15,
    disableCache: true,
  });

  const { data: response, isLoading } = useQuery({
    queryKey: ["analyticsConfig", qParams],
    queryFn: query.debounced(analyticsConfigApi.listAnalytics, {
      queryParams: {
        limit: resultsPerPage,
        offset: (Number(qParams.page ?? 1) - 1) * resultsPerPage,
        name: qParams.name,
      },
    }),
  });

  const archiveMutation = useMutation({
    mutationFn: (analyticsConfigId: string) =>
      request(analyticsConfigApi.archiveAnalyticsConfig, {
        pathParams: { analyticsConfigId },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["analyticsConfig"] });
      setConfigToArchive(null);
    },
  });

  const configs = response?.results || [];

  const handleEdit = (id: string) => {
    navigate({ to: `/admin/analytics_config/${id}/edit` });
  };

  const handleArchive = (id: string) => {
    const config = configs.find((c) => c.id === id);
    if (config) {
      setConfigToArchive({ id: config.id, name: config.name });
    }
  };

  const confirmArchive = () => {
    if (configToArchive) {
      archiveMutation.mutate(configToArchive.id);
    }
  };

  const handleCreate = () => {
    navigate({ to: "/admin/analytics_config/create" });
  };

  return (
    <Page title={t("analytics_config")} hideTitleOnPage>
      <div className="@container container mx-auto min-w-0 space-y-4 py-6">
        <div>
          <h1 className="text-2xl font-bold">{t("analytics_config")}</h1>
          <p className="text-muted-foreground">
            {t("manage_and_view_analytics_configs")}
          </p>
        </div>

        <Frame stacked>
          <FrameHeader className="gap-3 @min-[30rem]:flex-row @min-[30rem]:flex-wrap @min-[30rem]:items-center">
            <InputGroup className="min-w-0 bg-background @min-[30rem]:w-auto @min-[30rem]:max-w-sm @min-[30rem]:flex-[1_1_12rem]">
              <InputGroupInput
                aria-label={t("search_analytics_configs")}
                placeholder={t("search_analytics_configs")}
                value={qParams.name || ""}
                onChange={(e) =>
                  updateQuery({ name: e.target.value || undefined })
                }
              />
              <InputGroupAddon>
                <SearchIcon aria-hidden="true" />
              </InputGroupAddon>
            </InputGroup>

            <Button
              variant="secondary"
              className="w-full @min-[30rem]:ms-auto @min-[30rem]:w-auto @min-[30rem]:shrink-0"
              onClick={handleCreate}
            >
              <PlusIcon data-icon="inline-start" aria-hidden="true" />
              {t("create_analytics_config")}
            </Button>
          </FrameHeader>

          <FramePanel className="min-w-0 overflow-hidden p-0 **:data-[slot=table-container]:rounded-none **:data-[slot=table-container]:border-0">
            {isLoading ? (
              <div className="p-3">
                <TableSkeleton count={5} />
              </div>
            ) : configs.length ? (
              <>
                <ConfigTable
                  configs={configs}
                  onEdit={handleEdit}
                  onArchive={handleArchive}
                />
                <ConfigRows
                  configs={configs}
                  onEdit={handleEdit}
                  onArchive={handleArchive}
                />
              </>
            ) : (
              <EmptyState
                icon={<ChartLineIcon aria-hidden="true" />}
                title={t("no_analytics_configs_found")}
                description={t("adjust_analytics_config_filters")}
              />
            )}
          </FramePanel>

          {response && response.count > resultsPerPage && (
            <FrameFooter>
              <Pagination totalCount={response.count} noMargin />
            </FrameFooter>
          )}
        </Frame>
      </div>

      <AlertDialog
        open={!!configToArchive}
        onOpenChange={(open) => !open && setConfigToArchive(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("archive_analytics_config")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("archive_analytics_config_confirmation", {
                name: configToArchive?.name,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={confirmArchive} variant="destructive">
              {t("archive")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Page>
  );
}
