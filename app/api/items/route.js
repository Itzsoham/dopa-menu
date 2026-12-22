import { NextResponse } from "next/server";
import {
  authorized,
  notion,
  dataSource,
  itemFromPage,
  properties,
  queryAllActiveItems,
} from "@/lib/notion";

export const runtime = "nodejs";

export async function GET(req) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Please unlock your menu first." }, { status: 401 });
  }
  try {
    const items = await queryAllActiveItems();
    return NextResponse.json({ items });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Please unlock your menu first." }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body?.activity?.trim()) {
      return NextResponse.json({ error: "Activity name is required." }, { status: 400 });
    }
    const payload = { ...body, active: true };
    const page = await notion("/pages", "POST", {
      parent: { type: "data_source_id", data_source_id: dataSource() },
      properties: properties(payload),
    });
    return NextResponse.json({ item: itemFromPage(page) }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
