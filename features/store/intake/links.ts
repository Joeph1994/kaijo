import { SERVICE_ID_PREFIX, VOUCHER_ID_PREFIX } from "../services";

/**
 * Post-booking intake forms. After a workshop or portfolio-review purchase the buyer is pointed at a
 * short intake so Joep can prepare; the same links are shareable by hand for people who bought a
 * voucher elsewhere, were gifted one, or booked another way.
 */
export type IntakeKind = "workshop" | "review";

/** Stable, unlisted routes. Static segments so they win over the `[[...uri]]` CMS catch-all. */
export const INTAKE_PATHS: Record<IntakeKind, string> = {
  workshop: "/intake/workshop",
  review: "/intake/portfolio-review",
};

/** Absolute URL for an intake form, for emails and manual sharing. */
export function intakeUrl(kind: IntakeKind, baseUrl: string): string {
  return `${baseUrl.replace(/\/$/, "")}${INTAKE_PATHS[kind]}`;
}

/**
 * Which intake (if any) a purchased service/voucher sku calls for. Books, prints, custom amounts and
 * anything unrecognised get none — Joep can always send a link by hand. The full day
 * (`…-workshop-…-portfolio-review`) counts as a workshop because it matches `workshop` first.
 */
export function classifyIntake(sku: string): IntakeKind | null {
  if (!sku) {
    return null;
  }
  const isService = sku.startsWith(SERVICE_ID_PREFIX);
  const isVoucher = sku.startsWith(VOUCHER_ID_PREFIX);
  if (!isService && !isVoucher) {
    return null;
  }
  const slug = (isVoucher ? sku.slice(VOUCHER_ID_PREFIX.length) : sku.slice(SERVICE_ID_PREFIX.length)).toLowerCase();
  if (slug.startsWith("custom")) {
    return null;
  }
  if (/workshop|editing|masterclass|grading|colou?r/.test(slug)) {
    return "workshop";
  }
  if (/portfolio|review/.test(slug)) {
    return "review";
  }
  return null;
}

/** The distinct intakes an order needs, in a stable order (workshop before review). */
export function intakeKindsForCart(skus: string[]): IntakeKind[] {
  const kinds = new Set<IntakeKind>();
  for (const sku of skus) {
    const kind = classifyIntake(sku);
    if (kind) {
      kinds.add(kind);
    }
  }
  return (["workshop", "review"] as const).filter((kind) => kinds.has(kind));
}
