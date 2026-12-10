// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

interface Env {
  STAGE2: {
    fetch: (request: Request) => Promise<Response>;
  };
}

interface PagesHandlerContext {
  request: Request;
  env: Env;
}

export const onRequestPost = async (context: PagesHandlerContext): Promise<Response> => {
  if (!context.env.STAGE2) {
    return new Response(
      JSON.stringify({ error: 'STAGE2 service binding is not configured on Cloudflare Pages.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
  return context.env.STAGE2.fetch(context.request);
};