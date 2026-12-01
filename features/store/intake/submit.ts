import { Resend } from "resend";
import { env } from "~/env";
import { recordIntake } from "~/features/sanity/record-intake";
import { INTAKE_CONFIGS } from "./config";
import type { IntakeKind } from "./links";

/** Intakes are always delivered here — never trust a client-supplied recipient. */
const INTAKE_TO = "me@joephijwegen.com";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

type IntakeResult = { ok: true } | { ok: false; status: number; error: string };

/**
 * Validate and deliver an intake submission: email Joep (reply-to the sender) and log it in Studio.
 * There is no auto-reply to the sender — the form's own success message confirms receipt.
 */
export async function handleIntake(kind: IntakeKind, payload: unknown): Promise<IntakeResult> {
  const body = (payload ?? {}) as { company?: unknown; answers?: unknown };
  const answers = (body.answers && typeof body.answers === "object" ? body.answers : {}) as Record<string, unknown>;

  // Silently accept honeypot hits so bots get no signal.
  if (typeof body.company === "string" && body.company.trim()) {
    return { ok: true };
  }

  const config = INTAKE_CONFIGS[kind];
  const value = (name: string) => (typeof answers[name] === "string" ? (answers[name] as string).trim() : "");

  const name = value("name").slice(0, 200);
  const email = value("email").slice(0, 254);
  if (!name || !email || !EMAIL_RE.test(email)) {
    return { ok: false, status: 400, error: "Please add your name and a valid email, then try again." };
  }

  // Build a readable Q&A block from the config labels — skips the honeypot, note blocks, and the
  // name/email already shown in the header.
  const details = config.fields
    .filter((field) => field.type !== "note" && field.name !== "name" && field.name !== "email")
    .map((field) => {
      const answer = value(field.name);
      return answer ? `${field.label}:\n${answer}` : null;
    })
    .filter((line): line is string => line !== null)
    .join("\n\n");

  if (!env.RESEND_API_KEY) {
    console.error("Intake: RESEND_API_KEY is not set.");
    return { ok: false, status: 503, error: "Intake is temporarily unavailable. Please email me instead." };
  }

  const subject = `${kind === "review" ? "Portfolio review" : "Workshop"} intake — ${name}`;
  const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.RESEND_EMAIL_FROM || "Intake <onboarding@resend.dev>",
    to: INTAKE_TO,
    replyTo: email,
    subject,
    text: [subject, `From: ${name} <${email}>`, "", details || "(no further details provided)"].join("\n"),
  });

  if (error) {
    console.error("Intake: Resend error", error);
    return { ok: false, status: 502, error: "Something went wrong sending your intake. Please try again." };
  }

  await recordIntake({ kind, name, email, details });

  return { ok: true };
}
