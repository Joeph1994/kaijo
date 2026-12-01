import type { Metadata } from "next";
import { seo } from "~/features/site/seo/utils";
import { SiteShell } from "~/features/site/site-shell";
import { WORKSHOP_INTAKE } from "~/features/store/intake/config";
import { IntakePage } from "~/features/store/intake/intake-page";

// Unlisted — reachable by the link sent after booking, never indexed.
export async function generateMetadata(): Promise<Metadata> {
  return await seo({ title: "Workshop intake", robots: "noindex, nofollow" });
}

export default function WorkshopIntakeRoute() {
  return (
    <SiteShell>
      <IntakePage config={WORKSHOP_INTAKE} />
    </SiteShell>
  );
}
