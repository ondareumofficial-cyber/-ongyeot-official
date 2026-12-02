"use client";

import { useState } from "react";
import {
  FIELD_CARDS,
  FIELD_CASE_ANCHOR,
  fieldCardButtonId,
  fieldCardPanelId,
  toggleFieldCard,
  type FieldCardId,
} from "@/lib/field-cards";
import { switchTab } from "@/lib/switch-tab";

export function FieldCards() {
  const [openId, setOpenId] = useState<FieldCardId | null>(null);

  return (
    <div className="mt-6 space-y-3">
      {FIELD_CARDS.map((card) => {
        const open = openId === card.id;
        const panelId = fieldCardPanelId(card.id);
        const buttonId = fieldCardButtonId(card.id);
        return (
          <div
            key={card.id}
            className={`border bg-[#fafafa] transition-[transform,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-[#d97706] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${open ? "border-[#d97706]" : "border-[#e7e5e4]"}`}
          >
            <h3 className="text-base font-medium leading-snug">
              <button
                id={buttonId}
                type="button"
                className="w-full px-4 py-3.5 text-left text-[#111827]"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId((current) => toggleFieldCard(current, card.id))}
              >
                {card.title}
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
            >
              <div className="overflow-hidden" inert={open ? undefined : true}>
                <ul className="space-y-4 px-4 pb-2">
                  {card.points.map((point) => (
                    <li key={point.label}>
                      <p className="flex items-center gap-2 text-sm font-medium text-[#111827]">
                        <span className="h-1.5 w-1.5 shrink-0 bg-[#d97706]" aria-hidden="true" />
                        {point.label}
                      </p>
                      <p className="mt-1 pl-3.5 text-sm leading-relaxed text-[#4b5563]">{point.body}</p>
                    </li>
                  ))}
                </ul>
                <div className="px-4 pt-3 pb-4">
                  <button
                    type="button"
                    className="text-sm text-[#111827] underline decoration-[#e7e5e4] underline-offset-4 hover:decoration-[#d97706]"
                    onClick={() => switchTab("work", FIELD_CASE_ANCHOR)}
                  >
                    구축 사례 보기 →
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
