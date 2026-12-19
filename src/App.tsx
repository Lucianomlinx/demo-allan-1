import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowLeftIcon } from "@/components/Icons";
import { EASE_EXPO } from "@/components/Motion";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Container } from "@/components/ui";
import { Link, RouterProvider, useRouter } from "@/lib/router";
import { whatsappUrlForProperty } from "@/lib/whatsapp";
import {
  isStorageKeyManaged,
  loadProperties,
  loadReviews,
  resetProperties,
  resetReviews,
  saveProperties,
  saveReviews,
  type SaveResult,
} from "@/lib/storage";
import { AdminPage, type AdminTab } from "@/pages/AdminPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { HomePage } from "@/pages/HomePage";
import { PrivacyPage } from "@/pages/PrivacyPage";
import { PropertyDetailPage } from "@/pages/PropertyDetailPage";
import type { Property } from "@/types/property";
import type { Review } from "@/types/review";

const ADMIN_TABS = new Set<AdminTab>([
  "imoveis",
  "informacoes",
  "avaliacoes",
  "midia",
  "pendencias",
]);

function resolveAdminTab(pathname: string): AdminTab {
  const segment = pathname.replace(/^\/admin\/?/, "").split("/")[0] as AdminTab;
  return ADMIN_TABS.has(segment) ? segment : "imoveis";
}

function AppShell() {
  const { location } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const [propertyStore, setPropertyStore] = useState(() => loadProperties());
  const [reviewStore, setReviewStore] = useState(() => loadReviews());

  // Mantém o site público sincronizado caso /admin esteja aberto em outra aba.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== null && !isStorageKeyManaged(event.key)) return;
      setPropertyStore(loadProperties());
      setReviewStore(loadReviews());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const handleSaveProperties = useCallback((next: Property[]): SaveResult => {
    const result = saveProperties(next);
    if (result.ok) {
      setPropertyStore({ items: next, fromLocalOverride: true });
    }
    return result;
  }, []);

  const handleSaveReviews = useCallback((next: Review[]): SaveResult => {
    const result = saveReviews(next);
    if (result.ok) {
      setReviewStore({ items: next });
    }
    return result;
  }, []);

  const handleRestoreBackup = useCallback(
    (nextProperties: Property[], nextReviews: Review[]): SaveResult => {
      const propResult = saveProperties(nextProperties);
      if (!propResult.ok) return propResult;
      const revResult = saveReviews(nextReviews);
      if (!revResult.ok) return revResult;
      setPropertyStore({ items: nextProperties, fromLocalOverride: true });
      setReviewStore({ items: nextReviews });
      return { ok: true };
    },
    [],
  );

  const handleResetDefaults = useCallback((alsoClearReviews: boolean) => {
    const defaults = resetProperties();
    setPropertyStore({ items: defaults, fromLocalOverride: false });
    if (alsoClearReviews) {
      setReviewStore({ items: resetReviews() });
    }
  }, []);

  const { pathname } = location;
  const isAdminRoute = pathname === "/admin" || pathname.startsWith("/admin/");
  const routeKey = isAdminRoute ? "/admin" : pathname;
  const activeProperty = pathname.startsWith("/imoveis/")
    ? propertyStore.items.find(
        (item) =>
          item.status === "publicado" &&
          item.slug === decodeURIComponent(pathname.slice("/imoveis/".length)),
      ) ?? null
    : null;
  const activePropertyHref = activeProperty
    ? whatsappUrlForProperty(activeProperty, "Gostaria de receber plantas e valores atualizados.")
    : undefined;
  const combinedWarning =
    [propertyStore.warning, reviewStore.warning].filter(Boolean).join(" ") || null;

  let content;
  if (pathname === "/") {
    content = <HomePage properties={propertyStore.items} reviews={reviewStore.items} />;
  } else if (pathname === "/imoveis") {
    content = <CatalogPage properties={propertyStore.items} reviews={reviewStore.items} />;
  } else if (pathname.startsWith("/imoveis/")) {
    const slug = decodeURIComponent(pathname.slice("/imoveis/".length));
    content = (
      <PropertyDetailPage
        slug={slug}
        properties={propertyStore.items}
        reviews={reviewStore.items}
      />
    );
  } else if (pathname === "/privacidade") {
    content = <PrivacyPage />;
  } else if (isAdminRoute) {
    content = (
      <AdminPage
        properties={propertyStore.items}
        reviews={reviewStore.items}
        fromLocalOverride={propertyStore.fromLocalOverride}
        storageNotice={combinedWarning}
        initialTab={resolveAdminTab(pathname)}
        onSaveProperties={handleSaveProperties}
        onSaveReviews={handleSaveReviews}
        onRestoreBackup={handleRestoreBackup}
        onResetDefaults={handleResetDefaults}
      />
    );
  } else {
    content = (
      <section className="bg-background py-20">
        <Container className="max-w-xl text-center">
          <p className="caption-label text-accent-ink">Endereço não encontrado</p>
          <h1 className="mt-3 font-display text-[2.25rem] leading-tight font-semibold text-primary">
            Esta página não existe.
          </h1>
          <p className="mt-3 text-[1rem] leading-[1.65] text-text-muted">
            Confira o endereço digitado ou volte para a página inicial.
          </p>
          <Link to="/" className="btn-primary mt-7">
            <ArrowLeftIcon className="h-4 w-4" />
            Ir para o início
          </Link>
        </Container>
      </section>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-dark font-sans text-text-primary">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-primary focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-white"
      >
        Ir para o conteúdo
      </a>

      <Header menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />

      <main id="conteudo" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: EASE_EXPO }}
          >
            {content}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer hasMobileBar={!isAdminRoute} />
      <WhatsAppFloat
        hidden={menuOpen || isAdminRoute}
        href={activePropertyHref}
        label={activeProperty ? "Receber plantas e valores" : "Falar com Allan no WhatsApp"}
      />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <RouterProvider>
        <AppShell />
      </RouterProvider>
    </MotionConfig>
  );
}
