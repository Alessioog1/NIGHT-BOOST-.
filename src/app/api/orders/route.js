import crypto from "crypto";
import { NextResponse } from "next/server";
import { Resend } from "resend";
import { isAdminAuthenticated } from "../../../lib/auth";
import { ensureSchema, getDbPool } from "../../../lib/db";
export const dynamic = "force-dynamic";
const recentIpSubmissions = new Map();

export async function GET() {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const db = getDbPool();
    const result = await db.query(
      `SELECT id, order_code, discord_tag, mode, current_rank, target_rank,
              gc_reward, total_price, psc_reference, payment_status, order_status, created_at
       FROM orders
       ORDER BY created_at DESC`
    );
    return NextResponse.json({ orders: result.rows });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Bestellungen konnten nicht geladen werden." }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const now = Date.now();
    const lastSubmit = recentIpSubmissions.get(ip) || 0;
    if (now - lastSubmit < 15000) {
      return NextResponse.json(
        { error: "Bitte warte 15 Sekunden vor einer erneuten Bestellung." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const {
      discord_tag,
      mode,
      current_rank,
      target_rank,
      gc_reward,
      total_price,
      psc_code,
      website_hp,
    } = body;

    if (website_hp) {
      return NextResponse.json({ error: "Spam erkannt." }, { status: 400 });
    }

    if (!discord_tag || !mode || !current_rank || !target_rank || !psc_code) {
      return NextResponse.json(
        { error: "Bitte alle Pflichtfelder vollständig ausfüllen." },
        { status: 400 }
      );
    }

    const normalizedPin = String(psc_code).replace(/[\s-]/g, "");
    if (!/^\d{16}$/.test(normalizedPin)) {
      return NextResponse.json(
        {
          error:
            "Ungültiges Format: Ein Paysafecard-Code besteht aus genau 16 Ziffern. Ungültige Codes werden abgelehnt.",
        },
        { status: 400 }
      );
    }

    if (mode === "1v1" && gc_reward) {
      return NextResponse.json(
        { error: "GC Reward ist nur im 2v2-Modus verfügbar." },
        { status: 400 }
      );
    }

    await ensureSchema();
    const db = getDbPool();

    const pinHash = crypto.createHash("sha256").update(normalizedPin).digest("hex");
    const maskedPin = `${normalizedPin.slice(0, 4)}-****-****-${normalizedPin.slice(-4)} (${pinHash.slice(0, 8)})`;

    const duplicate = await db.query(
      `SELECT id FROM orders WHERE psc_reference LIKE $1`,
      [`%${pinHash.slice(0, 8)}%`]
    );
    if (duplicate.rows.length > 0) {
      return NextResponse.json(
        { error: "Dieser Paysafecard-Code wurde bereits für eine Bestellung eingereicht." },
        { status: 409 }
      );
    }

    const orderCode = `NB-${Math.floor(100000 + Math.random() * 900000)}`;
    const initialPaymentStatus = process.env.PAYSAFECARD_API_KEY
      ? "Gateway-Prüfung läuft"
      : "Ausstehend (Prüfung erforderlich)";

    const result = await db.query(
      `INSERT INTO orders (
        order_code, discord_tag, mode, current_rank, target_rank,
        gc_reward, total_price, psc_reference, payment_status, order_status, client_ip
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Offen', $10)
      RETURNING id, order_code, discord_tag, mode, current_rank, target_rank,
                gc_reward, total_price, payment_status, order_status, created_at`,
      [
        orderCode,
        String(discord_tag).trim(),
        String(mode).trim(),
        String(current_rank).trim(),
        String(target_rank).trim(),
        Boolean(gc_reward),
        Number(total_price) || 0,
        maskedPin,
        initialPaymentStatus,
        ip,
      ]
    );

    recentIpSubmissions.set(ip, now);
    const createdOrder = result.rows[0];

    const settingsRes = await db.query(`SELECT value FROM app_settings WHERE key = 'config'`);
    const notifyTo =
      settingsRes.rows[0]?.value?.notifyEmail || process.env.ORDER_NOTIFY_EMAIL;

    if (process.env.RESEND_API_KEY && notifyTo) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: "NIGHT BOOST <onboarding@resend.dev>",
        to: notifyTo,
        subject: `🌙 Neue Bestellung ${createdOrder.order_code} · ${createdOrder.discord_tag}`,
        text: [
          `Neue NIGHT BOOST Bestellung eingegangen!`,
          `----------------------------------------`,
          `Bestellnummer: ${createdOrder.order_code}`,
          `Discord-Name: ${createdOrder.discord_tag}`,
          `Spielmodus: ${createdOrder.mode}`,
          `Aktueller Rang: ${createdOrder.current_rank}`,
          `Zielrang: ${createdOrder.target_rank}`,
          `GC Reward Extra: ${createdOrder.gc_reward ? "Ja" : "Nein"}`,
          `Endpreis: ${Number(createdOrder.total_price).toFixed(2)} €`,
          `Zahlungsstatus: ${createdOrder.payment_status}`,
          `PSC-Referenz: ${maskedPin}`,
          `Bestellstatus: ${createdOrder.order_status}`,
        ].join("\n"),
      });
    }

    return NextResponse.json({ order: createdOrder }, { status: 201 });
  } catch (error) {
    console.error("Order POST error:", error);
    return NextResponse.json(
      { error: "Bestellung konnte nicht gespeichert werden." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  if (!isAdminAuthenticated()) {
    return NextResponse.json({ error: "Nicht autorisiert." }, { status: 401 });
  }

  try {
    await ensureSchema();
    const db = getDbPool();
    const { id, order_status, payment_status } = await request.json();

    const allowedOrderStatuses = ["Offen", "Bezahlt", "In Bearbeitung", "Abgeschlossen"];
    const allowedPaymentStatuses = [
      "Ausstehend (Prüfung erforderlich)",
      "Bezahlt",
      "Abgelehnt / Ungültig",
    ];

    if (order_status && !allowedOrderStatuses.includes(order_status)) {
      return NextResponse.json({ error: "Ungültiger Bestellstatus." }, { status: 400 });
    }
    if (payment_status && !allowedPaymentStatuses.includes(payment_status)) {
      return NextResponse.json({ error: "Ungültiger Zahlungsstatus." }, { status: 400 });
    }

    const result = await db.query(
      `UPDATE orders
       SET order_status = COALESCE($1, order_status),
           payment_status = COALESCE($2, payment_status)
       WHERE id = $3
       RETURNING id, order_code, discord_tag, mode, current_rank, target_rank,
                 gc_reward, total_price, psc_reference, payment_status, order_status, created_at`,
      [order_status || null, payment_status || null, Number(id)]
    );

    return NextResponse.json({ order: result.rows[0] });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ error: "Status-Update fehlgeschlagen." }, { status: 500 });
  }
}
