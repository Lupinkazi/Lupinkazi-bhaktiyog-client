import { getCloudflareContext } from "@opennextjs/cloudflare";
import { copy } from "@/data/i18n/InquiryForm";

const topics = new Set<string>(Object.values(copy).flatMap(t => [
  t.generalInformation, t.programsAndCampaigns, t.participationAndSupport, t.publications,
]));

export async function POST(request: Request) {
  const fail = (status: number) => new Response(null, { status });
  if (request.headers.get("origin") !== new URL(request.url).origin) return fail(403);
  if (request.headers.get("content-type") !== "application/json") return fail(415);
  const size = Number(request.headers.get("content-length"));
  if (!size || size > 16384) return fail(413);

  const fields = await request.json().catch(() => null);
  if (!fields || typeof fields !== "object") return fail(400);
  const { name, contactEmail, contactPhone = "", topic, message } = fields as Record<string, unknown>;
  if (typeof name !== "string" || typeof contactEmail !== "string" ||
      typeof topic !== "string" || typeof message !== "string") return fail(400);
  if (
    !name.trim() || !message.trim() ||
    typeof contactPhone !== "string" || name.length > 100 || message.length > 1500 ||
    contactEmail.length > 254 || !/^[a-z0-9._%+-]+@gmail\.com$/i.test(contactEmail) ||
    contactPhone.length > 32 ||
    (contactPhone && !/^(?=(?:[^0-9०-९]*[0-9०-९]){7,15}[^0-9०-९]*$)\+?[0-9०-९() .-]+$/.test(contactPhone)) ||
    !topics.has(topic) || /[\p{Cc}\p{Bidi_Control}\u2028\u2029]/u.test(name + message.replace(/[\n\t]/g, ""))
  ) return fail(400);

  const recipient = process.env.NEXT_PUBLIC_CONTACT_RECIPIENT;
  const env = getCloudflareContext().env as CloudflareEnv & {
    RESEND_API_KEY?: string;
    CONTACT_LIMIT?: RateLimit;
  };
  if (!recipient || recipient.endsWith(".invalid") || !env.RESEND_API_KEY || !env.CONTACT_LIMIT) return fail(503);
  const key = request.headers.get("cf-connecting-ip") ?? "unknown";
  if (!(await env.CONTACT_LIMIT.limit({ key })).success) return fail(429);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: "Bearer " + env.RESEND_API_KEY, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      from: "Bhaktiyog Foundation <contact@bhaktiyogfoundationnepal.org>",
      to: [recipient],
      reply_to: contactEmail,
      subject: "Website inquiry: " + topic,
      text: ["Name: " + name, "Email: " + contactEmail, "Phone: " + (contactPhone || "-"), "", message].join("\n"),
    }),
  }).catch(() => null);
  return new Response(null, { status: response?.ok ? 204 : 502 });
}
