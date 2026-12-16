import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "../../../lib/auth";
import { ensureSchema, getDbPool } from "../../../lib/db";
export const dynamic = "force-dynamic";
const reviewCooldown = new Map();

export async function GET(request) {
  try {
    await ensureSchema();
    const db = getDbPool();
    const { searchParams } = new URL(request.url);
    const includeUnapproved = searchParams.get("all") === "1" && isAdminAuthenticated();

    const query = includeUnapproved
      ? `SELECT id, discord_tag, rating, comment, approved, created_at FROM reviews ORDER BY created_at DESC`
      : `SELECT id, discord_tag, rating, comment, approved, created_at FROM reviews WHERE approved = TRUE ORDER BY created_at DESC`;

    const result = await db.query(query);
    return NextResponse.json({ reviews: result.rows });
  } catch (error) {
    console.error("Reviews GET error:", error);
    return NextResponse.json({ reviews: [] });
  }
}

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    if (now - (reviewCooldown.get(ip) || 0) < 30000) {
      return NextResponse.json(
        { error: "Bitte warte kurz, bevor du eine weitere Bewertung absendest." },
        { status: 429 }
      );
    }

    const { discord_tag, rating, comment, website_hp } = await request.json();
    if (website_hp) {
      return NextResponse.json({ error: "Spam erkannt." }, { status: 400 });
    }

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: "Bitte 1 bis 5 Sterne auswählen." }, { status: 400 });
    }

    if (!comment || String(comment).trim().length < 6) {
      return NextResponse.json(
        { error: "Bitte schreibe einen kurzen Bewertungstext (mind. 6 Zeichen)." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const db = getDbPool();

    await db.query(
      `INSERT INTO reviews (discord_tag, rating, comment, approved)
       VALUES ($1, $2, $3, FALSE)`,
      [
        discord_tag ? String(discord_tag).trim() : null,
        numRating,
        String(comment).trim().slice(0, 600),
      ]
    );

    reviewCooldown.set(ip, now);
    return NextResponse.json(
      { message: "Danke! Deine Bewertung wurde gespeichert und erscheint nach Freigabe." },
      { status: 201 }
    );
  } catch (error) {
    console.error("Reviews POST error:", error);
    return NextResponse.json({ error: "Bewertung konnte nicht gespeichert werden." }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const db = getDbPool();
    const { id, approved } = await request.json();
    await db.query(`UPDATE reviews SET approved = $1 WHERE id = $2`, [Boolean(approved), Number(id)]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Moderation fehlgeschlagen." }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const db = getDbPool();
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get("id"));
    await db.query(`DELETE FROM reviews WHERE id = $1`, [id]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Löschen fehlgeschlagen." }, { status: 500 });
  }
}
