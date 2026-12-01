import type { Metadata } from "next";
import { seo } from "~/features/site/seo/utils";
import { SiteShell } from "~/features/site/site-shell";
import { REVIEW_INTAKE } from "~/features/store/intake/config";
import { IntakePage } from "~/features/store/intake/intake-page";

// Unlisted — reachable by the link sent after booking, never indexed.
export async function generateMetadata(): Promise<Metadata> {
  return await seo({ title: "Portfolio review intake", robots: "noindex, nofollow" });
}

export default function PortfolioReviewIntakeRoute() {
  return (
    <SiteShell>
      <IntakePage config={REVIEW_INTAKE} />
    </SiteShell>
  );
}
