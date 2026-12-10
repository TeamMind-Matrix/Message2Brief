// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { STAGE1_CONFIG } from './config';
import type { Stage1Report } from './skills';

export const STAGE1_JSON_SCHEMA = {
  type: 'object',
  properties: {
    buckets: {
      type: 'object',
      properties: {
        critical: {
          type: 'array',
          items: { type: 'string' },
          description: 'Hard deadlines, core functional deliverables, security/compliance blockers.',
        },
        high: {
          type: 'array',
          items: { type: 'string' },
          description: 'Budget limits, key integrations, missing technical prerequisites.',
        },
        medium: {
          type: 'array',
          items: { type: 'string' },
          description: 'Secondary enhancements or conditional preferences.',
        },
        low: {
          type: 'array',
          items: { type: 'string' },
          description: 'Future-phase roadmap items or cosmetic nice-to-haves.',
        },
      },
      required: ['critical', 'high', 'medium', 'low'],
      additionalProperties: false,
    },
    executiveSummary: {
      type: 'string',
      description: '2-3 objective sentences summarizing explicit client intent without speculation.',
    },
    detectedRisks: {
      type: 'array',
      items: { type: 'string' },
      description: 'Concrete delivery, timeline, dependency, or scope-creep risks grounded in the input.',
    },
    clarifyingQuestions: {
      type: 'array',
      items: { type: 'string' },
      description: 'Actionable questions to unblock engineering and resolve ambiguity.',
    },
  },
  required: ['buckets', 'executiveSummary', 'detectedRisks', 'clarifyingQuestions'],
  additionalProperties: false,
};

export const STAGE1_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: STAGE1_CONFIG.TOOL_NAME,
      description:
        'Submit the strictly grounded client scope analysis report with prioritized buckets, summary, risks, and clarifying questions.',
      parameters: STAGE1_JSON_SCHEMA,
    },
  },
];

export const STAGE1_TOOL_CHOICE = {
  type: 'function' as const,
  function: {
    name: STAGE1_CONFIG.TOOL_NAME,
  },
};

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Extracts and parses a JSON object even if wrapped in markdown fences,
 * Gemma <|tool_call> tags, or leading/trailing prose.
 */
function parseJsonSafely(rawText: string): unknown {
  const cleaned = rawText
    .replace(/<\|?tool_call\|?>/gi, '')
    .replace(/^```json\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error('Could not parse JSON object from model output.');
  }
}

export function parseAndValidateStage1Output(rawResult: unknown): Stage1Report {
  let extracted: unknown = null;
  const rec = rawResult as Record<string, unknown>;

  if (Array.isArray(rec?.choices) && rec.choices.length > 0) {
    const firstChoice = rec.choices[0] as Record<string, unknown>;
    const message = firstChoice?.message as Record<string, unknown> | undefined;

    // 1. Primary path: structured function tool call
    if (Array.isArray(message?.tool_calls) && message.tool_calls.length > 0) {
      const toolCall = message.tool_calls[0] as Record<string, unknown>;
      const fn = toolCall?.function as Record<string, unknown> | undefined;
      if (typeof fn?.arguments === 'string' && fn.arguments.trim()) {
        extracted = parseJsonSafely(fn.arguments);
      } else if (typeof fn?.arguments === 'object' && fn.arguments !== null) {
        extracted = fn.arguments;
      }
    }

    // 2. Fallback path: JSON or <|tool_call> block inside message.content
    if (!extracted && typeof message?.content === 'string' && message.content.trim()) {
      extracted = parseJsonSafely(message.content);
    }
  }

  // 3. Legacy Workers AI response envelope fallback
  if (!extracted && typeof rec?.response === 'string' && rec.response.trim()) {
    extracted = parseJsonSafely(rec.response);
  } else if (!extracted && typeof rec?.response === 'object' && rec.response !== null) {
    extracted = rec.response;
  }

  if (!extracted || typeof extracted !== 'object') {
    const debugPreview = JSON.stringify(rawResult).slice(0, 400);
    throw new Error(`Model failed to return a valid structured tool payload. Raw: ${debugPreview}`);
  }

  const data = extracted as Record<string, unknown>;
  const rawBuckets = (data.buckets as Record<string, unknown>) ?? {};

  return {
    buckets: {
      critical: sanitizeStringArray(rawBuckets.critical),
      high: sanitizeStringArray(rawBuckets.high),
      medium: sanitizeStringArray(rawBuckets.medium),
      low: sanitizeStringArray(rawBuckets.low),
    },
    executiveSummary:
      typeof data.executiveSummary === 'string' && data.executiveSummary.trim()
        ? data.executiveSummary.trim()
        : 'No executive summary generated.',
    detectedRisks: sanitizeStringArray(data.detectedRisks),
    clarifyingQuestions: sanitizeStringArray(data.clarifyingQuestions),
  };
}