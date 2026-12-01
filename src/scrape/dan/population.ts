import fs from "fs-extra";
import path from "path";
import { setTimeout as sleep } from "timers/promises";

import { DOCS_DIR, writeDocsJson } from "../shared.js";
import {
  countPlayers,
  mergeByVersion,
  parseCurrentVersion,
  type DanPopulationEntry,
  type DaniRequest,
  type Grade,
} from "./lib.js";

const BASE_URL = "https://p.eagate.573.jp/game/2dx";
// Older versions' sites no longer serve the API.
const FIRST_VERSION = 27;
// The API's default limit (10000) cuts off SP 八段 in 31 EPOLIS.
const LIMIT = 100000;
const REQUEST_INTERVAL_MS = 500;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";
const OUTPUT_FILE = path.join(DOCS_DIR, "dan/population.json");

async function fetchCurrentVersion(): Promise<number> {
  const response = await fetch(`${BASE_URL}/`, {
    headers: { "User-Agent": USER_AGENT },
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch: ${response.status} ${response.statusText}`,
    );
  }
  return parseCurrentVersion(response.url);
}

// Returns null when the version's site has no 段位認定者総覧 API.
async function fetchPlayerCount(
  version: number,
  request: DaniRequest,
): Promise<{ count: number; gradeList: Grade[] } | null> {
  await sleep(REQUEST_INTERVAL_MS);
  const response = await fetch(
    `${BASE_URL}/${version}/ranking/json/dani.html`,
    {
      method: "POST",
      headers: { "User-Agent": USER_AGENT },
      body: new URLSearchParams({
        grade_id: String(request.gradeId),
        play_style: String(request.playStyle),
        page: "0",
        limit: String(request.limit),
        release_9_10_kaiden: "2",
      }),
    },
  );
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(
      `Failed to fetch: ${response.status} ${response.statusText}`,
    );
  }
  return countPlayers(await response.json(), request);
}

async function fetchVersion(
  version: number,
): Promise<DanPopulationEntry | null> {
  const probe = await fetchPlayerCount(version, {
    gradeId: 0,
    playStyle: 0,
    limit: LIMIT,
  });
  if (!probe) {
    console.log(`Version ${version}: no dan roster API, skipped.`);
    return null;
  }

  const entry: DanPopulationEntry = { version, sp: [], dp: [] };
  for (const [key, playStyle] of [
    ["sp", 0],
    ["dp", 1],
  ] as const) {
    for (const grade of probe.gradeList) {
      const result = await fetchPlayerCount(version, {
        gradeId: grade.id,
        playStyle,
        limit: LIMIT,
      });
      if (!result) {
        throw new Error(`Version ${version}: API disappeared while fetching`);
      }
      entry[key].push({ grade: grade.name, count: result.count });
    }
  }
  console.log(`Version ${version}: fetched.`);
  return entry;
}

async function scrapeDanPopulation() {
  try {
    const currentVersion = await fetchCurrentVersion();
    console.log(`Fetching versions ${FIRST_VERSION} to ${currentVersion}...`);

    const fetched: DanPopulationEntry[] = [];
    for (let version = FIRST_VERSION; version <= currentVersion; version++) {
      const entry = await fetchVersion(version);
      if (entry) {
        fetched.push(entry);
      }
    }

    const existing: DanPopulationEntry[] = fs.existsSync(OUTPUT_FILE)
      ? await fs.readJson(OUTPUT_FILE)
      : [];

    console.log("Writing output files...");
    await writeDocsJson(OUTPUT_FILE, mergeByVersion(existing, fetched));

    console.log("Done.");
  } catch (error) {
    console.error("Error during scraping:", error);
    process.exit(1);
  }
}

scrapeDanPopulation();
