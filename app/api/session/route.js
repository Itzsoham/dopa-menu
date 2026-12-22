import {NextResponse} from "next/server";import{authorized,token,dataSource}from"@/lib/notion";
export const runtime="nodejs";export async function GET(req){return NextResponse.json({authenticated:authorized(req),configured:Boolean(token()&&dataSource())})}
