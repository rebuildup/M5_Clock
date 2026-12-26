// Structural invariant tests for the dirty-rect renderer in Clock.ino.
// These checks guard the contracts that keep partial redraws correct:
// every visible element has a signature, every signature has a drawer,
// element rects stay on-panel, and the DMA pack buffer fits the largest rect.
// Run: bun test

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const src = readFileSync(join(import.meta.dir, "Clock.ino"), "utf8");

function constInt(name) {
  const m = src.match(new RegExp(`const int ${name} = (\\d+)`));
  expect(m, `${name} not found`).not.toBeNull();
  return Number(m[1]);
}

const CELL = constInt("CELL");
const COLS = constInt("COLS");
const ROWS = constInt("ROWS");
const PANEL_W = CELL * COLS;
const PANEL_H = CELL * ROWS;

const elsBlock = src.match(/ScreenElement els\[\] = \{([\s\S]*?)\};/);
expect(elsBlock, "els[] table not found").not.toBeNull();

const elements = [...elsBlock[1].matchAll(
  /\{\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*UINT64_MAX\s*,\s*(\w+)\s*\}/g
)].map((m) => ({
  x: Number(m[1]), y: Number(m[2]), w: Number(m[3]), h: Number(m[4]), draw: m[5],
}));

const sigBlock = src.match(/uint64_t \(\*sigFns\[\]\)\(void\) = \{([\s\S]*?)\};/);
expect(sigBlock, "sigFns[] table not found").not.toBeNull();
const sigFns = sigBlock[1].split(",").map((s) => s.trim()).filter(Boolean);

const pushBufMatch = src.match(/const int PUSH_BUF_SIZE = (\d+)/);
expect(pushBufMatch, "PUSH_BUF_SIZE not found").not.toBeNull();
const PUSH_BUF_SIZE = Number(pushBufMatch[1]);

describe("dirty-rect renderer invariants", () => {
  test("element and signature tables have the same size", () => {
    expect(elements.length).toBeGreaterThan(0);
    expect(sigFns.length).toBe(elements.length);
  });

  test("every element rect stays inside the panel", () => {
    for (const el of elements) {
      if (el.w === 0 && el.h === 0) continue; // full-frame sentinel (border)
      expect(el.x).toBeGreaterThanOrEqual(0);
      expect(el.y).toBeGreaterThanOrEqual(0);
      expect(el.x + el.w).toBeLessThanOrEqual(PANEL_W);
      expect(el.y + el.h).toBeLessThanOrEqual(PANEL_H);
    }
  });

  test("the last element is the full-frame border sentinel", () => {
    const last = elements[elements.length - 1];
    expect(last.w).toBe(0);
    expect(last.h).toBe(0);
  });

  test("every element has a defined draw function and signature", () => {
    for (const el of elements) {
      expect(src).toContain(`void ${el.draw}()`);
    }
    for (const fn of sigFns) {
      expect(src).toContain(`uint64_t ${fn}()`);
    }
  });

  test("pack buffer fits the largest element rect", () => {
    const maxPix = Math.max(...elements.map((el) => el.w * el.h));
    expect(maxPix).toBeLessThanOrEqual(PUSH_BUF_SIZE);
  });

  test("hot-path text API does not allocate String", () => {
    const drawCellSig = src.match(/void drawCell\([^)]*\)/);
    const btnSig = src.match(/void drawBtnLabel\([^)]*\)/);
    expect(drawCellSig[0]).not.toContain("String");
    expect(btnSig[0]).not.toContain("String");
  });

  test("render loop does not push full frames unconditionally", () => {
    const loopBody = src.match(/void loop\(\)\s*\{([\s\S]*?)\n\}/);
    expect(loopBody[1]).toContain("renderIfNeeded()");
    expect(loopBody[1]).not.toContain("pushSprite");
  });
});
