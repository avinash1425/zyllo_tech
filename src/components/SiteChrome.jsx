import { Suspense, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { ROUTE_ROOT_ATTR, getPrerenderSnapshot, clearPrerenderSnapshot } from "@/lib/prerender";
import PageLoader from "@/components/PageLoader";
import { usePathname } from "@/lib/nx/navigation";
import { useAuth } from "@/lib/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageTransition from "@/components/PageTransition";
import PageFade from "@/components/PageFade";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import ScrollToTop from "@/components/ScrollToTop";
import CookieConsent from "@/components/CookieConsent";

// First load only: the prerendered page itself (see src/lib/prerender.js),
// identical to the page, so nothing flashes while the route chunk loads.
// Falls back to the loader in dev, on unknown URLs and on later navigations.
function RouteFallback() {
  const html = getPrerenderSnapshot();
  if (!html) return <PageLoader fullHeight />;
  return <div className="contents" dangerouslySetInnerHTML={{ __html: html }} />;
}

// Inside the Suspense boundary, so it runs once the first page has committed;
// after that the snapshot must never show again.
function SnapshotGuard() {
  useEffect(() => {
    clearPrerenderSnapshot();
  }, []);
  return null;
}

export default function SiteChrome() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  const isLogin = pathname === "/login";

  if (isAdmin) {
    return <Outlet />;
  }

  return (
    <>
      <PageTransition />
      {!isLogin && <Header user={user} />}
      <main className="flex-1">
        <PageFade>
          {/* Header/footer stay mounted while a page chunk loads; only this area shows the
              loader. It fills the viewport so the footer waits below the fold instead of
              being visible and then pushed down when the page arrives (layout shift). */}
          {/* data-route-root marks the page region (with its path) that
              main.jsx copies from the prerendered HTML. */}
          <div className="contents" {...{ [ROUTE_ROOT_ATTR]: pathname }}>
            <Suspense fallback={<RouteFallback />}>
              <SnapshotGuard />
              <Outlet />
            </Suspense>
          </div>
        </PageFade>
      </main>
      {!isLogin && <Footer />}
      <FloatingWhatsApp />
      <ScrollToTop />
      <CookieConsent />
    </>
  );
}
