/**
 * Normalizes Schema / JSON-LD / HTML head snippets stored in PostgreSQL.
 * Supports raw JSON-LD, <script type="application/ld+json">...</script>,
 * smart/curly quotes, markdown links, trailing commas, multiple blocks, and HTML snippets.
 */
export function normalizeSchemaInput(rawText) {
  const input = (rawText || '').trim();
  if (!input) return { value: '', error: null };

  const cleaned = input
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .trim()
    .replace(/^```(?:json|jsonld|html)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .replace(/\[([^\]\n"]+)\]\(mailto:([^)\s"]+)\)/gi, '$2')
    .replace(/\[([^\]\n"]+)\]\((https?:\/\/[^)\s"]+)\)/gi, '$2')
    .trim();

  const tryParseJson = (text) => {
    const candidate = (text || '').trim();
    if (!candidate) return null;
    try {
      return JSON.parse(candidate);
    } catch {
      const noTrailingCommas = candidate.replace(/,\s*([}\]])/g, '$1');
      try {
        return JSON.parse(noTrailingCommas);
      } catch {
        return null;
      }
    }
  };

  const scriptMatches = Array.from(
    cleaned.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  );

  if (scriptMatches.length > 0) {
    const parsedBlocks = [];
    let allAreJsonLd = true;
    for (const m of scriptMatches) {
      const attrs = m[1] || '';
      const inner = (m[2] || '').trim();
      const parsed = tryParseJson(inner);
      if (parsed !== null && typeof parsed === 'object' && (!attrs || /ld\+json/i.test(attrs))) {
        parsedBlocks.push(parsed);
      } else {
        allAreJsonLd = false;
      }
    }

    if (allAreJsonLd && parsedBlocks.length === 1) {
      return { value: JSON.stringify(parsedBlocks[0], null, 2), error: null };
    }
    if (allAreJsonLd && parsedBlocks.length > 1) {
      return { value: JSON.stringify(parsedBlocks, null, 2), error: null };
    }
    return { value: cleaned, error: null };
  }

  const directParsed = tryParseJson(cleaned);
  if (directParsed !== null && typeof directParsed === 'object') {
    return { value: JSON.stringify(directParsed, null, 2), error: null };
  }

  // Always allow saving custom head/meta/script snippets or raw custom schema without blocking
  return { value: cleaned, error: null };
}
