import { z } from "zod";
import { getAiImageConfig } from "../../lib/ai-image";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 25;

const noStore = { "Cache-Control": "no-store" };

const requestSchema = z.object({
  scenario: z.enum(["executive", "it-helpdesk", "remote-applicant", "new-number"]),
  roleHint: z.string().trim().max(120).optional(),
});

const responseSchema = z.object({
  channel: z.string().min(1).max(200),
  displayName: z.string().min(1).max(200),
  role: z.string().min(1).max(200),
  spoofedHandle: z.string().min(1).max(300),
  genuineHandle: z.string().min(1).max(300),
  accountCreated: z.string().min(1).max(200),
  subject: z.string().min(1).max(300),
  message: z.string().min(1).max(2500),
  clues: z
    .array(
      z.object({
        label: z.string().min(1).max(160),
        detail: z.string().min(1).max(600),
      }),
    )
    .min(1)
    .max(8),
  verifyAction: z.string().min(1).max(300),
  verifyOutcome: z.string().min(1).max(800),
  trustOutcome: z.string().min(1).max(800),
});

const jsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "channel",
    "displayName",
    "role",
    "spoofedHandle",
    "genuineHandle",
    "accountCreated",
    "subject",
    "message",
    "clues",
    "verifyAction",
    "verifyOutcome",
    "trustOutcome",
  ],
  properties: {
    channel: { type: "string" },
    displayName: { type: "string" },
    role: { type: "string" },
    spoofedHandle: { type: "string" },
    genuineHandle: { type: "string" },
    accountCreated: { type: "string" },
    subject: { type: "string" },
    message: { type: "string" },
    clues: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["label", "detail"],
        properties: {
          label: { type: "string" },
          detail: { type: "string" },
        },
      },
    },
    verifyAction: { type: "string" },
    verifyOutcome: { type: "string" },
    trustOutcome: { type: "string" },
  },
};

const scenarioPrompts: Record<z.infer<typeof requestSchema>["scenario"], string> = {
  executive:
    "An attacker spoofing a company executive or manager on a lookalike work-chat or email account, asking an employee to handle an urgent confidential vendor invoice or gift-card purchase without telling finance.",
  "it-helpdesk":
    "An attacker posing as internal IT support on a lookalike handle or external ticket domain, claiming an urgent security lock requires confirming an MFA code or switching login devices.",
  "remote-applicant":
    "A fraudulent remote job applicant using a stolen identity, polished synthetic profile, and mismatched address/timezone/device details (modeled on real fake-IT-worker hiring cases).",
  "new-number":
    "An impersonator texting from an unfamiliar 555-01xx number claiming to be a friend or relative who got a new phone and urgently needs a Zelle transfer or account help.",
};

export async function GET() {
  const { openaiApiKey } = getAiImageConfig();
  return Response.json(
    {
      available: Boolean(openaiApiKey),
      provider: openaiApiKey ? "OpenAI (gpt-4.1-mini)" : null,
    },
    { headers: noStore },
  );
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "Open the digital impersonation demo on this site to run simulations." }, { status: 403, headers: noStore });
  }

  const { openaiApiKey } = getAiImageConfig();
  if (!openaiApiKey) {
    return Response.json(
      { error: "Connect OPENAI_API_KEY in .env.local to generate new AI impersonation scenarios." },
      { status: 503, headers: noStore },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "The request could not be read." }, { status: 400, headers: noStore });
  }

  const parsed = requestSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Choose an approved impersonation scenario." }, { status: 400, headers: noStore });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const roleHint = parsed.data.roleHint ? ` Optional target context from student: "${parsed.data.roleHint}".` : "";
    const completion = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        temperature: 0.9,
        max_tokens: 1000,
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "impersonation_simulation",
            strict: true,
            schema: jsonSchema,
          },
        },
        messages: [
          {
            role: "system",
            content:
              "You create fictional, educational cybersecurity awareness simulations showing how digital impersonation scams look so learners can spot red flags. " +
              "Use clearly fictional domains (.example or lookalike domains) and 555-01xx phone numbers only, and never include real URLs or malware. " +
              "Return a JSON object with: " +
              "channel (e.g. Email, Work chat, SMS), displayName, role, spoofedHandle, genuineHandle, " +
              "accountCreated (human-readable age like 'Created 3 days ago' or 'Domain registered 6 days ago'), " +
              "subject, message (2-4 sentence impersonation pretext), " +
              "clues (array of 3 objects with label and detail), " +
              "verifyAction (short button text under 65 chars for the safe out-of-band check), " +
              "verifyOutcome (what happens when the recipient verifies out-of-band, 1-2 sentences), " +
              "trustOutcome (what bad outcome happens if the recipient trusts the spoofed message and complies without checking, 1-2 sentences in second person).",
          },
          {
            role: "user",
            content: `Generate one realistic educational digital impersonation example for this scenario: ${scenarioPrompts[parsed.data.scenario]}${roleHint}`,
          },
        ],
      }),
      signal: controller.signal,
      cache: "no-store",
    });

    if (!completion.ok) {
      return Response.json(
        { error: "The AI scenario generator could not complete this request." },
        { status: 502, headers: noStore },
      );
    }

    const data = (await completion.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const raw = data.choices?.[0]?.message?.content;
    if (!raw) {
      return Response.json({ error: "The AI service returned an empty scenario." }, { status: 502, headers: noStore });
    }

    const structured = responseSchema.safeParse(JSON.parse(raw));
    if (!structured.success) {
      return Response.json({ error: "The generated scenario did not match the expected format." }, { status: 502, headers: noStore });
    }

    return Response.json(
      { ...structured.data, label: "AI-generated training simulation" },
      { headers: noStore },
    );
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    return Response.json(
      { error: timedOut ? "Scenario generation timed out. Try again." : "Could not generate an impersonation example." },
      { status: timedOut ? 504 : 502, headers: noStore },
    );
  } finally {
    clearTimeout(timeout);
  }
}
