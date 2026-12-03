// HVD Sugar — booking-interest submission endpoint (Vercel serverless function)
// Stores each submission as JSON in Vercel Blob under submissions/.
// If BLOB_READ_WRITE_TOKEN is not configured, still returns 200 { ok: true, stored: false }
// so the form never breaks.
// After storing, if the contact is an email address and BREVO_API_KEY +
// BREVO_SENDER_EMAIL are set, sends a welcome email via Brevo. Email failures
// never break the form — the endpoint still returns 200.

const { put } = require("@vercel/blob");

const SERVICES = ["Brazilian", "Full Legs", "Bikini Line", "Underarms", "Brows", "Not sure yet"];
const TIMINGS = ["Weekday", "Weekend"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendWelcomeEmail(submission) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  if (!apiKey || !senderEmail) return; // Email not configured — skip silently.
  if (!EMAIL_RE.test(submission.contact)) return; // Phone number, not an email.

  const firstName = submission.name.split(/\s+/)[0] || submission.name;
  const subject = "Welcome to HVD Sugar — you're on the list";

  const textContent = [
    `Hi ${firstName},`,
    "",
    "You're on the list. Thanks for joining the HVD Sugar booking list — your spot is saved.",
    "",
    `Service you picked: ${submission.service}`,
    `Preferred timing: ${submission.timing}`,
    "",
    "HVD Sugar is opening soon in Jacksonville, FL. We'll email you as soon as booking opens, with first dibs on appointments.",
    "",
    "Questions? Reply to this email or reach us at hello@hvdsugar.com.",
    "",
    "— HVD Sugar",
    "Jacksonville, FL · hvdsugar.com",
  ].join("\n");

  const htmlContent = `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#faf5ec;font-family:Arial,Helvetica,sans-serif;color:#1a1714;">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px;">
    <div style="border-top:6px solid #ff5a3c;padding-top:24px;">
      <p style="margin:0 0 8px;font-size:12px;letter-spacing:3px;color:#ff5a3c;font-weight:bold;">HVD SUGAR</p>
      <h1 style="margin:0 0 16px;font-size:32px;line-height:1.1;">You're on the list, ${escapeHtml(firstName)}.</h1>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#4a443c;">Thanks for joining the HVD Sugar booking list — your spot is saved.</p>
      <table style="width:100%;border-collapse:collapse;margin:0 0 20px;">
        <tr><td style="padding:10px 0;border-bottom:1px solid #e3d9c6;font-size:14px;color:#4a443c;">Service you picked</td><td style="padding:10px 0;border-bottom:1px solid #e3d9c6;font-size:14px;font-weight:bold;text-align:right;">${escapeHtml(submission.service)}</td></tr>
        <tr><td style="padding:10px 0;border-bottom:1px solid #e3d9c6;font-size:14px;color:#4a443c;">Preferred timing</td><td style="padding:10px 0;border-bottom:1px solid #e3d9c6;font-size:14px;font-weight:bold;text-align:right;">${escapeHtml(submission.timing)}</td></tr>
      </table>
      <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:#4a443c;">HVD Sugar is <strong style="color:#1a1714;">opening soon in Jacksonville, FL</strong>. We'll email you as soon as booking opens, with first dibs on appointments.</p>
      <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4a443c;">Questions? Reply to this email or reach us at <a href="mailto:hello@hvdsugar.com" style="color:#ff5a3c;">hello@hvdsugar.com</a>.</p>
      <p style="margin:0;font-size:12px;color:#4a443c;">HVD Sugar · Jacksonville, FL · <a href="https://hvdsugar.com" style="color:#4a443c;">hvdsugar.com</a></p>
    </div>
  </div>
</body>
</html>`;

  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "HVD Sugar", email: senderEmail },
      replyTo: { name: "HVD Sugar", email: senderEmail },
      to: [{ email: submission.contact, name: submission.name }],
      subject,
      htmlContent,
      textContent,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Brevo send failed (${res.status}): ${detail.slice(0, 300)}`);
  }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  let body = req.body;
  if (typeof body === "string") {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ ok: false, error: "Invalid JSON body" });
    }
  }
  body = body || {};

  const name = clean(body.name, 120);
  const contact = clean(body.contact, 160);
  const service = clean(body.service, 60);
  const timing = clean(body.timing, 20);
  const note = clean(body.note, 1000);

  if (!name) return res.status(400).json({ ok: false, error: "Name is required" });
  if (!contact) return res.status(400).json({ ok: false, error: "Phone or email is required" });
  if (!SERVICES.includes(service)) return res.status(400).json({ ok: false, error: "Invalid service" });
  if (!TIMINGS.includes(timing)) return res.status(400).json({ ok: false, error: "Invalid timing" });
  if (body.age_confirm !== true && body.age_confirm !== "yes") return res.status(400).json({ ok: false, error: "Please confirm you are 18 or older" });

  const submission = {
    name,
    contact,
    service,
    timing,
    note,
    ageConfirmed: true,
    source: "hvd-sugar",
    submittedAt: new Date().toISOString(),
  };

  let stored = false;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const key = `submissions/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.json`;
      await put(key, JSON.stringify(submission, null, 2), {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
      });
      stored = true;
    } catch (err) {
      console.error("Blob store failed:", err);
      // Don't break the form on a storage hiccup — report stored:false.
    }
  }

  try {
    await sendWelcomeEmail(submission);
  } catch (err) {
    console.error("Welcome email failed:", err);
    // Don't break the form on an email hiccup.
  }

  return res.status(200).json({ ok: true, stored });
};
