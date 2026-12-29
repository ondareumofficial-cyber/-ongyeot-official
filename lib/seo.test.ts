import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import robots from "../app/robots";
import sitemap from "../app/sitemap";

describe("search engine routes", () => {
  it("lists only the public home URL with lastModified", () => {
    const entries = sitemap();
    assert.equal(entries.length, 1);
    assert.equal(entries[0]?.url, "https://www.ongyeot.kr/");
    assert.ok(entries[0]?.lastModified instanceof Date);
    assert.equal(entries[0]?.changeFrequency, "weekly");
    assert.equal(entries[0]?.priority, 1);
  });

  it("allows crawlers on the site, blocks the API, and points to the sitemap", () => {
    const file = robots();
    assert.deepEqual(file.rules, {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    });
    assert.equal(file.sitemap, "https://www.ongyeot.kr/sitemap.xml");
    assert.equal(file.host, "https://www.ongyeot.kr");
  });

  it("ships a 1200x630 PNG share image", () => {
    const png = readFileSync(new URL("../public/og.png", import.meta.url));
    assert.equal(png.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])), true);
    assert.equal(png.readUInt32BE(16), 1200);
    assert.equal(png.readUInt32BE(20), 630);
  });
});
