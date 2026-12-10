// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { STAGE2_CONFIG, buildCorsHeaders } from './config';
import { STAGE2_SKILLBOOK } from './skills';
import {
  STAGE2_TOOLS,
  STAGE2_TOOL_CHOICE,
  parseAndValidateStage2Output,
} from './tool';

export interface Env {
  AI: Ai;
  ALLOWED_ORIGIN?: string;
}

interface GenerateTasksRequestPayload {
  currentMessage?: string;
  message?: string;
  buckets?: {
    critical?: string[];
    high?: string[];
    medium?: string[];
    low?: string[];
  };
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
      let body: GenerateTasksRequestPayload;
      try {
        body = await request.json<GenerateTasksRequestPayload>();
      } catch {
        return Response.json(
          { error: 'Invalid JSON request body.' },
          { status: 400, headers: corsHeaders }
        );
      }

      if (!body.buckets || typeof body.buckets !== 'object') {
        return Response.json(
          { error: 'buckets object is required.' },
          { status: 400, headers: corsHeaders }
        );
      }

      const currentMessage = (body.currentMessage ?? body.message ?? '').trim();

      const userPrompt = [
        '### CLASSIFIED PRIORITY BUCKETS',
        JSON.stringify(body.buckets, null, 2),
        ...(currentMessage
          ? ['', '### ORIGINAL CLIENT MESSAGE (FOR CONTEXT & CONSTRAINTS)', currentMessage]
          : []),
      ].join('\n');

      const aiResponse = await env.AI.run(STAGE2_CONFIG.MODEL, {
        messages: [
          { role: 'system', content: STAGE2_SKILLBOOK },
          { role: 'user', content: userPrompt },
        ],
        max_completion_tokens: STAGE2_CONFIG.MAX_COMPLETION_TOKENS,
        temperature: STAGE2_CONFIG.TEMPERATURE,
        tools: STAGE2_TOOLS,
        tool_choice: STAGE2_TOOL_CHOICE,
      });

      const result = parseAndValidateStage2Output(aiResponse);

      return Response.json(result, {
        status: 200,
        headers: corsHeaders,
      });
    } catch (err) {
      return Response.json(
        {
          error:
            err instanceof Error
              ? err.message
              : 'Unexpected error during Stage 2 task extraction.',
        },
        { status: 500, headers: corsHeaders }
      );
    }
  },
};