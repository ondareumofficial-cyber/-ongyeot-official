"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MeetCalendar } from "@/components/meet-calendar";
import {
  FAILURE_MESSAGE,
  MAX_FIELD_LENGTH,
  MEET_HOURS_NOTE,
  SUCCESS_MESSAGE,
  isSlotOpenOnDate,
  meetSlotLabel,
  slotsForDate,
  type MeetHour,
} from "@/lib/constants";
import { formatKoreanDate, todayInSeoul } from "@/lib/dates";
import { stripTags } from "@/lib/sanitize";
import {
  readLastSubmitAt,
  remainingThrottleMs,
  throttleMessage,
  writeLastSubmitAt,
} from "@/lib/throttle";
import { validateMeeting, type FieldErrors } from "@/lib/validation";

const THROTTLE_EVENT = "ongyeot-throttle";

function subscribeToThrottle(callback: () => void) {
  window.addEventListener(THROTTLE_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(THROTTLE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

function readThrottleSnapshot(): number | null {
  return readLastSubmitAt(window.localStorage);
}

function rememberSubmit(at: number) {
  try {
    writeLastSubmitAt(window.localStorage, at);
  } catch {
    // Private mode can reject localStorage. The server still throttles.
  }
  window.dispatchEvent(new Event(THROTTLE_EVENT));
}

function serverThrottleSnapshot(): null {
  return null;
}

type Phase = "idle" | "sending" | "success";

export function MeetSection() {
  const [today] = useState(() => todayInSeoul());
  const [meetDate, setMeetDate] = useState("");
  const [meetTime, setMeetTime] = useState<MeetHour | "">("");
  const [ownerName, setOwnerName] = useState("");
  const [phone, setPhone] = useState("");
  const [organization, setOrganization] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [now, setNow] = useState<number | null>(null);
  const sendingRef = useRef(false);
  const lastSubmitAt = useSyncExternalStore(
    subscribeToThrottle,
    readThrottleSnapshot,
    serverThrottleSnapshot,
  );
  const remaining = now === null ? 0 : remainingThrottleMs(now, lastSubmitAt);
  const throttled = remaining > 0;

  useEffect(() => {
    const update = () => setNow(Date.now());
    const first = window.setTimeout(update, 0);
    const id = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  function updateText(
    value: string,
    setter: (next: string) => void,
  ) {
    setter(stripTags(value).slice(0, MAX_FIELD_LENGTH));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current || phase === "sending") {
      return;
    }

    setFormError("");
    setFieldErrors({});

    if (honeypot.trim() !== "") {
      setFormError(FAILURE_MESSAGE);
      return;
    }

    const wait = remainingThrottleMs(Date.now(), readLastSubmitAt(window.localStorage));
    if (wait > 0) {
      window.dispatchEvent(new Event(THROTTLE_EVENT));
      setNow(Date.now());
      setFormError(throttleMessage(wait));
      return;
    }

    const validated = validateMeeting(
      { ownerName, phone, organization, message, meetDate, meetTime },
      new Date(),
    );
    if (!validated.ok) {
      setFieldErrors(validated.fieldErrors);
      setFormError("입력 내용을 확인해 주세요.");
      return;
    }

    sendingRef.current = true;
    setPhase("sending");
    const submittedAt = Date.now();
    rememberSubmit(submittedAt);
    setNow(submittedAt);

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerName: validated.data.ownerName,
          phone: validated.data.phone,
          organization: validated.data.organization,
          message: validated.data.message,
          meetDate: validated.data.meetDate,
          meetTime: validated.data.meetTime,
          og_hp: honeypot,
        }),
      });
      const body = (await response.json().catch(() => null)) as {
        ok?: unknown;
        message?: unknown;
        fieldErrors?: FieldErrors;
      } | null;

      if (!response.ok || body?.ok !== true) {
        setPhase("idle");
        setFormError(typeof body?.message === "string" ? body.message : FAILURE_MESSAGE);
        if (body?.fieldErrors) {
          setFieldErrors(body.fieldErrors);
        }
        return;
      }

      setOwnerName(validated.data.ownerName);
      setOrganization(validated.data.organization);
      setMessage(validated.data.message);
      setPhone(validated.data.phone);
      setPhase("success");
      setFormError("");
    } catch {
      setPhase("idle");
      setFormError(FAILURE_MESSAGE);
    } finally {
      sendingRef.current = false;
    }
  }

  const timeLabel = meetTime ? meetSlotLabel(meetTime) : "";

  return (
    <section id="meet" role="tabpanel" aria-labelledby="tab-meet" className="tab-panel">
      <p className="kicker">Meeting</p>
      <h2 className="mt-6 text-3xl font-medium tracking-tight md:text-4xl">미팅 · 제휴</h2>
      <p className="mt-5 max-w-2xl text-[#374151]">
        날짜와 시간을 고르고 연락처를 남겨 주세요. 본사에서 확인한 뒤 연락드립니다.
      </p>
      <noscript>
        <p className="mt-4 text-sm text-[#9f1239]">미팅 요청을 보내려면 브라우저에서 자바스크립트를 켜 주세요.</p>
      </noscript>

      {phase === "success" ? (
        <div role="status" className="mt-12 border border-[#e7e5e4] px-6 py-12 md:px-10">
          <p className="kicker">접수 완료</p>
          <p className="mt-5 text-2xl font-medium tracking-tight">{SUCCESS_MESSAGE}</p>
          <p className="mt-4 text-[#374151]">
            {meetDate ? formatKoreanDate(meetDate) : "선택하신 날짜"}
            {timeLabel ? ` ${timeLabel}` : ""} 일정으로 확인하겠습니다.
          </p>
          <button
            type="button"
            className="mt-8 border border-[#111827] px-5 py-3 text-sm"
            onClick={() => setPhase("idle")}
          >
            다른 일정 작성
          </button>
        </div>
      ) : (
        <form className="relative mt-12" onSubmit={onSubmit} noValidate>
          <div className="hp" aria-hidden="true">
            <label htmlFor="og_hp">이 칸은 비워 두세요</label>
            <input
              id="og_hp"
              name="og_hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(event) => setHoneypot(event.target.value)}
            />
          </div>

          <div className="grid gap-14 lg:grid-cols-2">
            <div>
              <MeetCalendar
                today={today}
                selected={meetDate}
                onSelect={(date) => {
                  setMeetDate(date);
                  setMeetTime((current) =>
                    current && isSlotOpenOnDate(date, current) ? current : "",
                  );
                }}
              />
              {fieldErrors.meetDate ? (
                <p id="meet-date-error" className="mt-3 text-sm text-[#9f1239]">
                  {fieldErrors.meetDate}
                </p>
              ) : null}
              <fieldset className="mt-8">
                <legend className="text-sm font-medium">시간</legend>
                <p className="mt-3 border border-[#e7e5e4] px-3 py-3 text-sm leading-relaxed text-[#4b5563]">
                  {MEET_HOURS_NOTE}
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label="미팅 시간">
                  {slotsForDate(meetDate).map((slot) => {
                    const checked = meetTime === slot.hour;
                    return (
                      <button
                        key={slot.hour}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => setMeetTime(slot.hour)}
                        className={`border px-3 py-3 text-sm ${checked ? "border-[#111827] bg-[#111827] text-[#fafafa]" : "border-[#e7e5e4] text-[#111827]"}`}
                      >
                        {slot.label}
                      </button>
                    );
                  })}
                </div>
                {meetDate.length === 0 ? (
                  <p className="mt-3 text-sm text-[#4b5563]">날짜를 선택하면 가능한 시간이 나타납니다.</p>
                ) : null}
                {fieldErrors.meetTime ? (
                  <p id="meet-time-error" className="mt-3 text-sm text-[#9f1239]">
                    {fieldErrors.meetTime}
                  </p>
                ) : null}
              </fieldset>
              <p className="mt-6 text-sm text-[#4b5563]" aria-live="polite">
                {meetDate && timeLabel
                  ? `${formatKoreanDate(meetDate)} ${timeLabel}`
                  : "날짜와 시간을 선택해 주세요."}
              </p>
            </div>

            <div className="space-y-6">
              <Field
                id="ownerName"
                label="성함"
                value={ownerName}
                autoComplete="name"
                error={fieldErrors.ownerName}
                onChange={(value) => updateText(value, setOwnerName)}
              />
              <Field
                id="phone"
                label="연락처"
                value={phone}
                autoComplete="tel"
                inputMode="tel"
                error={fieldErrors.phone}
                onChange={(value) => updateText(value, setPhone)}
              />
              <Field
                id="organization"
                label="소속"
                value={organization}
                autoComplete="organization"
                error={fieldErrors.organization}
                onChange={(value) => updateText(value, setOrganization)}
              />
              <div>
                <label htmlFor="message" className="text-sm font-medium">
                  문의내용
                </label>
                <textarea
                  id="message"
                  name="message"
                  className="field mt-1 min-h-32 resize-y"
                  maxLength={MAX_FIELD_LENGTH}
                  value={message}
                  aria-invalid={fieldErrors.message ? true : undefined}
                  aria-describedby={fieldErrors.message ? "message-error" : undefined}
                  onChange={(event) => updateText(event.target.value, setMessage)}
                />
                {fieldErrors.message ? (
                  <p id="message-error" className="mt-2 text-sm text-[#9f1239]">
                    {fieldErrors.message}
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-start gap-4">
            {formError ? (
              <p role="alert" className="text-sm text-[#9f1239]">
                {formError}
              </p>
            ) : null}
            {throttled ? (
              <p role="status" className="text-sm text-[#4b5563]">
                {throttleMessage(remaining)}
              </p>
            ) : null}
            <button
              type="submit"
              className="inline-flex bg-[#111827] px-6 py-3 text-sm tracking-wide text-[#fafafa] disabled:opacity-50"
              disabled={phase === "sending" || throttled}
            >
              {phase === "sending" ? "보내는 중" : "미팅 요청 보내기"}
            </button>
            <p className="text-sm text-[#4b5563]">각 항목은 300자까지 입력할 수 있습니다.</p>
          </div>
        </form>
      )}
    </section>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  autoComplete?: string;
  inputMode?: "tel" | "text";
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        name={id}
        type="text"
        className="field"
        maxLength={MAX_FIELD_LENGTH}
        value={value}
        autoComplete={autoComplete}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-sm text-[#9f1239]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
