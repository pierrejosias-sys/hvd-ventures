// HVD Dance Studio — waitlist submission endpoint (Vercel serverless function)
// Stores each submission as JSON in Vercel Blob under submissions/.
// If BLOB_READ_WRITE_TOKEN is not configured, still returns 200 { ok: true, stored: false }
// so the form never breaks.

const { put } = require("@vercel/blob");

const STYLES = ["Hip Hop", "Heels", "Contemporary", "Dance Fitness"];
const LEVELS = ["Beginner", "Intermediate", "Advanced"];

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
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
  const level = clean(body.level, 30);
  const note = clean(body.note, 1000);
  const styles = Array.isArray(body.styles)
    ? body.styles.map((s) => clean(s, 40)).filter((s) => STYLES.includes(s))
    : [];

  if (!name) return res.status(400).json({ ok: false, error: "Name is required" });
  if (!contact) return res.status(400).json({ ok: false, error: "Phone or email is required" });
  if (!styles.length) return res.status(400).json({ ok: false, error: "Pick at least one style" });
  if (!LEVELS.includes(level)) return res.status(400).json({ ok: false, error: "Invalid experience level" });

  const submission = {
    name,
    contact,
    styles,
    level,
    note,
    source: "hvd-dance-studio",
    submittedAt: new Date().toISOString(),
  };

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    // Storage not configured yet — accept the submission so the form still works.
    return res.status(200).json({ ok: true, stored: false });
  }

  try {
    const key = `submissions/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.json`;
    await put(key, JSON.stringify(submission, null, 2), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
    return res.status(200).json({ ok: true, stored: true });
  } catch (err) {
    console.error("Blob store failed:", err);
    // Don't break the form on a storage hiccup — report stored:false.
    return res.status(200).json({ ok: true, stored: false });
  }
};
