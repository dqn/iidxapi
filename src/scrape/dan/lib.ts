export interface DanPopulationEntry {
  version: number;
  sp: { grade: string; count: number }[];
  dp: { grade: string; count: number }[];
}

export interface Grade {
  id: number;
  name: string;
}

export interface DaniRequest {
  gradeId: number;
  playStyle: 0 | 1;
  limit: number;
}

interface DaniResponse {
  status: number;
  grade_id: number;
  play_style: number;
  grade_list: Grade[];
  list: unknown[];
}

// Counts the players listed for one grade in a 段位認定者総覧 API response.
export function countPlayers(
  response: unknown,
  request: DaniRequest,
): { count: number; gradeList: Grade[] } {
  const r = (response ?? {}) as Partial<DaniResponse>;
  if (r.status !== 0) {
    throw new Error(`Unexpected status: ${String(r.status)}`);
  }
  if (r.grade_id !== request.gradeId || r.play_style !== request.playStyle) {
    throw new Error(
      `Got grade ${r.grade_id} / play style ${r.play_style}, expected ${request.gradeId} / ${request.playStyle}`,
    );
  }
  if (!Array.isArray(r.list) || !Array.isArray(r.grade_list)) {
    throw new Error("Unexpected response shape");
  }
  if (r.list.length >= request.limit) {
    throw new Error(
      `List reached the limit (${request.limit}) and may be truncated`,
    );
  }
  return {
    count: r.list.length,
    gradeList: r.grade_list.map(({ id, name }) => ({ id, name })),
  };
}

// Reads the version from the URL that https://p.eagate.573.jp/game/2dx/ redirects to.
export function parseCurrentVersion(url: string): number {
  const match = url.match(/\/game\/2dx\/(\d+)\//);
  if (!match) {
    throw new Error(`No version in URL: ${url}`);
  }
  return Number(match[1]);
}

// Keeps versions whose site no longer serves the API.
export function mergeByVersion(
  existing: DanPopulationEntry[],
  fetched: DanPopulationEntry[],
): DanPopulationEntry[] {
  const byVersion = new Map(existing.map((entry) => [entry.version, entry]));
  for (const entry of fetched) {
    byVersion.set(entry.version, entry);
  }
  return [...byVersion.values()].sort((a, b) => a.version - b.version);
}
