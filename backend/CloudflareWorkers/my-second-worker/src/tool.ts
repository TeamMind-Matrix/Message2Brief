// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { STAGE2_CONFIG } from './config';
import type { Stage2Response, Stage2TaskDraft, TaskPriority } from './skills';

export const STAGE2_JSON_SCHEMA = {
  type: 'object',
  properties: {
    tasks: {
      type: 'array',
      description: 'Execution-ready Kanban task cards ordered from CRITICAL to LOW.',
      items: {
        type: 'object',
        properties: {
          title: {
            type: 'string',
            description: 'Imperative task title (3-8 words, strictly under 60 characters).',
          },
          description: {
            type: 'string',
            description: 'Two-line structured breakdown: Scope + Constraints & Done Criteria.',
          },
          priority: {
            type: 'string',
            enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'],
          },
        },
        required: ['title', 'description', 'priority'],
        additionalProperties: false,
      },
    },
  },
  required: ['tasks'],
  additionalProperties: false,
};

export const STAGE2_TOOLS = [
  {
    type: 'function' as const,
    function: {
      name: STAGE2_CONFIG.TOOL_NAME,
      description:
        'Submit the generated Kanban task cards derived strictly from the classified scope buckets.',
      parameters: STAGE2_JSON_SCHEMA,
    },
  },
];

export const STAGE2_TOOL_CHOICE = {
  type: 'function' as const,
  function: {
    name: STAGE2_CONFIG.TOOL_NAME,
  },
};

const PRIORITY_RANK: Record<TaskPriority, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
};

const VALID_PRIORITIES = new Set<TaskPriority>(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']);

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
    throw new Error('Could not parse JSON object from Stage 2 model output.');
  }
}

export function parseAndValidateStage2Output(rawResult: unknown): Stage2Response {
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

    // 2. Fallback path: JSON in message.content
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
    throw new Error(`Stage 2 model failed to return a valid structured payload. Raw: ${debugPreview}`);
  }

  const data = extracted as Record<string, unknown>;
  const rawTasks = Array.isArray(data.tasks) ? data.tasks : [];

  const tasks: Stage2TaskDraft[] = rawTasks
    .filter((t): t is Record<string, unknown> => typeof t === 'object' && t !== null)
    .map((t) => {
      const title = typeof t.title === 'string' ? t.title.trim() : '';
      const description = typeof t.description === 'string' ? t.description.trim() : '';
      const rawPriority = typeof t.priority === 'string' ? t.priority.toUpperCase() : 'MEDIUM';
      const priority: TaskPriority = VALID_PRIORITIES.has(rawPriority as TaskPriority)
        ? (rawPriority as TaskPriority)
        : 'MEDIUM';

      return { title, description, priority };
    })
    .filter((t) => t.title.length > 0)
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  return { tasks };
}