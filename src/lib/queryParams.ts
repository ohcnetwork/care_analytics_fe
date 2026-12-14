import { useLocation, useRouter } from "@tanstack/react-router";
import { useCallback } from "react";

/**
 * Query string helpers on CARE's TanStack Router, in place of raviger's
 * `useQueryParams`. Mirrors care_fe `src/lib/router/queryParams.ts`: every
 * value read from the URL is a string, and writes go through the host router
 * (shared through federation) so CARE sees every change.
 */

/** Query string values, as read from the URL. */
export type QueryParam = Record<string, string>;

export interface SetQueryParamsOptions {
  /**
   * Replace the whole query string. `false` merges `query` into it and keeps
   * the hash.
   * @default true
   */
  overwrite?: boolean;
  /**
   * Replace the current history entry, not push a new one.
   * @default false
   */
  replace?: boolean;
}

export type SetQueryParams = (
  /** The values to write. `null` and `undefined` remove a key. */
  query: Record<string, unknown>,
  options?: SetQueryParamsOptions,
) => void;

function parseQuery(search: string): QueryParam {
  return Object.fromEntries(new URLSearchParams(search).entries());
}

function serializeQuery(query: Record<string, unknown>): string {
  return new URLSearchParams(
    Object.entries(query)
      .filter(([, value]) => value !== null && value !== undefined)
      .map(([key, value]) => [key, String(value)]),
  ).toString();
}

/** Reads and writes the query string of the current page. */
export function useQueryParams(): [QueryParam, SetQueryParams] {
  const router = useRouter();
  const searchStr = useLocation({ select: (location) => location.searchStr });

  const setQueryParams = useCallback<SetQueryParams>(
    (query, { overwrite = true, replace = false } = {}) => {
      // Merge with the latest URL, also before the page renders again.
      const location = router.history.location;
      const next = overwrite
        ? query
        : { ...parseQuery(location.search), ...query };
      const serialized = serializeQuery(next);
      let href = location.pathname;
      if (serialized) href += `?${serialized}`;
      if (!overwrite) href += location.hash;
      // Filters and pagination update this page: keep its scroll position.
      void router.navigate({ href, replace, resetScroll: false });
    },
    [router],
  );

  return [parseQuery(searchStr), setQueryParams];
}
