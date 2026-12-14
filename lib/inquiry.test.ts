import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { assessInquiryRequest } from "./assess-inquiry";
import { postAgencyInquiry } from "./apps-script-client";
import {
  APPS_SCRIPT_URL_DEFAULT,
  CATEGORY_LABEL,
  CATEGORY_SEPARATOR,
  MAX_FIELD_LENGTH,
  STORE_PREFIX,
} from "./constants";
import {
  appsScriptUrl,
  buildAgencyInquiryPayload,
  buildCategory,
  buildMeetStamp,
  buildStoreName,
} from "./inquiry-payload";
import { stripTags, stripUnsafe } from "./sanitize";
import { createThrottleStore } from "./server-throttle";
import {
  createMemoryStorage,
  remainingThrottleMs,
  remainingThrottleSeconds,
  throttleMessage,
  writeLastSubmitAt,
  THROTTLE_STORAGE_KEY,
} from "./throttle";
import { validateMeeting } from "./validation";

const NOW = new Date("2026-11-30T03:00:00.000Z");
const NOW_MS = NOW.getTime();

const validInput = {
  ownerName: "  TEST - 온곁 확인  ",
  phone: "010-1234-5678",
  organization: "  온곁스튜디오  ",
  message: "  제휴 논의를 요청합니다.  ",
  meetDate: "2026-12-15",
  meetTime: "16",
};

function assess(raw: unknown, key = "203.0.113.10", store = createThrottleStore()) {
  return assessInquiryRequest(raw, { now: NOW, throttleKey: key, store });
}

describe("sanitize", () => {
  it("strips tags, angle brackets, and control characters", () => {
    assert.equal(stripTags("<script>alert(1)</script>병원"), "alert(1)병원");
    assert.equal(stripTags("상호<img src=x onerror=alert(1)>"), "상호");
    assert.equal(stripUnsafe("a<b"), "ab");
    assert.equal(stripUnsafe("줄\u0000바꿈"), "줄바꿈");
    assert.equal(stripUnsafe("첫 줄\n둘째"), "첫 줄 둘째");
  });
});

describe("validateMeeting", () => {
  it("trims a future meeting and keeps the chosen slot", () => {
    const result = validateMeeting(validInput, NOW);
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.ownerName, "TEST - 온곁 확인");
      assert.equal(result.data.organization, "온곁스튜디오");
      assert.equal(result.data.message, "제휴 논의를 요청합니다.");
      assert.equal(result.data.meetDate, "2026-12-15");
      assert.equal(result.data.meetTime, "16");
    }
  });

  it("strips markup before accepting text fields", () => {
    const result = validateMeeting(
      {
        ...validInput,
        ownerName: "<b>TEST - 온곁 확인</b>",
        organization: "<img src=x onerror=alert(1)>온곁스튜디오",
        message: "<script>alert(1)</script>제휴 문의",
      },
      NOW,
    );
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.ownerName, "TEST - 온곁 확인");
      assert.equal(result.data.organization, "온곁스튜디오");
      assert.equal(result.data.message, "alert(1)제휴 문의");
    }
  });

  it("rejects empty fields, a bad phone, a past date, and an unknown time", () => {
    const result = validateMeeting(
      {
        ownerName: " <i></i> ",
        phone: "1234",
        organization: "   ",
        message: "",
        meetDate: "2026-11-29",
        meetTime: "09",
      },
      NOW,
    );
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.fieldErrors.ownerName, "성함을 입력해 주세요.");
      assert.equal(
        result.fieldErrors.phone,
        "올바른 한국 전화번호 형식으로 입력해 주세요. (예: 010-1234-5678)",
      );
      assert.equal(result.fieldErrors.organization, "소속을 입력해 주세요.");
      assert.equal(result.fieldErrors.message, "문의내용을 입력해 주세요.");
      assert.equal(result.fieldErrors.meetDate, "지난 날짜는 선택할 수 없습니다.");
      assert.equal(result.fieldErrors.meetTime, "선택할 수 없는 시간입니다.");
    }
  });

  it("rejects more than 300 characters and impossible dates", () => {
    const tooLong = validateMeeting(
      { ...validInput, message: "가".repeat(301) },
      NOW,
    );
    assert.equal(tooLong.ok, false);
    if (!tooLong.ok) {
      assert.equal(tooLong.fieldErrors.message, "300자 이내로 입력해 주세요.");
    }

    const impossible = validateMeeting({ ...validInput, meetDate: "2026-02-31" }, NOW);
    assert.equal(impossible.ok, false);
    if (!impossible.ok) {
      assert.equal(impossible.fieldErrors.meetDate, "올바른 날짜를 선택해 주세요.");
    }
  });

  it("allows today in Seoul and only the slots for that weekday", () => {
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-11-30", meetTime: "16" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-11-29" }, NOW).ok, false);
    const weekdayMorning = validateMeeting(
      { ...validInput, meetDate: "2026-12-15", meetTime: "10" },
      NOW,
    );
    assert.equal(weekdayMorning.ok, false);
    if (!weekdayMorning.ok) {
      assert.equal(
        weekdayMorning.fieldErrors.meetTime,
        "평일에는 오후 4시부터 24:00까지 선택해 주세요.",
      );
    }
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-15", meetTime: "15" }, NOW).ok, false);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-15", meetTime: "24" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-13", meetTime: "10" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-13", meetTime: "12" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-13", meetTime: "13" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-13", meetTime: "24" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-12", meetTime: "11" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-14", meetTime: "23" }, NOW).ok, true);
    assert.equal(validateMeeting({ ...validInput, meetDate: "2026-12-14", meetTime: "10" }, NOW).ok, false);
    assert.equal(validateMeeting({ ...validInput, meetTime: "09" }, NOW).ok, false);

    const endOfDay = validateMeeting({ ...validInput, meetDate: "2026-12-15", meetTime: "24" }, NOW);
    assert.equal(endOfDay.ok, true);
    if (endOfDay.ok) {
      assert.equal(buildMeetStamp(endOfDay.data.meetDate, endOfDay.data.meetTime), "2026-12-15 24:00");
    }
  });
});

describe("throttle", () => {
  it("blocks only the next 10 seconds and reports whole seconds", () => {
    assert.equal(remainingThrottleMs(1_000_000, null), 0);
    assert.equal(remainingThrottleMs(1_000_000, 990_000), 0);
    assert.equal(remainingThrottleMs(1_000_000, 995_000), 5_000);
    assert.equal(remainingThrottleSeconds(0), 0);
    assert.equal(remainingThrottleSeconds(1), 1);
    assert.equal(remainingThrottleSeconds(1_001), 2);
    assert.equal(throttleMessage(1_500), "2초 후에 다시 보낼 수 있습니다.");
  });

  it("persists only the last submit timestamp", () => {
    const storage = createMemoryStorage();
    assert.equal(storage.snapshot(), null);
    writeLastSubmitAt(storage, 123);
    assert.equal(storage.snapshot(), "123");
    assert.equal(THROTTLE_STORAGE_KEY, "ongyeot.meet.lastSubmitAt:v1");
  });

  it("throttles one server key without blocking another", () => {
    const store = createThrottleStore();
    const first = assess(validInput, "10.0.0.1", store);
    assert.equal(first.ok, true);
    const second = assess(validInput, "10.0.0.1", store);
    assert.equal(second.ok, false);
    if (!second.ok) {
      assert.equal(second.status, 429);
      assert.equal(second.body.message, "10초 후에 다시 보낼 수 있습니다.");
    }
    const other = assess(validInput, "10.0.0.2", store);
    assert.equal(other.ok, true);

    const later = assessInquiryRequest(validInput, {
      now: new Date(NOW_MS + 10_000),
      throttleKey: "10.0.0.1",
      store,
    });
    assert.equal(later.ok, true);
  });
});

describe("assessInquiryRequest", () => {
  it("does not accept a honeypot or an invalid body", () => {
    const honeypot = assess({ ...validInput, og_hp: "https://spam.example" });
    assert.equal(honeypot.ok, false);
    if (!honeypot.ok) {
      assert.equal(honeypot.status, 400);
    }

    const invalid = assess({ ...validInput, phone: "" });
    assert.equal(invalid.ok, false);
    if (!invalid.ok) {
      assert.equal(invalid.body.fieldErrors?.phone, "연락처를 입력해 주세요.");
    }

    const broken = assess(null);
    assert.equal(broken.ok, false);
  });

  it("sanitizes fields before they can be stored", () => {
    const result = assess({
      ...validInput,
      ownerName: "<b>TEST - 온곁 확인</b>",
      organization: "<i>온곁스튜디오</i>",
      message: "<script>alert(1)</script>삭제 요청",
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.equal(result.data.ownerName, "TEST - 온곁 확인");
      assert.equal(result.data.organization, "온곁스튜디오");
      assert.equal(result.data.message, "alert(1)삭제 요청");
      assert.equal(result.data.ownerName.includes("<"), false);
    }
  });
});

describe("payload", () => {
  it("maps a meeting onto the Apps Script keys", () => {
    const validated = validateMeeting(validInput, NOW);
    assert.equal(validated.ok, true);
    if (!validated.ok) {
      return;
    }
    assert.deepEqual(
      buildAgencyInquiryPayload(validated.data, "2026-11-30T03:00:00.000Z"),
      {
        type: "agency_inquiry",
        storeName: "[온곁 미팅] 온곁스튜디오",
        ownerName: "TEST - 온곁 확인",
        phone: "010-1234-5678",
        category: "온곁그룹 미팅·제휴 | 제휴 논의를 요청합니다.",
        meetDate: "2026-12-15 16:00",
        submittedAt: "2026-11-30T03:00:00.000Z",
      },
    );
  });

  it("keeps the category label and caps composed fields at 300 characters", () => {
    const organization = "소".repeat(MAX_FIELD_LENGTH);
    const message = "문".repeat(MAX_FIELD_LENGTH);
    const storeName = buildStoreName(organization);
    const category = buildCategory(message);

    assert.equal(storeName.length, MAX_FIELD_LENGTH);
    assert.equal(storeName.startsWith(STORE_PREFIX), true);
    assert.equal(category.length, MAX_FIELD_LENGTH);
    assert.equal(category.startsWith(`${CATEGORY_LABEL}${CATEGORY_SEPARATOR}`), true);
    assert.equal(buildMeetStamp("2026-12-01", "10"), "2026-12-01 10:00");
    assert.equal(buildMeetStamp("2026-12-01", "16"), "2026-12-01 16:00");
  });

  it("falls back to the HQ script URL", () => {
    const previous = process.env.APPS_SCRIPT_URL;
    delete process.env.APPS_SCRIPT_URL;
    assert.equal(appsScriptUrl(), APPS_SCRIPT_URL_DEFAULT);
    process.env.APPS_SCRIPT_URL = "https://example.com/exec";
    assert.equal(appsScriptUrl(), "https://example.com/exec");
    if (previous === undefined) {
      delete process.env.APPS_SCRIPT_URL;
    } else {
      process.env.APPS_SCRIPT_URL = previous;
    }
  });
});

describe("postAgencyInquiry", () => {
  const payload = {
    type: "agency_inquiry" as const,
    storeName: "[온곁 미팅] 온곁스튜디오",
    ownerName: "TEST - 온곁 확인",
    phone: "010-1234-5678",
    category: "온곁그룹 미팅·제휴 | 확인",
    meetDate: "2026-12-15 16:00",
    submittedAt: "2026-11-30T03:00:00.000Z",
  };

  it("treats only a saved JSON body as success and sends text/plain", async () => {
    const original = globalThis.fetch;
    let seenBody = "";
    let seenType = "";
    let seenRedirect = "";
    globalThis.fetch = async (_url, init) => {
      seenBody = String(init?.body ?? "");
      const headers = init?.headers;
      if (headers && !Array.isArray(headers) && !(headers instanceof Headers)) {
        seenType = headers["Content-Type"] ?? "";
      }
      seenRedirect = String(init?.redirect ?? "");
      return new Response(JSON.stringify({ status: "saved" }), { status: 200 });
    };

    try {
      const saved = await postAgencyInquiry(payload);
      assert.equal(saved.ok, true);
      assert.equal(seenType, "text/plain;charset=utf-8");
      assert.equal(seenRedirect, "follow");
      assert.equal(JSON.parse(seenBody).type, "agency_inquiry");

      globalThis.fetch = async () =>
        new Response(JSON.stringify({ status: "error" }), { status: 200 });
      const rejected = await postAgencyInquiry(payload);
      assert.equal(rejected.ok, false);

      globalThis.fetch = async () => new Response("<html>redirect</html>", { status: 200 });
      const html = await postAgencyInquiry(payload);
      assert.equal(html.ok, false);
    } finally {
      globalThis.fetch = original;
    }
  });
});
