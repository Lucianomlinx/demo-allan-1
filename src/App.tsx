import { useCallback, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { ArrowLeftIcon } from "@/components/Icons";
import { EASE_EXPO } from "@/components/Motion";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";
import { Container } from "@/components/ui";
import { Link, RouterProvider, useRouter } from "@/lib/router";
import { loadProperties, loadReviews, resetProperties, resetReviews, saveProperties, saveReviews } from "@/lib/storage";
import { AdminPage } from "@/pages/AdminPage";
import { CatalogPage } from "@/pages/CatalogPage";
import { HomePage } from "@/pages/HomePage";
import { PrivacyPage } from "@/pages/PrivacyPage";
import { PropertyDetailPage } from "@/pages/PropertyDetailPage";
import type { Property } from "@/types/property";
import type { Review } from "@/types/review";

function AppShell() {
  const { location } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const [store, setStore] = useState(() => loadProperties());
  const [reviewStore, setReviewStore] = useState(() => loadReviews());

  const handleSaveAll = useCallback((next: Property[]) => {
    const result = saveProperties(next);
    if (result.ok) {
      setStore({ items: next, fromLocalOverride: true });
    }
    return result;
  }, []);

  const handleResetDefaults = useCallback(() => {
    const defaults = resetProperties();
    setStore({ items: defaults, fromLocalOverride: false });
    const result = resetReviews();
    if (result.ok) setReviewStore({ items: [] });
    return result;
  }, []);

  const handleSaveReviews = useCallback((next: Review[]) => {
    const result = saveReviews(next);
    if (result.ok) setReviewStore({ items: next });
    return result;
  }, []);

  const handleDeletePropertyReviews = useCallback((propertyId: string) => {
    const next = reviewStore.items.filter((review) => review.propertyId !== propertyId);
    return handleSaveReviews(next);
  }, [reviewStore.items, handleSaveReviews]);

  const { pathname } = location;
  const isAdminRoute = pathname === "/admin";

  let content;
  if (pathname === "/") {
    content = <HomePage properties={store.items} reviews={reviewStore.items} />;
  } else if (pathname === "/imoveis") {
    content = <CatalogPage properties={store.items} />;
  } else if (pathname.startsWith("/imoveis/")) {
    const slug = decodeURIComponent(pathname.slice("/imoveis/".length));
    content = <PropertyDetailPage slug={slug} properties={store.items} reviews={reviewStore.items} />;
  } else if (pathname === "/privacidade") {
    content = <PrivacyPage />;
  } else if (isAdminRoute) {
    content = (
      <AdminPage
        properties={store.items}
        reviews={reviewStore.items}
        fromLocalOverride={store.fromLocalOverride}
        storageNotice={store.warning ?? reviewStore.warning ?? null}
        onSaveAll={handleSaveAll}
        onSaveReviews={handleSaveReviews}
        onDeletePropertyReviews={handleDeletePropertyReviews}
        onResetDefaults={handleResetDefaults}
      />
    );
  } else {
    content = (
      <section className="bg-cream py-20">
        <Container className="max-w-xl text-center">
          <p className="text-[0.7rem] font-medium tracking-[0.2em] text-clay-deep uppercase">
            Endereço não encontrado
          </p>
          <h1 className="mt-3 font-display text-[2.4rem] leading-tight text-forest">
            Esta página não existe.
          </h1>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Confira o endereço digitado ou volte para a página inicial.
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-forest px-6 py-3 text-[0.9rem] font-medium text-cream transition hover:bg-forest-deep"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Ir para o início
          </Link>
        </Container>
      </section>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-cream font-sans text-ink">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-full focus:bg-forest focus:px-5 focus:py-3 focus:text-sm focus:text-cream"
      >
        Ir para o conteúdo
      </a>

      <Header menuOpen={menuOpen} onMenuOpenChange={setMenuOpen} />

      <main id="conteudo" className="flex-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_EXPO }}
          >
            {content}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <WhatsAppFloat hidden={menuOpen || isAdminRoute} />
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
