import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";
import {
  EMPTY_FILTERS,
  type PropertyCategory,
  type PropertyFilters,
  type PropertyPurpose,
  type PropertyRegion,
  type PropertySort,
  type PropertyType,
} from "@/types/property";

export type RouteLocation = {
  pathname: string;
  search: string;
  sectionId: string | null;
};

type RouterContextValue = {
  location: RouteLocation;
  navigate: (to: string, options?: { replace?: boolean }) => void;
};

const RouterContext = createContext<RouterContextValue | null>(null);

function parseTarget(raw: string): RouteLocation {
  let clean = raw.trim();
  if (clean.startsWith("#/")) {
    clean = clean.slice(1);
  } else if (clean.startsWith("#")) {
    return { pathname: "/", search: "", sectionId: clean.slice(1) || null };
  }

  if (!clean.startsWith("/")) {
    clean = `/${clean}`;
  }

  let sectionId: string | null = null;
  const hashIndex = clean.indexOf("#");
  if (hashIndex !== -1) {
    sectionId = clean.slice(hashIndex + 1) || null;
    clean = clean.slice(0, hashIndex);
  }

  let search = "";
  const queryIndex = clean.indexOf("?");
  if (queryIndex !== -1) {
    search = clean.slice(queryIndex);
    clean = clean.slice(0, queryIndex);
  }

  const pathname = clean.length > 1 ? clean.replace(/\/+$/, "") : "/";
  return { pathname, search, sectionId };
}

function readWindowLocation(): RouteLocation {
  const { hash, pathname, search } = window.location;
  if (hash.startsWith("#/")) {
    return parseTarget(hash);
  }
  if (pathname && pathname !== "/" && !pathname.endsWith(".html")) {
    const sectionId = hash && !hash.startsWith("#/") ? hash.slice(1) : null;
    return { pathname: pathname.replace(/\/+$/, "") || "/", search, sectionId };
  }
  if (hash && !hash.startsWith("#/")) {
    return { pathname: "/", search: "", sectionId: hash.slice(1) };
  }
  return { pathname: "/", search: "", sectionId: null };
}

function toHashHref(to: string): string {
  const parsed = parseTarget(to);
  if (parsed.pathname === "/" && !parsed.search && !parsed.sectionId) {
    return "#/";
  }
  return `#${parsed.pathname}${parsed.search}${parsed.sectionId ? `#${parsed.sectionId}` : ""}`;
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [location, setLocation] = useState<RouteLocation>(() => readWindowLocation());

  useEffect(() => {
    function handleChange() {
      setLocation(readWindowLocation());
    }

    window.addEventListener("hashchange", handleChange);
    window.addEventListener("popstate", handleChange);
    return () => {
      window.removeEventListener("hashchange", handleChange);
      window.removeEventListener("popstate", handleChange);
    };
  }, []);

  useEffect(() => {
    if (location.sectionId) {
      const targetId = location.sectionId;
      window.requestAnimationFrame(() => {
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [location.pathname, location.sectionId]);

  const navigate = useCallback((to: string, options?: { replace?: boolean }) => {
    const nextHash = toHashHref(to);
    const parsed = parseTarget(to);

    if (options?.replace) {
      try {
        window.history.replaceState(null, "", nextHash);
      } catch {
        window.location.hash = nextHash;
      }
      setLocation(parsed);
      return;
    }

    if (window.location.hash === nextHash) {
      setLocation(parsed);
      if (parsed.sectionId) {
        const element = document.getElementById(parsed.sectionId);
        element?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    window.location.hash = nextHash;
  }, []);

  const value = useMemo(() => ({ location, navigate }), [location, navigate]);

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useRouter deve ser usado dentro de RouterProvider.");
  }
  return context;
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
  replace?: boolean;
};

export function Link({ to, replace, onClick, children, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const href = toHashHref(to);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return;
    }
    event.preventDefault();
    navigate(to, { replace });
  }

  return (
    <a href={href} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}

const VALID_REGIONS = new Set(["recife-zona-sul", "recife-zona-norte", "litoral-sul-pe"]);
const VALID_TYPES = new Set(["apartamento", "cobertura", "casa-de-praia", "compacto", "comercial"]);
const VALID_PURPOSES = new Set(["morar", "investir", "segunda-residencia", "comercial"]);
const VALID_CATEGORIES = new Set([
  "lancamento",
  "alto-padrao",
  "beira-mar",
  "litoral-sul",
  "pronto",
  "compacto",
  "comercial",
]);
const VALID_RANGES = new Set(["ate-600", "600-1200", "1200-2000", "acima-2000", "consulta"]);
const VALID_BEDROOMS = new Set(["1", "2", "3", "4"]);
const VALID_SORTS = new Set(["destaques", "menor-valor", "maior-valor", "maior-area", "recentes"]);

export function parseCatalogFilters(search: string): PropertyFilters {
  const params = new URLSearchParams(search);
  const regiao = params.get("regiao") ?? "";
  const tipo = params.get("tipo") ?? "";
  const finalidade = params.get("finalidade") ?? "";
  const categoria = params.get("categoria") ?? "";
  const faixa = params.get("faixa") ?? "";
  const quartos = params.get("quartos") ?? "";
  const ordem = params.get("ordem") ?? "destaques";

  return {
    busca: params.get("busca") ?? "",
    regiao: VALID_REGIONS.has(regiao) ? (regiao as PropertyRegion) : "",
    tipo: VALID_TYPES.has(tipo) ? (tipo as PropertyType) : "",
    finalidade: VALID_PURPOSES.has(finalidade) ? (finalidade as PropertyPurpose) : "",
    categoria: VALID_CATEGORIES.has(categoria) ? (categoria as PropertyCategory) : "",
    faixa: VALID_RANGES.has(faixa) ? faixa : "",
    quartos: VALID_BEDROOMS.has(quartos) ? quartos : "",
    ordem: VALID_SORTS.has(ordem) ? (ordem as PropertySort) : "destaques",
  };
}

export function buildCatalogPath(partial: Partial<PropertyFilters>): string {
  const merged: PropertyFilters = { ...EMPTY_FILTERS, ...partial };
  const params = new URLSearchParams();

  if (merged.busca.trim()) params.set("busca", merged.busca.trim());
  if (merged.regiao) params.set("regiao", merged.regiao);
  if (merged.tipo) params.set("tipo", merged.tipo);
  if (merged.finalidade) params.set("finalidade", merged.finalidade);
  if (merged.categoria) params.set("categoria", merged.categoria);
  if (merged.faixa) params.set("faixa", merged.faixa);
  if (merged.quartos) params.set("quartos", merged.quartos);
  if (merged.ordem && merged.ordem !== "destaques") params.set("ordem", merged.ordem);

  const query = params.toString();
  return query ? `/imoveis?${query}` : "/imoveis";
}

export function buildPropertyPath(slug: string): string {
  return `/imoveis/${encodeURIComponent(slug)}`;
}

export function getShareableUrl(to: string): string {
  const base = window.location.href.split("#")[0];
  return `${base}${toHashHref(to)}`;
}
