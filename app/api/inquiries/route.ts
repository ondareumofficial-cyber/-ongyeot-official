import { postAgencyInquiry } from "@/lib/apps-script-client";
import { assessInquiryRequest } from "@/lib/assess-inquiry";
import { FAILURE_MESSAGE } from "@/lib/constants";
import { buildAgencyInquiryPayload } from "@/lib/inquiry-payload";
import { clientAddress, getServerThrottleStore } from "@/lib/server-throttle";

export async function POST(request: Request) {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ ok: false, message: FAILURE_MESSAGE }, { status: 400 });
  }

  const now = new Date();
  const assessed = assessInquiryRequest(raw, {
    now,
    throttleKey: clientAddress(request),
    store: getServerThrottleStore(),
  });

  if (!assessed.ok) {
    return Response.json(assessed.body, { status: assessed.status });
  }

  const payload = buildAgencyInquiryPayload(assessed.data, now.toISOString());
  const saved = await postAgencyInquiry(payload);
  if (!saved.ok) {
    return Response.json({ ok: false, message: FAILURE_MESSAGE }, { status: 502 });
  }

  return Response.json({ ok: true });
}
