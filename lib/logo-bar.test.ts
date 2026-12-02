import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  logoBarOffset,
  logoBarProgress,
  scrollProgressWithin,
  tabIndexFromId,
} from "./logo-bar";

describe("logo bar", () => {
  it("maps the four tabs onto equal segments", () => {
    assert.equal(tabIndexFromId("home"), 0);
    assert.equal(tabIndexFromId("work"), 1);
    assert.equal(tabIndexFromId("skill"), 2);
    assert.equal(tabIndexFromId("meet"), 3);
    assert.equal(logoBarProgress(0, 0), 0);
    assert.equal(logoBarProgress(0, 1), 0.25);
    assert.equal(logoBarProgress(1, 0), 0.25);
    assert.equal(logoBarProgress(2, 0.5), 0.625);
    assert.equal(logoBarProgress(3, 0), 0.75);
    assert.equal(logoBarProgress(3, 1), 1);
  });

  it("clamps progress and keeps the bar inside the track", () => {
    assert.equal(logoBarProgress(-1, -2), 0);
    assert.equal(logoBarProgress(8, 4), 1);
    assert.equal(logoBarOffset(0, 200, 32), 0);
    assert.equal(logoBarOffset(1, 200, 32), 168);
    assert.equal(logoBarOffset(0.25, 200, 32), 42);
    assert.equal(logoBarOffset(1.4, 100, 20), 80);
    assert.equal(logoBarOffset(0.5, 20, 32), 0);
  });

  it("treats a page that does not scroll as progress 0", () => {
    assert.equal(scrollProgressWithin(0, 800, 900), 0);
    assert.equal(scrollProgressWithin(40, 500, 500), 0);
    assert.equal(scrollProgressWithin(0, 2000, 800), 0);
    assert.equal(scrollProgressWithin(600, 2000, 800), 0.5);
    assert.equal(scrollProgressWithin(2000, 2000, 800), 1);
  });
});
