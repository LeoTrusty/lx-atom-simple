import { readdir, stat } from "node:fs/promises";
import * as path from "node:path";
import type { CommitInput, CommitResult } from "./types";

/** Host receipt: ≥2 html pages before any preview pointer update. */
export async function commitPreviewRevision(
  input: CommitInput,
): Promise<CommitResult> {
  const entries = await walkHtml(input.taskRoot);
  const pageCount = entries.length;
  if (pageCount < 2) {
    return {
      ok: false,
      pageCount,
      reason: `need ≥2 html pages, found ${pageCount}`,
    };
  }
  return {
    ok: true,
    pageCount,
    blobPrefix: `sites/${input.projectId}/rev/${input.revisionId}/`,
  };
}

async function walkHtml(dir: string): Promise<string[]> {
  const out: string[] = [];
  let names: string[];
  try {
    names = await readdir(dir);
  } catch {
    return out;
  }
  for (const name of names) {
    const full = path.join(dir, name);
    const s = await stat(full);
    if (s.isDirectory()) {
      out.push(...(await walkHtml(full)));
    } else if (name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}
