import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  countPlayers,
  mergeByVersion,
  parseCurrentVersion,
  type DanPopulationEntry,
} from "./lib.js";

const gradeList = [
  { id: 0, name: "七級" },
  { id: 18, name: "皆伝" },
];

function response(overrides: Record<string, unknown> = {}) {
  return {
    status: 0,
    grade_id: 18,
    play_style: 0,
    grade_list: gradeList,
    list: [{ rank: 1 }, { rank: 2 }, { rank: 3 }],
    ...overrides,
  };
}

const request = { gradeId: 18, playStyle: 0, limit: 100 } as const;

describe("countPlayers", () => {
  it("returns the number of listed players and the grade list", () => {
    assert.deepEqual(countPlayers(response(), request), {
      count: 3,
      gradeList,
    });
  });

  it("rejects a non-zero status", () => {
    assert.throws(() => countPlayers(response({ status: -1 }), request));
  });

  it("rejects a response for another grade or play style", () => {
    assert.throws(() => countPlayers(response({ grade_id: 17 }), request));
    assert.throws(() => countPlayers(response({ play_style: 1 }), request));
  });

  it("rejects a list that may be truncated by the limit", () => {
    assert.throws(() => countPlayers(response(), { ...request, limit: 3 }));
  });
});

describe("parseCurrentVersion", () => {
  it("reads the version from the URL the IIDX top page redirects to", () => {
    assert.equal(
      parseCurrentVersion("https://p.eagate.573.jp/game/2dx/34/"),
      34,
    );
  });

  it("rejects a URL without a version", () => {
    assert.throws(() => parseCurrentVersion("https://p.eagate.573.jp/"));
  });
});

describe("mergeByVersion", () => {
  const entry = (version: number, count: number): DanPopulationEntry => ({
    version,
    sp: [{ grade: "皆伝", count }],
    dp: [{ grade: "皆伝", count }],
  });

  it("replaces fetched versions, keeps the others, and sorts by version", () => {
    assert.deepEqual(
      mergeByVersion(
        [entry(31, 1), entry(27, 1)],
        [entry(31, 2), entry(30, 2)],
      ),
      [entry(27, 1), entry(30, 2), entry(31, 2)],
    );
  });
});
