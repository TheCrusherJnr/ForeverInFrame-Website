// Emails Matthew a copy of every landing-page enquiry.
// Runs alongside the Make.com webhook (it doesn't replace it), so a lead still
// reaches the inbox if Make is off or broken.
//
// Setup (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY     required. From resend.com → API Keys.
//   LEAD_NOTIFY_TO     optional. Where to send. Default: matthew@foreverinframe.com.au
//   LEAD_NOTIFY_FROM   optional. Sender. Default: Resend's test sender, which can
//                      only email the address you signed up to Resend with. Once
//                      foreverinframe.com.au is verified in Resend, set it to e.g.
//                      "Forever In Frame <leads@foreverinframe.com.au>".

const DEFAULT_TO = "matthew@foreverinframe.com.au";
const DEFAULT_FROM = "Forever In Frame Leads <onboarding@resend.dev>";

type Lead = Record<string, unknown>;

const str = (v: unknown, max = 300): string =>
  typeof v === "string" ? v.trim().slice(0, max) : typeof v === "boolean" ? (v ? "Yes" : "No") : "";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Light protection against someone hammering the endpoint: 5 emails per IP per 10 minutes
// (per server instance; enough to stop casual abuse).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

function formatDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(`${iso}T12:00:00`);
  return d.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function buildEmail(lead: Lead) {
  const firstName = str(lead.firstName, 60);
  const partner = str(lead.partnerName, 60);
  const email = str(lead.email, 120);
  const phone = str(lead.phone, 30);
  const date = formatDate(str(lead.weddingDate, 10));
  const venue = str(lead.weddingLocation, 150);
  const message = str(lead.message, 3000);
  const consult = lead.consultation === true;

  const couple = partner ? `${firstName} & ${partner}` : firstName;
  const tel = phone.replace(/[^\d+]/g, "");

  // Where the lead came from (UTM tags on the ad link, then first-ever visit)
  const source = [str(lead.current_source), str(lead.current_medium)].filter((s) => s && s !== "(none)").join(" / ");
  const campaign = str(lead.current_campaign);
  const ad = str(lead.current_content);
  const firstCampaign = str(lead.first_campaign);
  const fromAd = !!str(lead.fbclid);

  const rows: [string, string][] = [
    ["Couple", esc(couple)],
    ["Email", email ? `<a href="mailto:${esc(email)}" style="color:#8B6F4E">${esc(email)}</a>` : "—"],
    ["Phone", phone ? `<a href="tel:${esc(tel)}" style="color:#8B6F4E">${esc(phone)}</a>` : "—"],
    ["Wedding date", esc(date || "—")],
    ["Venue", esc(venue || "—")],
    ["Wants a call ($200 off)", consult ? "Yes" : "No"],
  ];
  if (source) rows.push(["Source", esc(source)]);
  if (campaign && campaign !== "(none)") rows.push(["Campaign", esc(campaign)]);
  if (ad && ad !== "(none)") rows.push(["Ad", esc(ad)]);
  if (firstCampaign && firstCampaign !== "(none)" && firstCampaign !== campaign) rows.push(["First found you via", esc(firstCampaign)]);
  if (fromAd && !campaign) rows.push(["Ad click", "Facebook / Instagram ad"]);

  const rowHtml = rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 12px 10px 0;border-top:1px solid #E8DFD2;color:#6B5F54;width:150px;vertical-align:top;font-size:13px">${k}</td>` +
        `<td style="padding:10px 0;border-top:1px solid #E8DFD2;vertical-align:top">${v}</td></tr>`
    )
    .join("");

  const html =
    `<div style="font-family:Georgia,serif;background:#F3EDE4;padding:24px;color:#1A1715">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#FFF8EE;border:1px solid #C8B9A6">` +
    `<tr><td style="padding:28px 28px 6px;font-size:26px;line-height:1.2">New lead: <em style="color:#8B6F4E">${esc(couple || "someone")}</em></td></tr>` +
    `<tr><td style="padding:0 28px 18px;font-family:Arial,sans-serif;font-size:13px;color:#6B5F54">Hit reply to answer them directly.</td></tr>` +
    `<tr><td style="padding:0 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">${rowHtml}</table></td></tr>` +
    (message
      ? `<tr><td style="padding:20px 28px 0;font-family:Arial,sans-serif;font-size:13px;color:#6B5F54">Their message</td></tr>` +
        `<tr><td style="padding:8px 28px 0;font-size:17px;line-height:1.55">${esc(message).replace(/\n/g, "<br>")}</td></tr>`
      : "") +
    `<tr><td style="padding:24px 28px 28px;font-family:Arial,sans-serif;font-size:11px;color:#6B5F54">Sent from ${esc(str(lead.pageUrl, 300) || "lp.foreverinframe.com.au")}</td></tr>` +
    `</table></div>`;

  const text =
    `New lead: ${couple}\n\n` +
    rows.map(([k, v]) => `${k}: ${v.replace(/<[^>]+>/g, "")}`).join("\n") +
    (message ? `\n\nTheir message:\n${message}` : "");

  const subject = `New lead: ${couple || "website enquiry"}${date ? ` (${date})` : ""}`;
  return { subject, html, text, replyTo: email };
}

export async function POST(request: Request) {
  let lead: Lead;
  try {
    lead = await request.json();
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  if (!lead || typeof lead !== "object" || !str(lead.firstName) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(lead.email))) {
    return Response.json({ ok: false, error: "invalid" }, { status: 422 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return Response.json({ ok: false, error: "rate_limited" }, { status: 429 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("lead-notify: RESEND_API_KEY is not set, so no email was sent.");
    return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const { subject, html, text, replyTo } = buildEmail(lead);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.LEAD_NOTIFY_FROM || DEFAULT_FROM,
      to: (process.env.LEAD_NOTIFY_TO || DEFAULT_TO).split(",").map((s) => s.trim()).filter(Boolean),
      reply_to: replyTo || undefined,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    console.error("lead-notify: Resend error", res.status, await res.text().catch(() => ""));
    return Response.json({ ok: false, error: "send_failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}
