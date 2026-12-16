"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import LanguageToggle from "../components/LanguageToggle";

const RANKS_2V2 = [
  "Silver I",
  "Silver II",
  "Silver III",
  "Gold I",
  "Gold II",
  "Gold III",
  "Platinum I",
  "Platinum II",
  "Platinum III",
  "Diamond I",
  "Diamond II",
  "Diamond III",
  "Champion I",
  "Champion II",
  "Champion III",
  "Grand Champion I",
];

const RANKS_1V1 = [
  "Silver I",
  "Silver II",
  "Silver III",
  "Gold I",
  "Gold II",
  "Gold III",
  "Platinum I",
  "Platinum II",
  "Platinum III",
  "Diamond I",
  "Diamond II",
  "Diamond III",
  "Champion I",
];

const FALLBACK_PRICES = {
  "2v2": {
    "Silver I -> Silver II": 2.35,
    "Silver II -> Silver III": 2.35,
    "Silver III -> Gold I": 2.85,
    "Gold I -> Gold II": 2.85,
    "Gold II -> Gold III": 3.3,
    "Gold III -> Platinum I": 3.8,
    "Platinum I -> Platinum II": 4.25,
    "Platinum II -> Platinum III": 4.75,
    "Platinum III -> Diamond I": 5.7,
    "Diamond I -> Diamond II": 6.65,
    "Diamond II -> Diamond III": 7.6,
    "Diamond III -> Champion I": 9.5,
    "Champion I -> Champion II": 11.4,
    "Champion II -> Champion III": 14.25,
    "Champion III -> Grand Champion I": 19.0,
  },
  "1v1": {
    "Silver I -> Silver II": 2.85,
    "Silver II -> Silver III": 2.85,
    "Silver III -> Gold I": 3.3,
    "Gold I -> Gold II": 3.8,
    "Gold II -> Gold III": 4.25,
    "Gold III -> Platinum I": 4.75,
    "Platinum I -> Platinum II": 5.7,
    "Platinum II -> Platinum III": 6.65,
    "Platinum III -> Diamond I": 7.6,
    "Diamond I -> Diamond II": 9.5,
    "Diamond II -> Diamond III": 11.4,
    "Diamond III -> Champion I": 14.25,
  },
};

const DISCORD_SERVER_URL = "https://discord.gg/RNgpuxdq7K";
const DISCORD_PROFILE_URL = "https://discord.com/users/1581753081702391910";

function getRankVisual(rankName) {
  if (rankName.startsWith("Silver")) {
    return { color: "#cbd5e1", glow: "rgba(203, 213, 225, 0.35)", tag: "S" };
  }
  if (rankName.startsWith("Gold")) {
    return { color: "#facc15", glow: "rgba(250, 204, 21, 0.35)", tag: "G" };
  }
  if (rankName.startsWith("Platinum")) {
    return { color: "#38bdf8", glow: "rgba(56, 189, 248, 0.4)", tag: "P" };
  }
  if (rankName.startsWith("Diamond")) {
    return { color: "#60a5fa", glow: "rgba(96, 165, 250, 0.45)", tag: "D" };
  }
  if (rankName.startsWith("Champion")) {
    return { color: "#c084fc", glow: "rgba(192, 132, 252, 0.45)", tag: "C" };
  }
  return { color: "#f43f5e", glow: "rgba(244, 63, 94, 0.5)", tag: "GC" };
}

function RankBadge({ rank, size = 34 }) {
  const { color, glow, tag } = getRankVisual(rank);
  const roman = rank.split(" ").pop();

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: "10px",
        background: "rgba(15, 23, 42, 0.95)",
        border: `1.5px solid ${color}`,
        boxShadow: `0 0 12px ${glow}`,
        color,
        fontWeight: 800,
        fontSize: size * 0.32,
        flexShrink: 0,
      }}
      title={rank}
    >
      {tag}
      <span style={{ fontSize: "0.75em", marginLeft: 1 }}>{roman}</span>
    </span>
  );
}

function MoonLogo({ size = 42 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="moon-float"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nbMoonGrad" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#818CF8" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="29" stroke="url(#nbMoonGrad)" strokeWidth="2" strokeOpacity="0.45" />
      <path
        d="M42.5 44.5C32.8 44.5 25 36.7 25 27C25 20.6 28.4 15 33.5 11.9C32.7 11.8 31.8 11.7 31 11.7C20.3 11.7 11.7 20.3 11.7 31C11.7 41.7 20.3 50.3 31 50.3C38.6 50.3 45.2 45.9 48.3 39.5C46.6 42.5 44.7 44.5 42.5 44.5Z"
        fill="url(#nbMoonGrad)"
      />
      <path d="M46 16L47.6 20.4L52 22L47.6 23.6L46 28L44.4 23.6L40 22L44.4 20.4L46 16Z" fill="#38BDF8" />
    </svg>
  );
}

export default function NightBoostHome() {
  const shopRef = useRef(null);

  const [mode, setMode] = useState("2v2");
  const [currentIdx, setCurrentIdx] = useState(6); // Platinum I
  const [targetIdx, setTargetIdx] = useState(9); // Diamond I
  const [gcReward, setGcReward] = useState(false);

  const [prices, setPrices] = useState(FALLBACK_PRICES);
  const [gcRewardPrice, setGcRewardPrice] = useState(14.25);

  const [discordTag, setDiscordTag] = useState("");
  const [pscCode, setPscCode] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [orderError, setOrderError] = useState("");

  const [reviews, setReviews] = useState([]);
  const [reviewDiscord, setReviewDiscord] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewStatus, setReviewStatus] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [legalModal, setLegalModal] = useState(null);

  // Admin State
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminAuthed, setAdminAuthed] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminLoginError, setAdminLoginError] = useState("");
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminReviews, setAdminReviews] = useState([]);
  const [notifyEmailInput, setNotifyEmailInput] = useState("");
  const [adminSaveMsg, setAdminSaveMsg] = useState("");

  const activeRanks = mode === "2v2" ? RANKS_2V2 : RANKS_1V1;

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.prices) setPrices(data.prices);
        if (typeof data.gcRewardPrice === "number") setGcRewardPrice(data.gcRewardPrice);
        if (typeof data.notifyEmail === "string") setNotifyEmailInput(data.notifyEmail);
      })
      .catch(() => {});

    fetch("/api/reviews")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.reviews)) setReviews(data.reviews);
      })
      .catch(() => {});

    fetch("/api/admin/login")
      .then((r) => r.json())
      .then((data) => {
        if (data.authenticated) {
          setAdminAuthed(true);
          loadAdminData();
        }
      })
      .catch(() => {});
  }, []);

  function selectModeAndScroll(newMode) {
    setMode(newMode);
    const list = newMode === "2v2" ? RANKS_2V2 : RANKS_1V1;
    if (currentIdx >= list.length - 1) setCurrentIdx(0);
    if (targetIdx >= list.length) setTargetIdx(list.length - 1);
    if (newMode === "1v1") setGcReward(false);
    shopRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const priceBreakdown = useMemo(() => {
    const list = mode === "2v2" ? RANKS_2V2 : RANKS_1V1;
    const safeCurrent = Math.min(currentIdx, list.length - 2);
    const safeTarget = Math.min(targetIdx, list.length - 1);

    if (safeTarget <= safeCurrent) {
      return { steps: [], rankTotal: 0, rewardTotal: 0, total: 0 };
    }

    const modeTable = prices[mode] || FALLBACK_PRICES[mode];
    const steps = [];
    let rankTotal = 0;

    for (let i = safeCurrent; i < safeTarget; i++) {
      const key = `${list[i]} -> ${list[i + 1]}`;
      const stepPrice = Number(modeTable[key] ?? 4.5);
      steps.push({ label: key, price: stepPrice });
      rankTotal += stepPrice;
    }

    const rewardTotal = mode === "2v2" && gcReward ? Number(gcRewardPrice || 0) : 0;
    const total = Number((rankTotal + rewardTotal).toFixed(2));

    return {
      steps,
      rankTotal: Number(rankTotal.toFixed(2)),
      rewardTotal: Number(rewardTotal.toFixed(2)),
      total,
    };
  }, [mode, currentIdx, targetIdx, prices, gcReward, gcRewardPrice]);

  async function loadAdminData() {
    try {
      const [ordersRes, reviewsRes, settingsRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/reviews?all=1"),
        fetch("/api/settings"),
      ]);
      if (ordersRes.ok) {
        const d = await ordersRes.json();
        setAdminOrders(d.orders || []);
      }
      if (reviewsRes.ok) {
        const d = await reviewsRes.json();
        setAdminReviews(d.reviews || []);
      }
      if (settingsRes.ok) {
        const d = await settingsRes.json();
        if (d.prices) setPrices(d.prices);
        if (typeof d.gcRewardPrice === "number") setGcRewardPrice(d.gcRewardPrice);
        if (typeof d.notifyEmail === "string") setNotifyEmailInput(d.notifyEmail);
      }
    } catch {}
  }

  async function handleOrderSubmit(e) {
    e.preventDefault();
    setOrderError("");
    setOrderResult(null);

    const list = mode === "2v2" ? RANKS_2V2 : RANKS_1V1;
    if (!discordTag.trim()) {
      setOrderError("Bitte gib deinen Discord-Namen ein.");
      return;
    }
    if (targetIdx <= currentIdx) {
      setOrderError("Dein Zielrang muss höher als dein aktueller Rang sein.");
      return;
    }
    const cleanDigits = pscCode.replace(/[\s-]/g, "");
    if (!/^\d{16}$/.test(cleanDigits)) {
      setOrderError("Bitte gib einen gültigen 16-stelligen Paysafecard-Code ein.");
      return;
    }

    setSubmittingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discord_tag: discordTag.trim(),
          mode,
          current_rank: list[currentIdx],
          target_rank: list[targetIdx],
          gc_reward: mode === "2v2" ? gcReward : false,
          total_price: priceBreakdown.total,
          psc_code: cleanDigits,
          website_hp: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Bestellung fehlgeschlagen.");

      setOrderResult(data.order);
      setDiscordTag("");
      setPscCode("");
      if (adminAuthed) loadAdminData();
    } catch (err) {
      setOrderError(err.message);
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleReviewSubmit(e) {
    e.preventDefault();
    setReviewError("");
    setReviewStatus("");

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          discord_tag: reviewDiscord.trim(),
          rating: reviewRating,
          comment: reviewComment.trim(),
          website_hp: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fehler beim Absenden.");

      setReviewStatus(data.message);
      setReviewDiscord("");
      setReviewComment("");
      setReviewRating(5);
    } catch (err) {
      setReviewError(err.message);
    }
  }

  async function handleAdminLogin(e) {
    e.preventDefault();
    setAdminLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: adminPassword }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAdminLoginError(data.error || "Anmeldung fehlgeschlagen.");
      return;
    }
    setAdminPassword("");
    setAdminAuthed(true);
    loadAdminData();
  }

  async function handleAdminLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAdminAuthed(false);
  }

  async function updateOrder(id, patch) {
    const res = await fetch("/api/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...patch }),
    });
    if (res.ok) loadAdminData();
  }

  async function moderateReview(id, approved) {
    await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, approved }),
    });
    loadAdminData();
    const pub = await fetch("/api/reviews").then((r) => r.json());
    if (pub.reviews) setReviews(pub.reviews);
  }

  async function deleteReview(id) {
    await fetch(`/api/reviews?id=${id}`, { method: "DELETE" });
    loadAdminData();
    const pub = await fetch("/api/reviews").then((r) => r.json());
    if (pub.reviews) setReviews(pub.reviews);
  }

  async function saveAdminSettings() {
    setAdminSaveMsg("");
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        gcRewardPrice: Number(gcRewardPrice),
        notifyEmail: notifyEmailInput,
        prices,
      }),
    });
    if (res.ok) {
      setAdminSaveMsg("Einstellungen & Preise gespeichert!");
    } else {
      setAdminSaveMsg("Fehler beim Speichern.");
    }
  }

  const openOrdersCount = adminOrders.filter((o) => o.order_status === "Offen").length;

  return (
    <div>
      {/* TOP NAVIGATION */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(4, 6, 13, 0.85)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid rgba(99, 102, 241, 0.22)",
        }}
      >
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            padding: "14px 20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <a href="#" style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <MoonLogo size={40} />
            <div>
              <div style={{ fontWeight: 900, fontSize: "20px", letterSpacing: "0.08em" }}>
                NIGHT <span className="gradient-text">BOOST</span>
              </div>
              <div style={{ fontSize: "11px", color: "#94a3b8", letterSpacing: "0.12em" }}>
                ROCKET LEAGUE COMPETITIVE
              </div>
            </div>
          </a>

          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "20px",
              flexWrap: "wrap",
              fontSize: "14px",
              color: "#cbd5e1",
            }}
          >
            <a href="#angebote">Angebote</a>
            <a href="#warum">Warum NIGHT BOOST?</a>
            <a href="#ablauf">Ablauf</a>
            <a href="#bewertungen">Bewertungen</a>
            <a href="#support">Discord Support</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <a
              href={DISCORD_SERVER_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: "9px 14px", fontSize: "13px" }}
            >
              JOIN OUR DISCORD
            </a>
            <a
              href="#angebote"
              className="btn-primary"
              style={{ padding: "9px 16px", fontSize: "13px" }}
            >
              SHOP ÖFFNEN
            </a>
            <button
              type="button"
              onClick={() => setAdminOpen((v) => !v)}
              style={{
                background: "rgba(15, 23, 42, 0.9)",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                color: "#94a3b8",
                padding: "9px 12px",
                borderRadius: "10px",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              {adminOpen ? "Admin ×" : "Admin"}
            </button>
          </div>
        </div>
      </header>

      {/* GESCHÜTZTES ADMIN DASHBOARD */}
      {adminOpen && (
        <section style={{ maxWidth: "1180px", margin: "24px auto 0", padding: "0 20px" }}>
          <div className="neon-card" style={{ padding: "24px", borderColor: "#a855f7" }}>
            {!adminAuthed ? (
              <form
                onSubmit={handleAdminLogin}
                style={{ maxWidth: "400px", margin: "0 auto", textAlign: "center" }}
              >
                <h2 style={{ marginTop: 0 }}>Admin-Login</h2>
                <p style={{ color: "#94a3b8", fontSize: "14px" }}>
                  Geschützter Bereich für Bestellungen, Preise & Bewertungen.
                </p>
                <input
                  type="password"
                  placeholder="Admin-Passwort eingeben"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "11px 14px",
                    borderRadius: "10px",
                    background: "#04060d",
                    border: "1px solid #334155",
                    color: "#f8fafc",
                    marginBottom: "12px",
                  }}
                />
                {adminLoginError && (
                  <p style={{ color: "#f87171", fontSize: "13px", marginTop: 0 }}>{adminLoginError}</p>
                )}
                <button type="submit" className="btn-primary" style={{ width: "100%", padding: "11px" }}>
                  Einloggen
                </button>
              </form>
            ) : (
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                    borderBottom: "1px solid rgba(148,163,184,0.2)",
                    paddingBottom: "14px",
                    marginBottom: "20px",
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0 }}>
                      NIGHT BOOST · Admin-Dashboard{" "}
                      {openOrdersCount > 0 && (
                        <span
                          style={{
                            marginLeft: "10px",
                            background: "#ef4444",
                            color: "#fff",
                            fontSize: "12px",
                            padding: "3px 9px",
                            borderRadius: "999px",
                          }}
                        >
                          {openOrdersCount} Neu / Offen
                        </span>
                      )}
                    </h2>
                  </div>
                  <div style={{ display: "flex", gap: "10px" }}>
                    <button
                      type="button"
                      onClick={loadAdminData}
                      className="btn-secondary"
                      style={{ padding: "8px 14px", fontSize: "13px" }}
                    >
                      Aktualisieren
                    </button>
                    <button
                      type="button"
                      onClick={handleAdminLogout}
                      style={{
                        background: "#1e293b",
                        color: "#f8fafc",
                        border: "1px solid #334155",
                        borderRadius: "10px",
                        padding: "8px 14px",
                        cursor: "pointer",
                      }}
                    >
                      Logout
                    </button>
                  </div>
                </div>

                {/* BESTELLUNGEN */}
                <h3>Bestellungen ({adminOrders.length})</h3>
                {adminOrders.length === 0 ? (
                  <p style={{ color: "#94a3b8" }}>Noch keine Bestellungen vorhanden.</p>
                ) : (
                  <div style={{ overflowX: "auto", marginBottom: "28px" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "13px" }}>
                      <thead>
                        <tr style={{ textAlign: "left", borderBottom: "1px solid #334155", color: "#94a3b8" }}>
                          <th style={{ padding: "8px" }}>Code</th>
                          <th style={{ padding: "8px" }}>Discord</th>
                          <th style={{ padding: "8px" }}>Boost</th>
                          <th style={{ padding: "8px" }}>Preis</th>
                          <th style={{ padding: "8px" }}>PSC-Ref</th>
                          <th style={{ padding: "8px" }}>Zahlung</th>
                          <th style={{ padding: "8px" }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {adminOrders.map((o) => (
                          <tr key={o.id} style={{ borderBottom: "1px solid rgba(51,65,85,0.5)" }}>
                            <td style={{ padding: "8px", fontWeight: 700 }}>{o.order_code}</td>
                            <td style={{ padding: "8px" }}>{o.discord_tag}</td>
                            <td style={{ padding: "8px" }}>
                              {o.mode} · {o.current_rank} → {o.target_rank}
                              {o.gc_reward ? " (+GC Reward)" : ""}
                            </td>
                            <td style={{ padding: "8px", color: "#38bdf8", fontWeight: 700 }}>
                              {Number(o.total_price).toFixed(2)} €
                            </td>
                            <td style={{ padding: "8px", fontFamily: "monospace" }}>{o.psc_reference}</td>
                            <td style={{ padding: "8px" }}>
                              <select
                                value={o.payment_status}
                                onChange={(e) => updateOrder(o.id, { payment_status: e.target.value })}
                                style={{
                                  background: "#04060d",
                                  color: "#f8fafc",
                                  border: "1px solid #334155",
                                  borderRadius: "6px",
                                  padding: "4px 6px",
                                }}
                              >
                                <option value="Ausstehend (Prüfung erforderlich)">Ausstehend</option>
                                <option value="Bezahlt">Bezahlt</option>
                                <option value="Abgelehnt / Ungültig">Abgelehnt / Ungültig</option>
                              </select>
                            </td>
                            <td style={{ padding: "8px" }}>
                              <select
                                value={o.order_status}
                                onChange={(e) => updateOrder(o.id, { order_status: e.target.value })}
                                style={{
                                  background: "#04060d",
                                  color: "#f8fafc",
                                  border: "1px solid #334155",
                                  borderRadius: "6px",
                                  padding: "4px 6px",
                                }}
                              >
                                <option value="Offen">Offen</option>
                                <option value="Bezahlt">Bezahlt</option>
                                <option value="In Bearbeitung">In Bearbeitung</option>
                                <option value="Abgeschlossen">Abgeschlossen</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* BEWERTUNGEN MODERIEREN */}
                <h3>Bewertungen moderieren ({adminReviews.length})</h3>
                {adminReviews.length === 0 ? (
                  <p style={{ color: "#94a3b8" }}>Keine Bewertungen eingegangen.</p>
                ) : (
                  <div style={{ display: "grid", gap: "10px", marginBottom: "28px" }}>
                    {adminReviews.map((rev) => (
                      <div
                        key={rev.id}
                        style={{
                          padding: "12px",
                          borderRadius: "10px",
                          background: "#04060d",
                          border: "1px solid #1e293b",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "12px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <strong>{rev.discord_tag || "Anonym"}</strong> · {"★".repeat(rev.rating)} ·{" "}
                          <span style={{ color: rev.approved ? "#4ade80" : "#facc15" }}>
                            {rev.approved ? "Veröffentlicht" : "Wartet auf Freigabe"}
                          </span>
                          <p style={{ margin: "4px 0 0", color: "#cbd5e1" }}>{rev.comment}</p>
                        </div>
                        <div style={{ display: "flex", gap: "8px" }}>
                          <button
                            type="button"
                            onClick={() => moderateReview(rev.id, !rev.approved)}
                            className="btn-secondary"
                            style={{ padding: "6px 12px", fontSize: "12px" }}
                          >
                            {rev.approved ? "Verbergen" : "Freigeben"}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            style={{
                              background: "#7f1d1d",
                              color: "#fecaca",
                              border: "none",
                              borderRadius: "8px",
                              padding: "6px 10px",
                              fontSize: "12px",
                              cursor: "pointer",
                            }}
                          >
                            Löschen
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* PREISE & E-MAIL EINSTELLUNGEN */}
                <h3>Preise, GC-Reward & E-Mail-Benachrichtigungen</h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                    gap: "14px",
                    marginBottom: "18px",
                  }}
                >
                  <div>
                    <label style={{ display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "4px" }}>
                      Benachrichtigungs-E-Mail
                    </label>
                    <input
                      type="email"
                      value={notifyEmailInput}
                      onChange={(e) => setNotifyEmailInput(e.target.value)}
                      placeholder="deine@email.de"
                      style={{
                        width: "100%",
                        padding: "9px",
                        borderRadius: "8px",
                        background: "#04060d",
                        border: "1px solid #334155",
                        color: "#f8fafc",
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "13px", color: "#94a3b8", marginBottom: "4px" }}>
                      GC Reward Aufpreis (€)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      value={gcRewardPrice}
                      onChange={(e) => setGcRewardPrice(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px",
                        borderRadius: "8px",
                        background: "#04060d",
                        border: "1px solid #334155",
                        color: "#f8fafc",
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                    gap: "16px",
                    marginBottom: "16px",
                  }}
                >
                  {["2v2", "1v1"].map((m) => (
                    <div
                      key={m}
                      style={{
                        background: "#04060d",
                        padding: "14px",
                        borderRadius: "10px",
                        border: "1px solid #1e293b",
                      }}
                    >
                      <h4 style={{ marginTop: 0 }}>{m} Rang-Stufenpreise (€)</h4>
                      {Object.entries(prices[m] || {}).map(([stepKey, val]) => (
                        <div
                          key={stepKey}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "6px",
                            fontSize: "12px",
                          }}
                        >
                          <span>{stepKey}</span>
                          <input
                            type="number"
                            step="0.05"
                            value={val}
                            onChange={(e) =>
                              setPrices((prev) => ({
                                ...prev,
                                [m]: {
                                  ...prev[m],
                                  [stepKey]: Number(e.target.value),
                                },
                              }))
                            }
                            style={{
                              width: "78px",
                              padding: "4px 6px",
                              borderRadius: "6px",
                              background: "#0f172a",
                              border: "1px solid #334155",
                              color: "#f8fafc",
                              textAlign: "right",
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={saveAdminSettings}
                  className="btn-primary"
                  style={{ padding: "10px 20px" }}
                >
                  Einstellungen speichern
                </button>
                {adminSaveMsg && (
                  <span style={{ marginLeft: "12px", color: "#4ade80", fontSize: "14px" }}>
                    {adminSaveMsg}
                  </span>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {/* HERO BEREICH */}
      <section
        style={{
          maxWidth: "1180px",
          margin: "0 auto",
          padding: "68px 20px 52px",
          textAlign: "center",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            padding: "7px 16px",
            borderRadius: "999px",
            background: "rgba(56, 189, 248, 0.1)",
            border: "1px solid rgba(56, 189, 248, 0.32)",
            color: "#38bdf8",
            fontSize: "13px",
            fontWeight: 700,
            marginBottom: "22px",
          }}
        >
          <span>🌙</span>
          <span>COMPETITIVE ROCKET LEAGUE BOOSTING · ~5 % GÜNSTIGER</span>
        </div>

        <div style={{ display: "flex", justifyContent: "center", marginBottom: "18px" }}>
          <MoonLogo size={76} />
        </div>

        <h1
          style={{
            fontSize: "clamp(36px, 6vw, 66px)",
            fontWeight: 900,
            lineHeight: 1.06,
            margin: "0 auto 18px",
            maxWidth: "900px",
            letterSpacing: "0.02em",
          }}
        >
          REACH YOUR <span className="gradient-text">NEXT RANK.</span>
        </h1>

        <p
          style={{
            fontSize: "clamp(16px, 2.2vw, 20px)",
            color: "#cbd5e1",
            maxWidth: "700px",
            margin: "0 auto 34px",
            lineHeight: 1.6,
          }}
        >
          Your rank. Your goal. Our boost. Take your Rocket League gameplay to the next level with{" "}
          <strong>NIGHT BOOST</strong>.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            gap: "16px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => selectModeAndScroll("2v2")}
            className="btn-primary"
            style={{ padding: "16px 32px", fontSize: "16px", letterSpacing: "0.04em" }}
          >
            START 2V2 BOOST
          </button>
          <button
            type="button"
            onClick={() => selectModeAndScroll("1v1")}
            className="btn-secondary"
            style={{ padding: "16px 32px", fontSize: "16px", letterSpacing: "0.04em" }}
          >
            START 1V1 BOOST
          </button>
        </div>
      </section>

      {/* BOOSTING-ANGEBOTE & BESTELLSYSTEM */}
      <section
        id="angebote"
        ref={shopRef}
        style={{ maxWidth: "1180px", margin: "0 auto", padding: "36px 20px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <h2 style={{ fontSize: "32px", margin: "0 0 8px" }}>
            Unsere <span className="gradient-text">Boosting-Angebote</span>
          </h2>
          <p style={{ color: "#94a3b8", margin: 0 }}>
            Wähle deinen Modus, deinen aktuellen Rang und dein Ziel – der Preis berechnet sich automatisch.
          </p>
        </div>

        {/* KATEGORIE-TABS */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setMode("2v2");
              if (targetIdx >= RANKS_2V2.length) setTargetIdx(RANKS_2V2.length - 1);
            }}
            className="neon-card"
            style={{
              padding: "20px",
              textAlign: "left",
              cursor: "pointer",
              borderColor: mode === "2v2" ? "#38bdf8" : undefined,
              boxShadow: mode === "2v2" ? "0 0 28px rgba(56, 189, 248, 0.25)" : undefined,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 900, fontSize: "20px", color: "#38bdf8" }}>2v2 Boosting</span>
              <span style={{ fontSize: "12px", color: "#cbd5e1" }}>Silver I – Grand Champion I</span>
            </div>
            <p style={{ margin: "8px 0 0", color: "#94a3b8", fontSize: "14px" }}>
              Alle Ränge bis GC1 inkl. optionalem Grand Champion Season Reward.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("1v1");
              setGcReward(false);
              if (currentIdx >= RANKS_1V1.length - 1) setCurrentIdx(0);
              if (targetIdx >= RANKS_1V1.length) setTargetIdx(RANKS_1V1.length - 1);
            }}
            className="neon-card"
            style={{
              padding: "20px",
              textAlign: "left",
              cursor: "pointer",
              borderColor: mode === "1v1" ? "#a855f7" : undefined,
              boxShadow: mode === "1v1" ? "0 0 28px rgba(168, 85, 247, 0.28)" : undefined,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 900, fontSize: "20px", color: "#c084fc" }}>1v1 Boosting</span>
              <span style={{ fontSize: "12px", color: "#cbd5e1" }}>Silver I – Champion I</span>
            </div>
            <p style={{ margin: "8px 0 0", color: "#94a3b8", fontSize: "14px" }}>
              Gezielter 1v1-Rankup von Silver bis Champion 1 mit transparenter Stufenberechnung.
            </p>
          </button>
        </div>

        {/* RANG-ÜBERSICHT MIT ICONS */}
        <div className="neon-card" style={{ padding: "20px", marginBottom: "24px" }}>
          <div style={{ fontSize: "13px", color: "#94a3b8", marginBottom: "12px" }}>
            Verfügbare Ränge im Modus <strong>{mode}</strong> (klicke zum schnellen Auswählen):
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
              gap: "10px",
            }}
          >
            {activeRanks.map((rank, idx) => {
              const isCurrent = idx === currentIdx;
              const isTarget = idx === targetIdx;
              return (
                <button
                  key={rank}
                  type="button"
                  onClick={() => {
                    if (idx < targetIdx) setCurrentIdx(idx);
                    else setTargetIdx(idx);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    padding: "9px 10px",
                    borderRadius: "10px",
                    background: isTarget
                      ? "rgba(168, 85, 247, 0.2)"
                      : isCurrent
                      ? "rgba(56, 189, 248, 0.18)"
                      : "#04060d",
                    border: isTarget
                      ? "1px solid #a855f7"
                      : isCurrent
                      ? "1px solid #38bdf8"
                      : "1px solid #1e293b",
                    color: "#f8fafc",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <RankBadge rank={rank} size={30} />
                  <div>
                    <div style={{ fontSize: "12px", fontWeight: 700 }}>{rank}</div>
                    {isCurrent && (
                      <div style={{ fontSize: "10px", color: "#38bdf8" }}>Aktuell</div>
                    )}
                    {isTarget && (
                      <div style={{ fontSize: "10px", color: "#c084fc" }}>Zielrang</div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* KALKULATOR + PAYSAFECARD CHECKOUT */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "24px",
          }}
        >
          {/* LINKER BLOCK: RANGAUSWAHL & PREIS */}
          <div className="neon-card" style={{ padding: "24px" }}>
            <h3 style={{ marginTop: 0, fontSize: "20px" }}>1. Rang & Extras wählen ({mode})</h3>

            <div style={{ marginBottom: "16px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "6px" }}>
                Aktueller Rang
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <RankBadge rank={activeRanks[Math.min(currentIdx, activeRanks.length - 1)]} />
                <select
                  value={currentIdx}
                  onChange={(e) => setCurrentIdx(Number(e.target.value))}
                  style={{
                    flex: 1,
                    padding: "11px",
                    borderRadius: "10px",
                    background: "#04060d",
                    border: "1px solid #334155",
                    color: "#f8fafc",
                  }}
                >
                  {activeRanks.slice(0, -1).map((r, idx) => (
                    <option key={r} value={idx}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ marginBottom: "18px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "6px" }}>
                Gewünschter Zielrang
              </label>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <RankBadge rank={activeRanks[Math.min(targetIdx, activeRanks.length - 1)]} />
                <select
                  value={targetIdx}
                  onChange={(e) => setTargetIdx(Number(e.target.value))}
                  style={{
                    flex: 1,
                    padding: "11px",
                    borderRadius: "10px",
                    background: "#04060d",
                    border: "1px solid #334155",
                    color: "#f8fafc",
                  }}
                >
                  {activeRanks.map((r, idx) => (
                    <option key={r} value={idx} disabled={idx <= currentIdx}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {mode === "2v2" && (
              <div
                style={{
                  padding: "14px",
                  borderRadius: "12px",
                  background: "rgba(168, 85, 247, 0.1)",
                  border: "1px solid rgba(168, 85, 247, 0.35)",
                  marginBottom: "18px",
                }}
              >
                <label
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "10px",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={gcReward}
                    onChange={(e) => setGcReward(e.target.checked)}
                    style={{ marginTop: "3px" }}
                  />
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      Grand Champion Reward hinzufügen (+{Number(gcRewardPrice).toFixed(2)} €)
                    </div>
                    <div style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "3px" }}>
                      Nicht im normalen Rang-Boost enthalten – optional dazubuchbar.
                    </div>
                  </div>
                </label>
              </div>
            )}

            {/* PREISAUFSCHLÜSSELUNG */}
            <div
              style={{
                background: "#04060d",
                border: "1px solid #1e293b",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div style={{ fontSize: "12px", color: "#94a3b8", marginBottom: "8px" }}>
                Transparente Preisberechnung (~5 % unter Marktpreis):
              </div>
              {priceBreakdown.steps.length === 0 ? (
                <div style={{ color: "#f87171", fontSize: "13px" }}>
                  Bitte wähle einen Zielrang oberhalb deines aktuellen Rangs.
                </div>
              ) : (
                <>
                  {priceBreakdown.steps.map((s) => (
                    <div
                      key={s.label}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "13px",
                        marginBottom: "4px",
                        color: "#cbd5e1",
                      }}
                    >
                      <span>{s.label}</span>
                      <span>{s.price.toFixed(2)} €</span>
                    </div>
                  ))}
                  {gcReward && mode === "2v2" && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "13px",
                        marginTop: "6px",
                        color: "#c084fc",
                      }}
                    >
                      <span>Extra: GC Season Reward</span>
                      <span>+{priceBreakdown.rewardTotal.toFixed(2)} €</span>
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderTop: "1px solid #1e293b",
                      marginTop: "10px",
                      paddingTop: "10px",
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>Endpreis</span>
                    <span style={{ fontSize: "24px", fontWeight: 900, color: "#38bdf8" }}>
                      {priceBreakdown.total.toFixed(2)} €
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* RECHTER BLOCK: BESTELLFORMULAR & PAYSAFECARD */}
          <form onSubmit={handleOrderSubmit} className="neon-card" style={{ padding: "24px" }}>
            <h3 style={{ marginTop: 0, fontSize: "20px" }}>2. Bestellung & Paysafecard</h3>

            <input
              type="text"
              name="website_hp"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              style={{ display: "none" }}
            />

            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "6px" }}>
                Dein Discord-Name *
              </label>
              <input
                type="text"
                placeholder="z. B. nightplayer"
                value={discordTag}
                onChange={(e) => setDiscordTag(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  borderRadius: "10px",
                  background: "#04060d",
                  border: "1px solid #334155",
                  color: "#f8fafc",
                }}
              />
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "6px" }}>
                Paysafecard-Code (16-stellig) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0000 0000 0000 0000"
                value={pscCode}
                onChange={(e) => setPscCode(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "11px 12px",
                  borderRadius: "10px",
                  background: "#04060d",
                  border: "1px solid #334155",
                  color: "#f8fafc",
                  letterSpacing: "0.08em",
                  fontFamily: "monospace",
                }}
              />
              <p style={{ fontSize: "12px", color: "#94a3b8", margin: "6px 0 0", lineHeight: 1.5 }}>
                Zahlungsart: Ausschließlich <strong>Paysafecard (PSC)</strong>. Mehrfach eingereichte
                oder ungültige Codes werden automatisch abgelehnt. Die Freischaltung auf{" "}
                <em>Bezahlt</em> erfolgt erst nach serverseitiger Zahlungsbestätigung.
              </p>
            </div>

            {orderError && (
              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: "10px",
                  background: "rgba(239, 68, 68, 0.14)",
                  border: "1px solid rgba(239, 68, 68, 0.45)",
                  color: "#fca5a5",
                  fontSize: "13px",
                  marginBottom: "14px",
                }}
              >
                {orderError}
              </div>
            )}

            {orderResult && (
              <div
                style={{
                  padding: "12px 14px",
                  borderRadius: "10px",
                  background: "rgba(34, 197, 94, 0.14)",
                  border: "1px solid rgba(34, 197, 94, 0.45)",
                  color: "#86efac",
                  fontSize: "13px",
                  marginBottom: "14px",
                  lineHeight: 1.5,
                }}
              >
                <strong>Bestellung {orderResult.order_code} eingegangen!</strong>
                <br />
                Modus: {orderResult.mode} ({orderResult.current_rank} → {orderResult.target_rank})
                <br />
                Endpreis: {Number(orderResult.total_price).toFixed(2)} € · Zahlungsstatus:{" "}
                {orderResult.payment_status}
              </div>
            )}

            <button
              type="submit"
              disabled={submittingOrder || priceBreakdown.total <= 0}
              className="btn-primary"
              style={{ width: "100%", padding: "14px", fontSize: "15px" }}
            >
              {submittingOrder
                ? "Wird geprüft & gespeichert..."
                : `Kostenpflichtig bestellen (${priceBreakdown.total.toFixed(2)} €)`}
            </button>
          </form>
        </div>
      </section>

      {/* WARUM NIGHT BOOST? */}
      <section
        id="warum"
        style={{ maxWidth: "1180px", margin: "0 auto", padding: "44px 20px" }}
      >
        <h2 style={{ fontSize: "30px", textAlign: "center", marginBottom: "26px" }}>
          Warum <span className="gradient-text">NIGHT BOOST?</span>
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "16px",
          }}
        >
          {[
            {
              icon: "💰",
              title: "Faire Preise",
              text: "Ungefähr 5 % günstiger als vergleichbare Boosting-Anbieter.",
            },
            {
              icon: "🌙",
              title: "NIGHT BOOST Design",
              text: "Eine eigenständige, moderne Gaming-Marke mit klarer Struktur.",
            },
            {
              icon: "🎮",
              title: "Individuelles Boosting",
              text: "Du wählst deinen aktuellen Rang und deinen eigenen Zielrang in 2v2 oder 1v1.",
            },
            {
              icon: "🏆",
              title: "Klare Preisübersicht",
              text: "Jede Rangstufe wird transparent aufgeschlüsselt – keine versteckten Kosten.",
            },
            {
              icon: "💬",
              title: "Persönlicher Support",
              text: "Direkter Kontakt über unseren Discord-Server oder privat auf Discord.",
            },
            {
              icon: "⭐",
              title: "Kundenbewertungen",
              text: "Echte, moderierte Erfahrungen anderer Spieler ohne erfundene Bewertungen.",
            },
            {
              icon: "⚡",
              title: "Einfache Bestellung",
              text: "Schnell, übersichtlich und unkompliziert mit Paysafecard bestellen.",
            },
          ].map((item) => (
            <div key={item.title} className="neon-card" style={{ padding: "20px" }}>
              <div style={{ fontSize: "26px", marginBottom: "8px" }}>{item.icon}</div>
              <h3 style={{ margin: "0 0 6px", fontSize: "17px" }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: "14px", color: "#94a3b8", lineHeight: 1.55 }}>
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* SO FUNKTIONIERT DIE BESTELLUNG */}
      <section
        id="ablauf"
        style={{ maxWidth: "1180px", margin: "0 auto", padding: "36px 20px" }}
      >
        <h2 style={{ fontSize: "30px", textAlign: "center", marginBottom: "26px" }}>
          So funktioniert <span className="gradient-text">die Bestellung</span>
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: "16px",
          }}
        >
          {[
            {
              step: "01",
              title: "Modus & Ränge wählen",
              desc: "Wähle 2v2 oder 1v1, deinen aktuellen Rang, deinen Zielrang und optional das GC Reward Extra.",
            },
            {
              step: "02",
              title: "Discord & PSC eingeben",
              desc: "Trage deinen Discord-Namen und deinen Paysafecard-Code ein und sende die Bestellung ab.",
            },
            {
              step: "03",
              title: "Zahlungsprüfung & Start",
              desc: "Nach Prüfung der Zahlung melden wir uns direkt über Discord bei dir und starten den Boost.",
            },
          ].map((s) => (
            <div key={s.step} className="neon-card" style={{ padding: "22px" }}>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 900,
                  color: "#38bdf8",
                  letterSpacing: "0.1em",
                  marginBottom: "6px",
                }}
              >
                SCHRITT {s.step}
              </div>
              <h3 style={{ margin: "0 0 8px", fontSize: "18px" }}>{s.title}</h3>
              <p style={{ margin: 0, fontSize: "14px", color: "#94a3b8", lineHeight: 1.55 }}>
                {s.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* KUNDENBEWERTUNGEN (ECHT & MODERIERT, KEINE FAKE-REVIEWS) */}
      <section
        id="bewertungen"
        style={{ maxWidth: "1180px", margin: "0 auto", padding: "40px 20px" }}
      >
        <div style={{ textAlign: "center", marginBottom: "26px" }}>
          <h2 style={{ fontSize: "30px", margin: "0 0 8px" }}>
            Echte <span className="gradient-text">Kundenbewertungen</span>
          </h2>
          <p style={{ color: "#94a3b8", margin: 0 }}>
            Alle Bewertungen stammen von echten Einsendungen und werden vor Veröffentlichung geprüft.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))",
            gap: "24px",
          }}
        >
          <form onSubmit={handleReviewSubmit} className="neon-card" style={{ padding: "22px" }}>
            <h3 style={{ marginTop: 0, fontSize: "18px" }}>Eigene Bewertung schreiben</h3>

            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "4px" }}>
                Discord-Name (optional)
              </label>
              <input
                type="text"
                placeholder="z. B. rl_fan (optional)"
                value={reviewDiscord}
                onChange={(e) => setReviewDiscord(e.target.value)}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  background: "#04060d",
                  border: "1px solid #334155",
                  color: "#f8fafc",
                }}
              />
            </div>

            <div style={{ marginBottom: "12px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "4px" }}>
                Sterne (1 bis 5)
              </label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  background: "#04060d",
                  border: "1px solid #334155",
                  color: "#f8fafc",
                }}
              >
                <option value={5}>★★★★★ (5 Sterne)</option>
                <option value={4}>★★★★☆ (4 Sterne)</option>
                <option value={3}>★★★☆☆ (3 Sterne)</option>
                <option value={2}>★★☆☆☆ (2 Sterne)</option>
                <option value={1}>★☆☆☆☆ (1 Stern)</option>
              </select>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <label style={{ display: "block", fontSize: "13px", color: "#cbd5e1", marginBottom: "4px" }}>
                Deine Erfahrung *
              </label>
              <textarea
                rows={3}
                placeholder="Wie lief dein Boost ab?"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
                style={{
                  width: "100%",
                  padding: "10px",
                  borderRadius: "10px",
                  background: "#04060d",
                  border: "1px solid #334155",
                  color: "#f8fafc",
                }}
              />
            </div>

            {reviewError && <p style={{ color: "#f87171", fontSize: "13px" }}>{reviewError}</p>}
            {reviewStatus && <p style={{ color: "#4ade80", fontSize: "13px" }}>{reviewStatus}</p>}

            <button type="submit" className="btn-secondary" style={{ width: "100%", padding: "11px" }}>
              Bewertung absenden
            </button>
          </form>

          <div className="neon-card" style={{ padding: "22px" }}>
            <h3 style={{ marginTop: 0, fontSize: "18px" }}>Veröffentlichte Bewertungen</h3>
            {reviews.length === 0 ? (
              <p style={{ color: "#94a3b8", lineHeight: 1.6 }}>
                Aktuell sind noch keine freigegebenen Bewertungen vorhanden. Nach deinem Boost kannst
                du hier die erste echte Bewertung hinterlassen!
              </p>
            ) : (
              <div style={{ display: "grid", gap: "12px" }}>
                {reviews.map((rev) => (
                  <article
                    key={rev.id}
                    style={{
                      padding: "14px",
                      borderRadius: "10px",
                      background: "#04060d",
                      border: "1px solid #1e293b",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                      <strong>{rev.discord_tag || "Verifizierter Kunde"}</strong>
                      <span style={{ color: "#facc15" }}>{"★".repeat(rev.rating)}</span>
                    </div>
                    <p style={{ margin: 0, color: "#cbd5e1", fontSize: "14px" }}>{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* DISCORD SUPPORT */}
      <section
        id="support"
        style={{ maxWidth: "1180px", margin: "0 auto", padding: "36px 20px 64px" }}
      >
        <div
          className="neon-card"
          style={{
            padding: "36px 24px",
            textAlign: "center",
            borderColor: "rgba(56, 189, 248, 0.4)",
          }}
        >
          <h2 style={{ margin: "0 0 10px", fontSize: "28px" }}>
            Discord Community & <span className="gradient-text">Direkter Support</span>
          </h2>
          <p style={{ fontSize: "17px", color: "#e2e8f0", margin: "0 auto 24px", maxWidth: "640px" }}>
            Du hast Fragen oder brauchst Hilfe? Schreib mir einfach privat auf Discord!
          </p>

          <div style={{ display: "flex", justifyContent: "center", gap: "14px", flexWrap: "wrap" }}>
            <a
              href={DISCORD_SERVER_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-primary"
              style={{ padding: "14px 26px", fontSize: "15px" }}
            >
              JOIN OUR DISCORD
            </a>
            <a
              href={DISCORD_PROFILE_URL}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ padding: "14px 26px", fontSize: "15px" }}
            >
              SUPPORT KONTAKTIEREN
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer
        style={{
          borderTop: "1px solid rgba(99, 102, 241, 0.2)",
          background: "#03050a",
          padding: "28px 20px",
          fontSize: "13px",
          color: "#94a3b8",
        }}
      >
        <div
          style={{
            maxWidth: "1180px",
            margin: "0 auto",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <MoonLogo size={26} />
            <span>© {new Date().getFullYear()} NIGHT BOOST · Rocket League Boosting</span>
          </div>

          <div style={{ display: "flex", gap: "18px", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setLegalModal("impressum")}
              style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer" }}
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("datenschutz")}
              style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer" }}
            >
              Datenschutz
            </button>
            <button
              type="button"
              onClick={() => setLegalModal("agb")}
              style={{ background: "none", border: "none", color: "#cbd5e1", cursor: "pointer" }}
            >
              Nutzungsbedingungen
            </button>
          </div>
        </div>
      </footer>

      {/* RECHTLICHE HINWEISE MODAL */}
      {legalModal && (
        <div
          onClick={() => setLegalModal(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.78)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
            zIndex: 60,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="neon-card"
            style={{ maxWidth: "600px", width: "100%", padding: "24px" }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, textTransform: "capitalize" }}>{legalModal}</h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#f8fafc",
                  fontSize: "20px",
                  cursor: "pointer",
                }}
              >
                ×
              </button>
            </div>
            <div style={{ marginTop: "14px", color: "#cbd5e1", fontSize: "14px", lineHeight: 1.6 }}>
              {legalModal === "impressum" && (
                <p>
                  NIGHT BOOST – Rocket League Boosting Service. Kontakt über Discord:{" "}
                  <a href={DISCORD_SERVER_URL} target="_blank" rel="noreferrer" style={{ color: "#38bdf8" }}>
                    discord.gg/RNgpuxdq7K
                  </a>
                  . Bitte ergänze hier vor dem öffentlichen Start deine vollständigen Anbieter- und
                  Kontaktdaten.
                </p>
              )}
              {legalModal === "datenschutz" && (
                <p>
                  Wir verarbeiten deinen Discord-Namen, deine Bestelldaten sowie freiwillige
                  Bewertungsangaben ausschließlich zur Abwicklung deiner Bestellung und zur
                  Kontaktaufnahme über Discord. Paysafecard-Referenzen werden verschlüsselt
                  gespeichert und nicht an unbefugte Dritte weitergegeben.
                </p>
              )}
              {legalModal === "agb" && (
                <p>
                  Alle Boosting-Leistungen werden individuell nach Auswahl von Spielmodus,
                  aktuellem Rang und Zielrang vereinbart. Bestellungen werden erst nach bestätigter
                  Paysafecard-Zahlung bearbeitet. NIGHT BOOST steht in keiner offiziellen Verbindung
                  zu Psyonix oder Epic Games.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
