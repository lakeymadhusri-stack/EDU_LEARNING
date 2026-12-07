
import ApiHealthLog from "../models/ApiHealthLog.js";

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();

  // Each provider gets a maximum of 12 seconds
  const timeout = setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error?.message || `HTTP ${response.status}`
      );
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Provider request timed out after 12 seconds");
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

async function requestProvider(provider, prompt) {
  const started = Date.now();

  try {
    let data;
    let answer;

    if (provider === "Gemini") {
      const key = process.env.GEMINI_API_KEY?.trim();

      if (!key) throw new Error("API key not configured");

      const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
      const headers = {
        "Content-Type": "application/json",
      };

      let url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

      if (key.startsWith("AQ.")) {
        headers["x-goog-api-key"] = key;
      } else {
        url += `?key=${encodeURIComponent(key)}`;
      }

      data = await fetchWithTimeout(url, {
        method: "POST",
        headers,
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      });

      answer = data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || "")
        .join("\n");

    } else if (provider === "Groq") {
      const key = process.env.GROQ_API_KEY?.trim();

      if (!key) throw new Error("API key not configured");

      data = await fetchWithTimeout(
        "https://api.groq.com/openai/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model:
              process.env.GROQ_MODEL ||
              "llama-3.3-70b-versatile",
            messages: [{ role: "user", content: prompt }],
          }),
        }
      );

      answer = data.choices?.[0]?.message?.content;

    } else {
      const key = process.env.OPENROUTER_API_KEY?.trim();

      if (!key) throw new Error("API key not configured");

      data = await fetchWithTimeout(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "Content-Type": "application/json",
            "HTTP-Referer":
              process.env.CLIENT_URL || "http://localhost:5173",
            "X-Title": "EDU TRIBE",
          },
          body: JSON.stringify({
            model:
              process.env.OPENROUTER_MODEL ||
              "openai/gpt-4o-mini",
            messages: [{ role: "user", content: prompt }],
          }),
        }
      );

      answer = data.choices?.[0]?.message?.content;
    }

    if (!answer?.trim()) {
      throw new Error("Provider returned an empty answer");
    }

    await ApiHealthLog.create({
      provider,
      status: "success",
      latencyMs: Date.now() - started,
    });

    return { answer, provider };

  } catch (error) {
    await ApiHealthLog.create({
      provider,
      status: "failure",
      latencyMs: Date.now() - started,
      message: error.message,
    }).catch(() => {});

    throw error;
  }
}

export async function askTutor({
  question,
  language = "en",
  level = "school",
}) {
  const lang =
    language === "te" ? "Telugu" : "simple English";

  const prompt = `You are EDU TRIBE Smart Tutor. Explain for a ${level} learner in ${lang}. Be accurate, age-appropriate, and step-by-step. If uncertain, say so. Give a simple example and five practice questions. Question: ${question}`;

  // Try providers one by one
  const providers = ["Gemini", "Groq", "OpenRouter"];
  const failures = [];

  for (const provider of providers) {
    try {
      console.log(`Trying AI provider: ${provider}`);

      const result = await requestProvider(provider, prompt);

      console.log(`AI provider succeeded: ${provider}`);

      return result;

    } catch (error) {
      console.error(`${provider} failed:`, error.message);
      failures.push(`${provider}: ${error.message}`);
    }
  }

  const error = new Error(
    "AI tutor is temporarily unavailable. Please try again later."
  );

  error.details = failures;

  throw error;
}

