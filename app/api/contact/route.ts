import arcjet, { detectBot, fixedWindow, shield } from "@arcjet/next";
import { Resend } from "resend";

// Protection for the contact form (set ARCJET_KEY in .env.local).
// Every rule is in LIVE mode: Arcjet's default is DRY_RUN, which only logs and blocks nothing.
const aj = process.env.ARCJET_KEY
  ? arcjet({
      key: process.env.ARCJET_KEY,
      rules: [
        shield({ mode: "LIVE" }), // blocks common attacks, such as injection attempts
        detectBot({ mode: "LIVE", allow: [] }), // blocks automated clients (real browsers pass)
        fixedWindow({ mode: "LIVE", window: "1h", max: 5 }), // 5 messages per hour per visitor
      ],
    })
  : null;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  if (aj) {
    const decision = await aj.protect(request);
    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        return Response.json({ error: "Too many messages. Please try again later." }, { status: 429 });
      }
      return Response.json({ error: "Request blocked." }, { status: 403 });
    }
  } else {
    console.warn("ARCJET_KEY is not set: the contact form has no rate limiting or bot protection.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;

  // hidden field: real visitors never see it, bots fill it in
  if (clean(data.website, 100)) return Response.json({ ok: true });

  const name = clean(data.name, 100).replace(/[\r\n]+/g, " ");
  const email = clean(data.email, 200);
  const message = clean(data.message, 5000);
  if (!name || !EMAIL_RE.test(email) || !message) {
    return Response.json(
      { error: "Please fill in your name, a valid email and a message." },
      { status: 400 },
    );
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to) {
    console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
    return Response.json({ error: "Email is not set up yet." }, { status: 500 });
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: "Portfolio <onboarding@resend.dev>",
    to: [to],
    replyTo: email, // pressing Reply in your inbox answers the visitor
    subject: `Portfolio message from ${name}`,
    text: `${message}\n\n${name} (${email})`, // plain text, so nothing a visitor types can run as HTML
  });
  if (error) {
    console.error("Resend error:", error);
    return Response.json({ error: "Could not send the message." }, { status: 502 });
  }

  return Response.json({ ok: true });
}