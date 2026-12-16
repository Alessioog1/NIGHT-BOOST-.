import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../lib/auth";
import { DEFAULT_PRICES, ensureSchema, getDbPool } from "../../../lib/db";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSchema();
    const db = getDbPool();
    const result = await db.query(`SELECT value FROM app_settings WHERE key = 'config'`);
    const config = result.rows[0]?.value || {
      gcRewardPrice: 14.25,
      notifyEmail: process.env.ORDER_NOTIFY_EMAIL || "",
      prices: DEFAULT_PRICES,
    };

    if (!isAdminAuthenticated()) {
      return NextResponse.json({
        gcRewardPrice: config.gcRewardPrice,
        prices: config.prices,
      });
    }

    return NextResponse.json(config);
  } catch (error) {
    console.error("Settings GET error:", error);
    return NextResponse.json({
      gcRewardPrice: 14.25,
      prices: DEFAULT_PRICES,
    });
  }
}

export async function PUT(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const db = getDbPool();
    const body = await request.json();

    const updated = {
      gcRewardPrice: Math.max(0, Number(body.gcRewardPrice) || 0),
      notifyEmail: String(body.notifyEmail || "").trim(),
      prices: body.prices || DEFAULT_PRICES,
    };

    await db.query(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ('config', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = NOW()`,
      [JSON.stringify(updated)]
    );

    return NextResponse.json(updated);
  } catch (error) {
    console.error("Settings PUT error:", error);
    return NextResponse.json({ error: "Speichern fehlgeschlagen." }, { status: 500 });
  }
}
