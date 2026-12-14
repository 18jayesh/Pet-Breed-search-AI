/**
 * Normalizes Schema / JSON-LD / HTML head snippets pasted from any editor
 * (Google Docs, ChatGPT, Notion, Schema generators, etc.).
 * Handles <script type="application/ld+json"> tags, multiple blocks, curly quotes,
 * markdown mailto links, invisible characters, trailing commas, and raw HTML snippets.
 */

function cleanRawInput(value) {
  return (value || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .replace(/[\u201C\u201D\u201E\u201F\u00AB\u00BB]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .trim()
    .replace(/^```(?:json|jsonld|html)?\s*/i, '')
    .replace(/\s*```$/i, '')
    // Only replace markdown mailto/http links inside a string (never cross " or [ or ])
    .replace(/\[([^\]\n"]+)\]\(mailto:([^)\s"]+)\)/gi, '$2')
    .replace(/\[([^\]\n"]+)\]\((https?:\/\/[^)\s"]+)\)/gi, '$2')
    .trim();
}

function tryParseJson(text) {
  const candidate = (text || '').trim();
  if (!candidate) return null;
  try {
    return JSON.parse(candidate);
  } catch {
    const noTrailing = candidate.replace(/,\s*([}\]])/g, '$1');
    try {
      return JSON.parse(noTrailing);
    } catch {
      return null;
    }
  }
}

export function parseSchemaForHead(rawText) {
  const cleaned = cleanRawInput(rawText);
  if (!cleaned) return { kind: 'empty', items: [], formatted: '' };

  // Check for one or more <script ...>...</script> tags
  const scriptMatches = Array.from(
    cleaned.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)
  );

  if (scriptMatches.length > 0) {
    const jsonBlocks = [];
    let allAreJsonLd = true;

    for (const match of scriptMatches) {
      const attrs = match[1] || '';
      const inner = (match[2] || '').trim();
      const parsed = tryParseJson(inner);
      if (parsed !== null && typeof parsed === 'object' && (!attrs || /ld\+json/i.test(attrs))) {
        jsonBlocks.push(parsed);
      } else {
        allAreJsonLd = false;
      }
    }

    if (allAreJsonLd && jsonBlocks.length === 1) {
      return {
        kind: 'jsonld',
        items: jsonBlocks,
        formatted: JSON.stringify(jsonBlocks[0], null, 2),
      };
    }

    if (allAreJsonLd && jsonBlocks.length > 1) {
      return {
        kind: 'jsonld',
        items: jsonBlocks,
        formatted: JSON.stringify(jsonBlocks, null, 2),
      };
    }

    return { kind: 'html', items: [], formatted: cleaned };
  }

  const direct = tryParseJson(cleaned);
  if (direct !== null && typeof direct === 'object') {
    return {
      kind: 'jsonld',
      items: Array.isArray(direct) ? direct : [direct],
      formatted: JSON.stringify(direct, null, 2),
    };
  }

  // Allow any HTML head/meta/script/link/style/noscript snippet
  if (/^<(meta|link|script|noscript|style|!--)/i.test(cleaned)) {
    return { kind: 'html', items: [], formatted: cleaned };
  }

  return { kind: 'raw', items: [], formatted: cleaned };
}

export function parseJsonLdInput(value) {
  const result = parseSchemaForHead(value);
  return result.formatted;
}

export function getJsonLdStatusInfo(value) {
  const result = parseSchemaForHead(value);
  if (result.kind === 'empty') {
    return { status: 'empty', message: '' };
  }
  if (result.kind === 'jsonld') {
    return {
      status: 'valid',
      message: 'Valid JSON-LD detected. Script tags, smart quotes & links auto-format on save.',
    };
  }
  if (result.kind === 'html') {
    return {
      status: 'valid',
      message: 'Valid HTML / Script snippet detected and ready to inject.',
    };
  }
  return {
    status: 'warn',
    message:
      'Custom code detected (will still save, or check brackets/quotes if you intended pure JSON-LD).',
  };
}

export function getJsonLdError(value) {
  const info = getJsonLdStatusInfo(value);
  return info.status === 'warn' ? info.message : '';
}
