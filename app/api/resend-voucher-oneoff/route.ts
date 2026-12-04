import { NextResponse } from "next/server";
import { Resend } from "resend";
import { env } from "~/env";
import { renderVoucherPdf, voucherPdfAssets } from "~/features/store/voucher-pdf";

// TEMPORARY one-off route to re-send a voucher PDF for an order that predates the automatic voucher
// email. Token-guarded; removed immediately after use. Do not keep.
export const runtime = "nodejs";

const TOKEN = "e648303e067437a0ea8c2de2ca2c94689631a11a6e604e61";
const NOTIFY_TO = "me@joephijwegen.com";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as {
    token?: string;
    to?: string;
    firstName?: string;
    code?: string;
    subject?: string;
    value?: number | null;
    issuedAt?: string;
  } | null;

  if (!body || body.token !== TOKEN) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  if (!env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Resend not configured." }, { status: 503 });
  }

  const { to, firstName, code, subject } = body;
  if (!to || !code || !subject) {
    return NextResponse.json({ error: "Missing to/code/subject." }, { status: 400 });
  }

  const issuedAt = body.issuedAt ? new Date(body.issuedAt) : new Date();
  const value = typeof body.value === "number" ? body.value : null;
  const intake = `${env.NEXT_PUBLIC_URL.replace(/\/$/, "")}/intake/workshop`;

  const assets = voucherPdfAssets(env.NEXT_PUBLIC_URL);
  const pdf = await renderVoucherPdf({ code, subject, value, issuedAt }, assets);

  const { data, error } = await new Resend(env.RESEND_API_KEY).emails.send({
    from: env.RESEND_EMAIL_FROM || "Joep Hijwegen <onboarding@resend.dev>",
    to,
    cc: NOTIFY_TO,
    replyTo: NOTIFY_TO,
    subject: "Your voucher — Joep Hijwegen",
    text: [
      firstName ? `Hi ${firstName},` : "Hi,",
      "",
      "Thank you — your voucher is attached as a PDF.",
      "",
      `• ${subject} — code ${code}`,
      "",
      "Each voucher has a unique code and is redeemable any time — it never expires. To book, just reply to this email with your code and I'll arrange a date and time that suits you. They also make a great gift: forward the PDF to whoever it's for.",
      "",
      "Before your workshop, please take a couple of minutes to fill in a short intake so I can tailor the day to you:",
      intake,
      "",
      "See you soon,",
      "Joep Hijwegen",
      "joephijwegen.com",
    ].join("\n"),
    attachments: [{ filename: `voucher-${code}.pdf`, content: pdf }],
  });

  if (error) {
    return NextResponse.json({ error }, { status: 502 });
  }
  return NextResponse.json({ ok: true, id: data?.id ?? null });
}
