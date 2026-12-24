import { getSiteUrl } from "@/lib/site";

/** One 301 rule managed in /admin/redirects. `from` is a path, `to` a path or https URL. */
export type RedirectRule = { from: string; to: string; active: boolean };

const RESERVED = /^\/(admin|api|_next)(\/|$)/i;

export function normalizeRedirectPath(value: string): string {
  let path = value.trim();
  const site = getSiteUrl();
  for (const origin of [site, site.replace("://", "://www.")]) {
    if (path === origin) path = "/";
    else if (path.startsWith(`${origin}/`)) path = path.slice(origin.length);
  }
  return path.length > 1 ? path.replace(/\/+$/, "") || "/" : path;
}

/** Validates the whole list, so a typo can neither loop nor lock anyone out of /admin. */
export function parseRedirectRules(input: unknown): RedirectRule[] {
  if (!Array.isArray(input)) throw new Error("Expected a list of redirects");
  const rules = input
    .map((item) => {
      const raw = (item ?? {}) as Partial<RedirectRule>;
      return {
        from: normalizeRedirectPath(String(raw.from ?? "")),
        to: normalizeRedirectPath(String(raw.to ?? "")),
        active: raw.active !== false,
      };
    })
    .filter((rule) => rule.from || rule.to);

  const seen = new Set<string>();
  for (const { from, to } of rules) {
    if (!/^\/[^/\s?#][^\s?#]*$/.test(from)) {
      throw new Error(`"${from}": the old address must be a path such as /sv/old-page`);
    }
    if (RESERVED.test(from)) throw new Error(`"${from}" is used by the system and cannot be redirected`);
    if (!/^\/(?!\/)\S*$/.test(to) && !/^https:\/\/\S+$/.test(to)) {
      throw new Error(`"${to}": the new address must be a path such as /sv/catalog or start with https://`);
    }
    if (seen.has(from)) throw new Error(`"${from}" is listed twice`);
    seen.add(from);
  }
  const active = new Set(rules.filter((r) => r.active).map((r) => r.from));
  for (const rule of rules) {
    const target = normalizeRedirectPath(rule.to.split(/[?#]/)[0]);
    if (rule.active && active.has(target)) {
      throw new Error(`"${rule.from}" leads to "${target}", which is itself redirected. Point it straight at the final page`);
    }
  }
  return rules;
}

/** Target URL for a request, keeping its query string (utm, gclid) unless the rule sets the same key. */
export function resolveRedirect(
  rules: RedirectRule[],
  pathname: string,
  search: URLSearchParams,
): string | null {
  let path = pathname;
  try {
    path = decodeURI(pathname);
  } catch {
    // keep the raw path
  }
  path = normalizeRedirectPath(path);
  const rule = rules.find((r) => r.active && r.from === path);
  if (!rule) return null;
  const target = new URL(rule.to, getSiteUrl());
  for (const [key, value] of search) {
    if (!target.searchParams.has(key)) target.searchParams.append(key, value);
  }
  return target.toString();
}
