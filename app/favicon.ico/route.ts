const ICON = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="DeutschDebug">
  <rect width="64" height="64" rx="12" fill="#fbbf24" />
  <text x="32" y="43" font-family="monospace" font-size="32" font-weight="bold" fill="#09090b" text-anchor="middle">DD</text>
</svg>`;

export function GET() {
  return new Response(ICON, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, immutable",
    },
  });
}