"use client";

import { useState } from "react";

const PHONE_PARTS = ["010", "4934", "3828"] as const;

function phoneDigits() {
  return PHONE_PARTS.join("");
}

function phoneDisplay() {
  return PHONE_PARTS.join("-");
}

function isDesktopPointer() {
  return window.matchMedia("(pointer: fine)").matches;
}

export function PhoneInquiry() {
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);

  function inquireByPhone() {
    const href = `tel:${phoneDigits()}`;
    if (isDesktopPointer()) {
      setCopiedNumber(phoneDisplay());
    }
    window.location.assign(href);
  }

  return (
    <p className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-3">
      <button
        type="button"
        onClick={inquireByPhone}
        className="inline-flex w-fit items-center justify-center border border-[#111827] px-4 py-2 text-sm tracking-wide text-[#111827] transition-colors duration-200 hover:bg-[#111827] hover:text-[#fafafa]"
      >
        전화 문의
      </button>
      {copiedNumber ? (
        <span className="text-[#111827]" aria-live="polite">
          {copiedNumber}
        </span>
      ) : null}
    </p>
  );
}
