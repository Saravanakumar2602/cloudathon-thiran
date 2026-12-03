import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    app: process.env.NEXT_PUBLIC_APP_NAME ?? "Cloudathon Thiran Test App",
    environment: process.env.NODE_ENV ?? "development",
    timestamp: new Date().toISOString(),
    runtime: {
      node: process.version,
      platform: process.platform,
    },
  });
}
