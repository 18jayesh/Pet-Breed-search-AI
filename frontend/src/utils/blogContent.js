const ALLOWED_TAGS = new Set([
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'p',
  'br',
  'hr',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'strike',
  'del',
  'blockquote',
  'pre',
  'code',
  'ul',
  'ol',
  'li',
  'a',
  'img',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'div',
  'span',
]);

const STRIP_COMPLETELY = new Set(['script', 'style', 'iframe', 'object', 'embed', 'form', 'input', 'textarea', 'button']);

export function isHtmlContent(content) {
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|pre|table|div|hr|br|img|strong|em|a|b|i|u|s)\b[^>]*>/i.test(
    content || ''
  );
}

function escapeHtml(text) {
  return (text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatInlineMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
    const safeUrl = /^(https?:\/\/|\/)/i.test(url.trim()) ? url.trim() : '#';
    return `<a href="${escapeHtml(safeUrl)}">${label}</a>`;
  });
  return out;
}

export function markdownToHtml(md) {
  const raw = (md || '').trim();
  if (!raw) return '';
  if (isHtmlContent(raw)) return raw;

  const blocks = raw.split(/\n\s*\n/);
  return blocks
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('### ')) return `<h3>${formatInlineMarkdown(trimmed.slice(4))}</h3>`;
      if (trimmed.startsWith('## ')) return `<h2>${formatInlineMarkdown(trimmed.slice(3))}</h2>`;
      if (trimmed.startsWith('# ')) return `<h1>${formatInlineMarkdown(trimmed.slice(2))}</h1>`;

      const lines = trimmed.split('\n');
      if (lines.every((l) => l.trim().startsWith('- ') || l.trim().startsWith('* '))) {
        return `<ul>${lines.map((l) => `<li>${formatInlineMarkdown(l.trim().slice(2))}</li>`).join('')}</ul>`;
      }
      if (lines.every((l) => /^\d+\.\s/.test(l.trim()))) {
        return `<ol>${lines.map((l) => `<li>${formatInlineMarkdown(l.trim().replace(/^\d+\.\s/, ''))}</li>`).join('')}</ol>`;
      }
      return `<p>${formatInlineMarkdown(trimmed)}</p>`;
    })
    .filter(Boolean)
    .join('\n');
}

export function sanitizeBlogHtml(dirtyHtml) {
  const input = (dirtyHtml || '').trim();
  if (!input) return '';

  if (typeof document === 'undefined') return input;

  const template = document.createElement('template');
  template.innerHTML = input;

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return;
    if (node.nodeType !== Node.ELEMENT_NODE) {
      node.remove();
      return;
    }

    const tag = node.tagName.toLowerCase();
    if (STRIP_COMPLETELY.has(tag)) {
      node.remove();
      return;
    }

    if (!ALLOWED_TAGS.has(tag)) {
      const children = Array.from(node.childNodes);
      children.forEach(cleanNode);
      node.replaceWith(...node.childNodes);
      return;
    }

    // Filter attributes
    Array.from(node.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim();

      if (name.startsWith('on')) {
        node.removeAttribute(attr.name);
        return;
      }

      if (tag === 'a' && name === 'href') {
        if (!/^(https?:\/\/|mailto:|\/|#)/i.test(val)) {
          node.removeAttribute(attr.name);
        }
        return;
      }

      if (tag === 'a' && (name === 'target' || name === 'rel')) {
        return;
      }

      if (tag === 'img' && (name === 'src' || name === 'alt' || name === 'title')) {
        if (name === 'src' && !/^(https?:\/\/|\/)/i.test(val)) {
          node.removeAttribute(attr.name);
        }
        return;
      }

      if (name === 'style') {
        const alignMatch = /text-align\s*:\s*(left|center|right|justify)/i.exec(val);
        if (alignMatch) {
          node.setAttribute('style', `text-align: ${alignMatch[1].toLowerCase()}`);
        } else {
          node.removeAttribute('style');
        }
        return;
      }

      if (name === 'align' && /^(left|center|right|justify)$/i.test(val)) {
        return;
      }

      node.removeAttribute(attr.name);
    });

    if (tag === 'a' && node.getAttribute('href')?.startsWith('http')) {
      node.setAttribute('target', '_blank');
      node.setAttribute('rel', 'noopener noreferrer');
    }

    Array.from(node.childNodes).forEach(cleanNode);
  };

  Array.from(template.content.childNodes).forEach(cleanNode);
  return template.innerHTML;
}

export function toEditableHtml(raw) {
  return sanitizeBlogHtml(markdownToHtml(raw));
}
