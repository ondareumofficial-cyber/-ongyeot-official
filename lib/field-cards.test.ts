import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  FIELD_CARDS,
  FIELD_CASE_ANCHOR,
  fieldCardPanelId,
  toggleFieldCard,
} from "./field-cards";
import { tabSwitchPlan } from "./switch-tab";

describe("field cards", () => {
  it("keeps the three industries and three solution points each", () => {
    assert.deepEqual(
      FIELD_CARDS.map((card) => card.title),
      ["로컬 클리닉과 병원", "가게를 지키는 소상공인", "혼자 운영하는 스튜디오"],
    );
    for (const card of FIELD_CARDS) {
      assert.deepEqual(
        card.points.map((point) => point.label),
        ["부재중 응대", "빈 시간 추천", "원장님 CRM"],
      );
      assert.equal(fieldCardPanelId(card.id).endsWith("-panel"), true);
    }
  });

  it("opens one card and closes it, or replaces the open card", () => {
    assert.equal(toggleFieldCard(null, "clinic"), "clinic");
    assert.equal(toggleFieldCard("clinic", "clinic"), null);
    assert.equal(toggleFieldCard("clinic", "shop"), "shop");
    assert.equal(toggleFieldCard("shop", "studio"), "studio");
    assert.equal(toggleFieldCard("studio", "studio"), null);
  });

  it("sends an expanded card to the WORK case, and plain tabs to the top", () => {
    const toCase = tabSwitchPlan({
      id: "work",
      hash: "#home",
      pathname: "/",
      search: "",
      anchorId: FIELD_CASE_ANCHOR,
      anchorExists: true,
      reducedMotion: false,
    });
    assert.equal(toCase.pushUrl, "/#work");
    assert.equal(toCase.mark, "work");
    assert.deepEqual(toCase.scroll, {
      kind: "element",
      id: "case-ondareum",
      behavior: "smooth",
    });

    const missing = tabSwitchPlan({
      id: "work",
      hash: "#home",
      pathname: "/",
      search: "?from=card",
      anchorId: FIELD_CASE_ANCHOR,
      anchorExists: false,
      reducedMotion: true,
    });
    assert.equal(missing.pushUrl, "/?from=card#work");
    assert.deepEqual(missing.scroll, { kind: "top", behavior: "auto" });

    const sameTab = tabSwitchPlan({
      id: "home",
      hash: "#home",
      pathname: "/",
      search: "",
      anchorExists: false,
      reducedMotion: false,
    });
    assert.equal(sameTab.pushUrl, null);
    assert.deepEqual(sameTab.scroll, { kind: "top", behavior: "smooth" });
  });
});
