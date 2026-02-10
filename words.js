// words.js

const warningWordsConfig = [
  // flexible
  { word: "email", type: "flexible" },
  { word: "payment", type: "flexible" },
  { word: "phone", type: "flexible" },
  { word: "contact", type: "flexible" },
  { word: "bitcoin", type: "flexible" },
  { word: "crypto", type: "flexible" },
  { word: "bank", type: "flexible" },
  { word: "review", type: "flexible" },
  { word: "feedback", type: "flexible" },
  { word: "rating", type: "flexible" },
  { word: "rate", type: "flexible" },
  { word: "purchase", type: "flexible" },
  { word: "transaction", type: "flexible" },
  { word: "account", type: "flexible" },
  { word: "card", type: "flexible" },
  { word: "password", type: "flexible" },
  { word: "inbox", type: "flexible" },
  { word: "mail", type: "flexible" },
  { word: "pay", type: "flexible" },

  // exact
  { word: "number", type: "exact" },
  { word: "hotmail", type: "exact" },
  { word: "gmail", type: "exact" },
  { word: "tiktok", type: "exact" },
  { word: "paid", type: "exact" },
  { word: "paypal", type: "exact" },
  { word: "money", type: "exact" },
  { word: "@", type: "exact" }, // match anywhere
  { word: "facebook", type: "exact" },
  { word: "instagram", type: "exact" },
  { word: "social", type: "exact" },
  { word: "twitter", type: "exact" },
  { word: "whatsapp", type: "exact" },
  { word: "linkedin", type: "exact" },
  { word: "negative", type: "exact" },
  { word: "star", type: "exact" },
  { word: "transferwise", type: "exact" },
  { word: "messenger", type: "exact" },
  { word: "skype", type: "exact" },
  { word: "sms", type: "exact" },
  { word: "stripe", type: "exact" },
  { word: "euro", type: "exact" },
  { word: "dollar", type: "exact" },
  { word: "outside", type: "exact" },
  { word: "credit", type: "exact" }
];

const allowedSuffixes = ["s", "es", "ed", "ing", "er", "ers", "ly"];

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function createRegexPattern(word, type) {
  const escaped = escapeRegExp(word);

  // Special case: '@' should match anywhere
  if (type === "exact" && word === "@") return new RegExp(escaped, "gi");

  if (type === "exact") {
    return new RegExp(`\\b${escaped}\\b`, "gi");
  }

  // flexible: allow suffixes
  const suffixPattern = allowedSuffixes.join("|");
  return new RegExp(`\\b${escaped}(?:${suffixPattern})?\\b`, "gi");
}

const patterns = warningWordsConfig.map(({ word, type }) => ({
  word,
  type,
  regex: createRegexPattern(word, type)
}));

function detectViolations(text = "") {
  const found = new Set();
  for (const p of patterns) {
    p.regex.lastIndex = 0;
    if (p.regex.test(text)) found.add(p.word);
  }
  return [...found];
}

function highlightText(text = "", matchedWords = []) {
  let out = text;
  for (const w of matchedWords) {
    const cfg = warningWordsConfig.find((x) => x.word === w);
    const r = createRegexPattern(w, cfg?.type || "exact");
    out = out.replace(r, (m) => `*${m}*`);
  }
  return out;
}

module.exports = {
  warningWordsConfig,
  detectViolations,
  highlightText
};
