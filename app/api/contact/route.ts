import { contactFieldLimits } from "../../contact";

const recipient = "satyariteshb@gmail.com";
const endpoint = `https://formsubmit.co/ajax/${recipient}`;
const maxRequestLength = 30_000;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const deliveryError = "Your message couldn't be sent right now. Please try again shortly.";

function readField(data: Record<string, unknown>, key: keyof typeof contactFieldLimits) {
  const value = data[key];
  return typeof value === "string" ? value.trim() : "";
}

export async function POST(request: Request) {
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return Response.json({ message: "This form accepts JSON submissions." }, { status: 415 });
  }
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return Response.json({ message: "Please submit the form from the portfolio." }, { status: 403 });
  }
  if (Number(request.headers.get("content-length")) > maxRequestLength) {
    return Response.json({ message: "Your message is too long." }, { status: 413 });
  }

  const raw = await request.text();
  if (raw.length > maxRequestLength) {
    return Response.json({ message: "Your message is too long." }, { status: 413 });
  }
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("Expected an object");
  } catch {
    return Response.json({ message: "The submission could not be read." }, { status: 400 });
  }

  if (data.website) return Response.json({ submitted: true });
  const fields = {
    name: readField(data, "name"),
    email: readField(data, "email"),
    company: readField(data, "company"),
    subject: readField(data, "subject"),
    message: readField(data, "message"),
  };
  const tooLong = (Object.keys(contactFieldLimits) as (keyof typeof fields)[])
    .some((field) => fields[field].length > contactFieldLimits[field]);
  if (!fields.name || !emailPattern.test(fields.email) || !fields.subject || !fields.message || tooLong) {
    return Response.json({ message: "Enter your name, a valid email, a subject, and a message." }, { status: 400 });
  }

  try {
    const origin = new URL("/", request.url).href;
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json", Referer: origin },
      body: JSON.stringify({ ...fields, _subject: "New portfolio message", _template: "table", _url: `${origin}#contact` }),
      signal: AbortSignal.timeout(20_000),
    });
    const result = await response.json();
    if (typeof result.message === "string" && /activat|actived|confirm your email/i.test(result.message)) {
      return Response.json({ message: "Email delivery is awaiting activation. Please try again later." }, { status: 503 });
    }
    if (response.ok && (result.success === true || result.success === "true")) {
      return Response.json({ submitted: true });
    }
    console.warn("Portfolio contact delivery rejected", { status: response.status });
  } catch (error) {
    console.warn("Portfolio contact delivery failed", { kind: error instanceof Error ? error.name : "UnknownError" });
  }

  return Response.json({ message: deliveryError }, { status: 502 });
}
