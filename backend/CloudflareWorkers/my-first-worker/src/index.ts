// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { STAGE1_CONFIG, buildCorsHeaders } from './config';
import { STAGE1_SKILLBOOK, type SerializedHistoryEntry } from './skills';
import {
  STAGE1_TOOLS,
  STAGE1_TOOL_CHOICE,
  parseAndValidateStage1Output,
} from './tool';

export interface Env {
  AI: Ai;
  ALLOWED_ORIGIN?: string;
}

interface AnalyzeRequestPayload {
  currentMessage?: string;
  message?: string;
  recentHistory?: SerializedHistoryEntry[];
}

function normalizeFifoHistory(history: unknown): SerializedHistoryEntry[] {
  if (!Array.isArray(history)) return [];

  return history
    .filter(
      (item): item is SerializedHistoryEntry =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as SerializedHistoryEntry).seq === 'number' &&
        typeof (item as SerializedHistoryEntry).executiveSummary === 'string'
    )
    .sort((a, b) => a.seq - b.seq)
    .slice(-STAGE1_CONFIG.MAX_FIFO_HISTORY_ITEMS);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = buildCorsHeaders(request, env.ALLOWED_ORIGIN);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return Response.json(
        { error: 'Method Not Allowed. Use POST.' },
        { status: 405, headers: corsHeaders }
      );
    }

    try {
      let body: AnalyzeRequestPayload;
      try {
        body = await request.json<AnalyzeRequestPayload>();
      } catch {
        return Response.json(
          { error: 'Invalid JSON request body.' },
          { status: 400, headers: corsHeaders }
        );
      }

      const currentMessage = (body.currentMessage ?? body.message ?? '').trim();
      if (!currentMessage) {
        return Response.json(
          { error: 'currentMessage is required and cannot be empty.' },
          { status: 400, headers: corsHeaders }
        );
      }

      const fifoContext = normalizeFifoHistory(body.recentHistory);

      const userPrompt =
        fifoContext.length > 0
          ? [
              '### RECENT SERIALIZED PROJECT HISTORY (READ-ONLY CONTEXT, ORDERED BY SEQ)',
              JSON.stringify(fifoContext, null, 2),
              '',
              '### CURRENT CLIENT MESSAGE (EXTRACT SCOPE FROM THIS MESSAGE ONLY)',
              currentMessage,
            ].join('\n')
          : [
              '### CURRENT CLIENT MESSAGE (EXTRACT SCOPE FROM THIS MESSAGE ONLY)',
              currentMessage,
            ].join('\n');

      const aiResponse = await env.AI.run(STAGE1_CONFIG.MODEL, {
        messages: [
          { role: 'system', content: STAGE1_SKILLBOOK },
          { role: 'user', content: userPrompt },
        ],
        max_completion_tokens: STAGE1_CONFIG.MAX_COMPLETION_TOKENS,
        temperature: STAGE1_CONFIG.TEMPERATURE,
        tools: STAGE1_TOOLS,
        tool_choice: STAGE1_TOOL_CHOICE,
      });

      const report = parseAndValidateStage1Output(aiResponse);

      return Response.json(report, {
        status: 200,
        headers: corsHeaders,
      });
    } catch (err) {
      return Response.json(
        {
          error:
            err instanceof Error
              ? err.message
              : 'Unexpected error during Stage 1 scope analysis.',
        },
        { status: 500, headers: corsHeaders }
      );
    }
  },
};