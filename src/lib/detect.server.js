import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { ecoKidItems } from "./ecoKidMap";

const MODEL = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free";
const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

const itemGuide = ecoKidItems
  .map((item) => `${item.id}: ${item.name} (${item.type})`)
  .join("\n");

function parseDetection(content) {
  const json = content.match(/\{[\s\S]*\}/)?.[0];
  if (!json) throw new Error("OpenRouter returned an invalid detection");

  const result = JSON.parse(json);
  const item = ecoKidItems.find((candidate) => candidate.id === result.itemId);
  const confidence = Math.max(0, Math.min(1, Number(result.confidence) || 0));

  return {
    matches: item ? [{ item, confidence }] : [],
    best: item ? { item, confidence } : null,
    reliable: Boolean(item && confidence >= 0.6),
    confidence,
  };
}

export const detectImage = createServerFn({ method: "POST" })
  .validator(z.string())
  .handler(async ({ data }) => {
    const apiKey = process.env["OPENROUTER_API_KEY"];
    if (!apiKey) {
      throw new Error("OPENROUTER_API_KEY is not configured");
    }

    if (!data.startsWith("data:image/")) {
      throw new Error("A camera image is required");
    }

    const response = await fetch(OPENROUTER_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://scan-learn-bloom.lovable.app",
        "X-Title": "EcoKid",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: `Identify the main object or animal in this image. Only choose one supported item below. If the image is unclear or does not show one of these items, return itemId null and confidence 0.\n\nSupported items:\n${itemGuide}\n\nReturn only valid JSON in exactly this shape: {"itemId":"chair or null","confidence":0.0}. Confidence must be between 0 and 1. Do not guess from the list when the image is unclear.`,
              },
              { type: "image_url", image_url: { url: data } },
            ],
          },
        ],
        reasoning: { enabled: true },
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenRouter request failed (${response.status})`);
    }

    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    if (!content) throw new Error("OpenRouter returned no detection");

    return parseDetection(content);
  });
