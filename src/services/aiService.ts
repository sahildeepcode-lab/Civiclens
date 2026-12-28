import { supabase } from '@/lib/supabase';
import { REPORT_CATEGORIES, REPORT_PRIORITIES } from '@/types';
import type { AIAnalysisResult, ReportCategory, ReportPriority } from '@/types';

/**
 * Real AI service. Photographs are analysed by Google Gemini through the
 * `analyze-civic-image` Supabase Edge Function, so the Gemini API key stays on
 * the server and is never shipped to the browser. This module only ever talks
 * to the Edge Function.
 *
 * The photo is downscaled in the browser before upload to keep the request
 * small and the analysis fast, and every field is validated/normalised so the
 * wizard always receives a well-formed {@link AIAnalysisResult}.
 */

const FUNCTION_NAME = 'analyze-civic-image';
const MAX_DIMENSION = 1024;
const JPEG_QUALITY = 0.85;

type DrawableImage = CanvasImageSource & {
  width: number;
  height: number;
  close?: () => void;
};

async function loadBitmap(file: File): Promise<DrawableImage> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch {
      // Fall through to the <img> decoder below.
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('That image could not be read. Please try another photo.'));
      image.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Downscale and re-encode the photo, returning the base64 payload and its MIME type. */
async function toAnalysableImage(file: File): Promise<{ base64: string; mimeType: string }> {
  const bitmap = await loadBitmap(file);
  try {
    const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser could not prepare the image for analysis.');

    ctx.drawImage(bitmap, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', JPEG_QUALITY);
    return { base64: dataUrl.slice(dataUrl.indexOf(',') + 1), mimeType: 'image/jpeg' };
  } finally {
    bitmap.close?.();
  }
}

/** Surface the Edge Function's own error message instead of a generic HTTP error. */
async function describeError(error: unknown): Promise<string> {
  const fallback = 'AI analysis is unavailable right now. Please try again.';
  const context = (error as { context?: Response }).context;
  if (context && typeof context.json === 'function') {
    try {
      const body = (await context.json()) as { error?: unknown };
      if (typeof body?.error === 'string' && body.error.trim()) return body.error;
    } catch {
      // Ignore and fall through to the generic message.
    }
  }
  if (error instanceof Error && error.message && !/non-2xx/i.test(error.message)) {
    return error.message;
  }
  return fallback;
}

const asText = (value: unknown): string => (typeof value === 'string' ? value.trim() : '');

function normalise(raw: unknown): AIAnalysisResult {
  const row = (raw ?? {}) as Record<string, unknown>;

  const category = REPORT_CATEGORIES.includes(row.category as ReportCategory)
    ? (row.category as ReportCategory)
    : 'Other';
  const priority = REPORT_PRIORITIES.includes(row.priority as ReportPriority)
    ? (row.priority as ReportPriority)
    : 'medium';
  const confidence =
    typeof row.confidence === 'number' && Number.isFinite(row.confidence)
      ? Math.max(0, Math.min(100, Math.round(row.confidence)))
      : 0;
  const subcategory = asText(row.subcategory) || 'Unclassified issue';

  return {
    category,
    subcategory,
    title: asText(row.title) || `${subcategory} reported`,
    description: asText(row.description) || 'The AI could not produce a description for this image.',
    priority,
    confidence,
    recommendedAction:
      asText(row.recommendedAction) || 'Send to the general triage queue for manual review.',
  };
}

export const aiService = {
  /** Analyse a civic-issue photo via the secure Edge Function. */
  analyseImage: async (file?: File | null): Promise<AIAnalysisResult> => {
    if (!file) throw new Error('Add a photo before running the AI analysis.');

    const { base64, mimeType } = await toAnalysableImage(file);

    const { data, error } = await supabase.functions.invoke(FUNCTION_NAME, {
      body: { imageBase64: base64, mimeType },
    });
    if (error) throw new Error(await describeError(error));

    return normalise(data);
  },
};
