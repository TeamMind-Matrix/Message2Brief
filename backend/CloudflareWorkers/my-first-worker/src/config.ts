// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

export const STAGE1_CONFIG = {
  MODEL: '@cf/google/gemma-4-26b-a4b-it',
  MAX_COMPLETION_TOKENS: 4096,
  TEMPERATURE: 0.1,
  MAX_FIFO_HISTORY_ITEMS: 3,
  TOOL_NAME: 'submit_scope_report',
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