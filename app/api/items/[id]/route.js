import { NextResponse } from "next/server";
import { authorized, notion, itemFromPage, properties } from "@/lib/notion";

export const runtime = "nodejs";

export async function PATCH(req, { params }) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Please unlock your menu first." }, { status: 401 });
  }
  try {
    const { id } = await params;
    const body = await req.json();
    if (!body?.activity?.trim()) {
      return NextResponse.json({ error: "Activity name is required." }, { status: 400 });
    }
    const payload = { ...body, active: body.active ?? true };
    const page = await notion(`/pages/${id}`, "PATCH", {
      properties: properties(payload),
    });
    return NextResponse.json({ item: itemFromPage(page) });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Please unlock your menu first." }, { status: 401 });
  }
  try {
    const { id } = await params;
    await notion(`/pages/${id}`, "PATCH", { archived: true });
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
