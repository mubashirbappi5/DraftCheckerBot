console.log("✅ bot.js loaded");

require("dotenv").config();
const express = require("express");
const { Telegraf } = require("telegraf");
const { detectViolations, highlightText, warningWordsConfig } = require("./words");

const token = process.env.BOT_TOKEN;

if (!token) {
  console.error("❌ BOT_TOKEN missing. Add BOT_TOKEN in Render Environment Variables.");
  process.exit(1);
}

const bot = new Telegraf(token);

// Commands
bot.start((ctx) =>
  ctx.reply("✅ DraftCheckerBot is running.\nCommands: /ping /words")
);

bot.command("ping", (ctx) => ctx.reply("pong ✅"));

bot.command("words", (ctx) => {
  const list = warningWordsConfig.map((w) => `• ${w.word}`).join("\n");
  ctx.reply(`⚠️ Violation words:\n\n${list}`);
});

// Auto reply on every text message
bot.on("text", async (ctx) => {
  if (ctx.message.from?.is_bot) return;

  const text = ctx.message.text || "";
  const violations = detectViolations(text);

  if (violations.length) {
    const marked = highlightText(text, violations);
    return ctx.reply(
      `⚠️ Violation word detected!\n\nFound: ${violations
        .map((w) => `\`${w}\``)
        .join(", ")}\n\nMessage:\n${marked}`,
      { parse_mode: "Markdown" }
    );
  }

  return ctx.reply("✅ Your message saved — no violation word found.");
});

// ✅ Start the bot (polling)
bot.launch();
console.log("✅ Bot started (polling)...");

// ✅ Minimal web server for Render (prevents exit)
const app = express();
app.get("/", (req, res) => res.send("OK - DraftCheckerBot is running ✅"));
app.get("/health", (req, res) => res.send("healthy"));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Web server listening on port ${PORT}`));

// Graceful shutdown
process.once("SIGINT", () => bot.stop("SIGINT"));
process.once("SIGTERM", () => bot.stop("SIGTERM"));
