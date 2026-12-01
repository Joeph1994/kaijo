import { sanityEditClient } from "~/features/sanity/client";
import type { IntakeKind } from "~/features/store/intake/links";

/**
 * Record a post-booking intake as an `intake` document so it shows in Studio → Store → Intakes.
 * Non-fatal: the email is the primary delivery, so a Sanity write hiccup must never fail the intake.
 */
export async function recordIntake(input: { kind: IntakeKind; name: string; email: string; details: string }): Promise<void> {
  try {
    await sanityEditClient.create({
      _type: "intake",
      kind: input.kind,
      name: input.name,
      email: input.email,
      details: input.details,
      receivedAt: new Date().toISOString(),
      handled: false,
    });
  } catch (error) {
    console.error("recordIntake failed:", error);
  }
}
