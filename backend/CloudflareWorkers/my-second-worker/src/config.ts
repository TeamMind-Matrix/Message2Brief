// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

export const STAGE2_CONFIG = {
  MODEL: '@cf/zai-org/glm-4.7-flash',
  MAX_COMPLETION_TOKENS: 4096,
  TEMPERATURE: 0.1,
  TOOL_NAME: 'submit_task_cards',
} as const;

export function buildCorsHeaders(
  request: Request,
  allowedOrigin?: string
): Record<string, string> {
  const trimmed = (allowedOrigin ?? '').trim();
  if (!trimmed) {
    return {};
  }

  const requestOrigin = request.headers.get('Origin');
  const resolvedOrigin =
    trimmed === '*'
      ? '*'
      : requestOrigin === trimmed
        ? trimmed
        : '';

  if (!resolvedOrigin) {
    return { Vary: 'Origin' };
  }

  return {
    'Access-Control-Allow-Origin': resolvedOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}