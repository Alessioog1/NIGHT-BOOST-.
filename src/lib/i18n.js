export const TRANSLATIONS = {
  de: {
    brand: "NIGHT BOOST",
    tagline: "Rocket League Boosting • Schnell, diskret & zuverlässig",
    currentRank: "Aktueller Rang",
    targetRank: "Zielrang",
    mode: "Spielmodus",
    gcReward: "GC-Belohnung / Season Reward Extra",
    paymentMethod: "Zahlungsmethode",
    paysafecard: "Paysafecard",
    estimatedPrice: "Geschätzter Preis",
    orderNow: "Jetzt anfragen",
    adminLogin: "Admin-Login",
    logout: "Abmelden",
    passwordPlaceholder: "Admin-Passwort eingeben",
    loginBtn: "Einloggen",
    reviewsTitle: "Kundenbewertungen",
    reviewSubmit: "Bewertung senden",
    reviewPendingNote: "Neue Bewertungen erscheinen nach Freigabe durch den Admin.",
    orderSuccess: "Anfrage gespeichert und Benachrichtigung ausgelöst.",
    orderError: "Anfrage konnte nicht gesendet werden.",
  },
  en: {
    brand: "NIGHT BOOST",
    tagline: "Rocket League Boosting • Fast, discreet & reliable",
    currentRank: "Current Rank",
    targetRank: "Target Rank",
    mode: "Game Mode",
    gcReward: "GC Reward / Season Reward Extra",
    paymentMethod: "Payment Method",
    paysafecard: "Paysafecard",
    estimatedPrice: "Estimated Price",
    orderNow: "Request Boost",
    adminLogin: "Admin Login",
    logout: "Log out",
    passwordPlaceholder: "Enter admin password",
    loginBtn: "Log in",
    reviewsTitle: "Customer Reviews",
    reviewSubmit: "Submit Review",
    reviewPendingNote: "New reviews appear after admin approval.",
    orderSuccess: "Request saved and notification triggered.",
    orderError: "Could not send request.",
  },
};

export function getText(lang, key) {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.de;
  return dict[key] || TRANSLATIONS.de[key] || key;
}
