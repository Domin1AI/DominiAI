
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";

const app = express();

const PORT = process.env.PORT || 3000;
const SITE_ORIGIN =
  process.env.SITE_ORIGIN || "https://domin1ai.github.io";

app.use(helmet());

app.use(
  cors({
    origin: SITE_ORIGIN
  })
);

app.use(express.json({ limit: "20kb" }));

app.use(
  rateLimit({
    windowMs: 60 * 1000,
    limit: 20,
    standardHeaders: "draft-7",
    legacyHeaders: false
  })
);

app.get("/", (req, res) => {
  res.json({
    name: "DominiAI API",
    status: "online"
  });
});

app.get("/health", (req, res) => {
  res.json({
    ok: true,
    service: "DominiAI API"
  });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message =
      typeof req.body?.message === "string"
        ? req.body.message.trim()
        : "";

    if (!message || message.length > 2000) {
      return res.status(400).json({
        error: "Message must be between 1 and 2000 characters."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(503).json({
        error: "AI service is not configured."
      });
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    const response = await client.responses.create({
      model: process.env.AI_MODEL || "gpt-4.1-mini",
      instructions:
        "You are DominiAI Assistant, the official assistant for the independent DominiAI platform. Be helpful, clear, and honest. Do not claim affiliation with other companies.",
      input: message,
      max_output_tokens: 500
    });

    res.json({
      reply:
        response.output_text ||
        "I couldn't generate a response. Please try again."
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    res.status(500).json({
      error: "DominiAI is temporarily unavailable."
    });
  }
});

app.listen(PORT, () => {
  console.log(`DominiAI API running on port ${PORT}`);
});
