import { createServerFn } from "@tanstack/react-start";
import { put } from "@vercel/blob";
import { z } from "zod";
import { getItem } from "./ecoKidMap";

const OPENROUTER_VIDEO_URL = "https://openrouter.ai/api/v1/videos";
const inMemoryVideoCache = new Map();

function normalizeVideoName(item) {
  return (item?.id || "item")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "item";
}

function buildVideoPrompt(item) {
  if (!item) {
    return "Create a colorful educational animation for a child.";
  }

  const focus = item.type === "object" ? "manufacturing process" : "life cycle";
  const steps = item.steps?.map((step) => step.title).join(", ") || item.name;

  return [
    `Create a short educational animated video for a child about ${item.name}.`,
    `Show the ${focus} in an easy-to-understand, colorful, safe, age-appropriate way.`,
    `Highlight the key steps: ${steps}.`,
    "Keep the animation visually clear and scientifically accurate.",
    "Make it feel friendly, engaging, and classroom-ready.",
  ].join(" ");
}

async function pollVideoJob(pollingUrl, apiKey) {
  const maxAttempts = 60;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const response = await fetch(pollingUrl, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
      },
    });

    if (!response.ok) {
      throw new Error(`OpenRouter video polling failed (${response.status})`);
    }

    const data = await response.json();
    const status = String(data.status || "").toLowerCase();

    if (status === "completed") {
      return data;
    }

    if (status === "failed") {
      throw new Error(data.error || "OpenRouter video generation failed");
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  throw new Error("OpenRouter video generation timed out");
}

async function generateAndPersistVideo(item) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY is not configured");
  }

  const requestBody = {
    model: "google/veo-3.1-lite",
    prompt: buildVideoPrompt(item),
  };

  const response = await fetch(OPENROUTER_VIDEO_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`OpenRouter video request failed (${response.status}): ${message}`);
  }

  const payload = await response.json();
  const pollingUrl = payload.polling_url || payload.pollingUrl;
  if (!pollingUrl) {
    throw new Error("OpenRouter did not return a polling URL for the generated video");
  }

  const completedJob = await pollVideoJob(pollingUrl, apiKey);
  const videoUrl = completedJob?.unsigned_urls?.[0] ?? completedJob?.video_url ?? null;
  if (!videoUrl) {
    throw new Error("OpenRouter completed the video job but did not provide a video URL");
  }

  const videoResponse = await fetch(videoUrl, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  if (!videoResponse.ok) {
    throw new Error(`OpenRouter video download failed (${videoResponse.status})`);
  }

  const buffer = Buffer.from(await videoResponse.arrayBuffer());
  const filename = `${normalizeVideoName(item)}.mp4`;
  const stored = await put(`videos/${filename}`, buffer, {
    access: "public",
    contentType: "video/mp4",
    addRandomSuffix: false,
  });

  inMemoryVideoCache.set(item.id, stored.url);
  return stored.url;
}

export async function resolveVideoForItem(itemId) {
  const item = getItem(itemId);
  if (!item) {
    return null;
  }

  if (item.video) {
    return item.video;
  }

  if (inMemoryVideoCache.has(item.id)) {
    return inMemoryVideoCache.get(item.id);
  }

  try {
    const generatedUrl = await generateAndPersistVideo(item);
    return generatedUrl;
  } catch (error) {
    console.error("Video generation failed:", error);
    return null;
  }
}

export const generateVideoForItem = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data }) => {
    const item = getItem(data.id);
    if (!item) {
      throw new Error("Item not found");
    }

    const videoUrl = item.video || (await resolveVideoForItem(item.id));
    return {
      id: item.id,
      videoUrl,
      generated: Boolean(videoUrl && !item.video),
    };
  });
