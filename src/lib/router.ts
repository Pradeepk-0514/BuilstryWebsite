import type { Lang, PageKind, RouteState } from "../types/site";

export function parseRoute(pathname: string, hash = ""): RouteState {
  const clean = pathname.endsWith("/") || pathname === "/" ? pathname : `${pathname}/`;

  if (clean === "/") {
    return { pathname: "/", hash, lang: "en", page: "home", isEnAlias: false };
  }
  if (clean === "/en/") {
    return { pathname: "/en/", hash, lang: "en", page: "home", isEnAlias: true };
  }
  if (clean === "/lv/") {
    return { pathname: "/lv/", hash, lang: "lv", page: "home", isEnAlias: false };
  }
  if (clean === "/contacts/") {
    return { pathname: "/contacts/", hash, lang: "en", page: "contacts", isEnAlias: false };
  }
  if (clean === "/lv/contacts/") {
    return { pathname: "/lv/contacts/", hash, lang: "lv", page: "contacts", isEnAlias: false };
  }
  if (clean === "/request-an-audit/") {
    return { pathname: "/request-an-audit/", hash, lang: "en", page: "audit", isEnAlias: false };
  }
  if (clean === "/lv/request-an-audit/") {
    return { pathname: "/lv/request-an-audit/", hash, lang: "lv", page: "audit", isEnAlias: false };
  }
  if (clean === "/cookies/") {
    return { pathname: "/cookies/", hash, lang: "en", page: "cookies", isEnAlias: false };
  }
  if (clean === "/lv/cookies/") {
    return { pathname: "/lv/cookies/", hash, lang: "lv", page: "cookies", isEnAlias: false };
  }

  const lang: Lang = clean.startsWith("/lv/") ? "lv" : "en";
  return { pathname: clean, hash, lang, page: "not-found", isEnAlias: false };
}

export function buildRoute(page: Exclude<PageKind, "not-found">, lang: Lang): string {
  const prefix = lang === "lv" ? "/lv" : "";
  switch (page) {
    case "home":
      return lang === "lv" ? "/lv/" : "/";
    case "contacts":
      return `${prefix}/contacts/`;
    case "audit":
      return `${prefix}/request-an-audit/`;
    case "cookies":
      return `${prefix}/cookies/`;
  }
}

/**
 * Fixes the live-site `/en/` -> `/lv/en/` 404 bug by mapping PageKind cleanly between languages.
 */
export function getSwitchLangPath(route: RouteState, targetLang: Lang): string {
  if (route.page === "not-found") {
    return targetLang === "lv" ? "/lv/" : "/";
  }
  return buildRoute(route.page, targetLang);
}

export function setLanguageCookie(lang: Lang): void {
  const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toUTCString();
  const val = lang === "lv" ? "lv" : "";
  document.cookie = `ordix_lang=${val};expires=${expires};path=/;SameSite=Lax`;
}
