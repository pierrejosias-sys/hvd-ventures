// HVD Sugar — booking-interest submission endpoint (Vercel serverless function)
// Stores each submission as JSON in Vercel Blob under submissions/.
// If BLOB_READ_WRITE_TOKEN is not configured, still returns 200 { ok: true, stored: false }
// so the form never breaks.

const { put } = require("@vercel/blob");

const SERVICES = ["Brazilian", "Full Legs", "Bikini Line", "Underarms", "Brows", "Not sure yet"];
const TIMINGS = ["Weekday", "Weekend"];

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
  const service = clean(body.service, 60);
  const timing = clean(body.timing, 20);
  const note = clean(body.note, 1000);

  if (!name) return res.status(400).json({ ok: false, error: "Name is required" });
  if (!contact) return res.status(400).json({ ok: false, error: "Phone or email is required" });
  if (!SERVICES.includes(service)) return res.status(400).json({ ok: false, error: "Invalid service" });
  if (!TIMINGS.includes(timing)) return res.status(400).json({ ok: false, error: "Invalid timing" });

  const submission = {
    name,
    contact,
    service,
    timing,
    note,
    source: "hvd-sugar",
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
