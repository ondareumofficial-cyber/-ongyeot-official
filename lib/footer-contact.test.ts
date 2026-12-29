import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SiteFooter } from "../components/site-footer";

const PHONE_DIGITS = ["01049343828", "010-4934-3828", "49343828", "4934-3828"];

describe("footer contact", () => {
  it("shows the representative and one email link without the phone digits", () => {
    const html = renderToStaticMarkup(createElement(SiteFooter));
    assert.match(html, /대표 강에버/);
    assert.match(html, /전화 문의/);
    assert.equal(html.includes("mailto:ongyeot.official@gmail.com"), true);
    assert.equal(html.split("mailto:ongyeot.official@gmail.com").length - 1, 1);
    assert.equal(html.includes("tel:"), false);
    for (const digits of PHONE_DIGITS) {
      assert.equal(html.includes(digits), false);
    }
  });
});
