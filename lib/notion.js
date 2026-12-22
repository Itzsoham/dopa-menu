import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

function loadEnv() {
  const envPath = join(process.cwd(), ".env");
  if (!existsSync(envPath)) return;
  for (const raw of readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf("=");
    if (i > 0) {
      process.env[line.slice(0, i).trim()] ??= line
        .slice(i + 1)
        .trim()
        .replace(/^['"]|['"]$/g, "");
    }
  }
}

loadEnv();

export function token() {
  return process.env.NOTION_TOKEN || "";
}

export function dataSource() {
  return process.env.NOTION_DATA_SOURCE_ID || "";
}

export function makeSession() {
  return randomBytes(32).toString("hex");
}

export function checkPassword(candidate) {
  const expected = process.env.DOPA_PASSWORD || "";
  if (!candidate || !expected) return false;
  return timingSafeEqual(
    createHash("sha256").update(candidate).digest(),
    createHash("sha256").update(expected).digest()
  );
}

export function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  };
}

export function authorized(req) {
  return Boolean(req.cookies.get("dopa_session")?.value);
}

export async function notion(path, method = "GET", payload) {
  if (!token() || !dataSource()) {
    throw new Error("Notion sync is not configured.");
  }

  const r = await fetch(`https://api.notion.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token()}`,
      "Notion-Version": "2025-09-03",
      "Content-Type": "application/json",
    },
    body: payload ? JSON.stringify(payload) : undefined,
  });

  const text = await r.text();
  let result = {};
  if (text) {
    try {
      result = JSON.parse(text);
    } catch {
      result = { message: text };
    }
  }

  if (!r.ok) {
    throw new Error(result.message || `Notion request failed (${r.status})`);
  }
  return result;
}

export function itemFromPage(page) {
  const p = page?.properties || {};
  const txt = (v) => (Array.isArray(v) ? v.map((x) => x.plain_text || "").join("") : "");
  const multi = (v) => (Array.isArray(v?.multi_select) ? v.multi_select.map((x) => x.name).filter(Boolean) : []);

  return {
    id: page.id,
    activity: txt(p.Activity?.title),
    active: Boolean(p.Active?.checkbox),
    description: txt(p.Description?.rich_text),
    menu: p.Menu?.select?.name || "",
    location: multi(p.Location),
    energy: multi(p.Energy),
    time: p.Time?.select?.name || "",
    need: multi(p.Need),
    cost: p.Cost?.select?.name || "",
    requirements: multi(p.Requirements),
    createdAt: p.Added?.created_time || page.created_time || "",
    lastEditedAt: p["Last edited"]?.last_edited_time || page.last_edited_time || "",
    url: page.url || "",
  };
}

export function properties(x) {
  const rich = (s) => (s ? [{ type: "text", text: { content: s } }] : []);
  const multi = (arr) =>
    Array.isArray(arr) ? arr.filter(Boolean).map((name) => ({ name })) : [];

  return {
    Activity: { title: rich((x.activity || "").trim()) },
    Description: { rich_text: rich((x.description || "").trim()) },
    Menu: x.menu ? { select: { name: x.menu } } : { select: null },
    Location: { multi_select: multi(x.location) },
    Energy: { multi_select: multi(x.energy) },
    Time: x.time ? { select: { name: x.time } } : { select: null },
    Need: { multi_select: multi(x.need) },
    Cost: x.cost ? { select: { name: x.cost } } : { select: null },
    Requirements: { multi_select: multi(x.requirements) },
    Active: { checkbox: Boolean(x.active) },
  };
}

export async function queryAllActiveItems() {
  const seen = new Set();
  const items = [];
  let startCursor;

  while (true) {
    const payload = {
      page_size: 100,
      ...(startCursor ? { start_cursor: startCursor } : {}),
    };
    const data = await notion(`/data_sources/${dataSource()}/query`, "POST", payload);

    for (const page of data.results || []) {
      if (!page?.id || seen.has(page.id)) continue;
      seen.add(page.id);
      const item = itemFromPage(page);
      if (item.active) {
        items.push(item);
      }
    }

    if (!data.has_more || !data.next_cursor) break;
    startCursor = data.next_cursor;
  }

  return items;
}
