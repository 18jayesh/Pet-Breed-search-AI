import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code2,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Pilcrow,
  Quote,
  Redo2,
  RemoveFormatting,
  Sparkles,
  Strikethrough,
  Table2,
  Underline,
  Undo2,
} from 'lucide-react';
import { sanitizeBlogHtml, toEditableHtml } from '../../utils/blogContent';

const HEADING_BUTTONS = ['H1', 'H2', 'H3', 'H4', 'H5', 'H6'];

function ToolbarButton({ onClick, title, active = false, children }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onMouseDown={(e) => {
        // Keep selection inside contentEditable when clicking toolbar buttons
        e.preventDefault();
      }}
      onClick={onClick}
      className={`h-8 min-w-[30px] px-1.5 rounded-md flex items-center justify-center text-xs font-semibold transition ${
        active
          ? 'bg-slate-900 text-white shadow-sm'
          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
      }`}
    >
      {children}
    </button>
  );
}

function ToolbarDivider() {
  return <span className="h-5 w-px bg-slate-200 mx-1 shrink-0" aria-hidden="true" />;
}

export default function RichBlogEditor({ value = '', onChange, editorKey = 'default' }) {
  const [mode, setMode] = useState('visual'); // 'visual' | 'html' | 'preview'
  const [activePopover, setActivePopover] = useState(null); // 'link' | 'image' | 'table' | null
  const [linkForm, setLinkForm] = useState({ url: '', text: '' });
  const [imageForm, setImageForm] = useState({ url: '', alt: '' });
  const [tableForm, setTableForm] = useState({ rows: 3, cols: 3 });
  const [activeBlock, setActiveBlock] = useState('P');
  const [activeMarks, setActiveMarks] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    ul: false,
    ol: false,
  });

  const editorRef = useRef(null);
  const savedRangeRef = useRef(null);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    const sel = window.getSelection();
    if (savedRangeRef.current && sel) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const syncToolbarState = () => {
    try {
      const block = (document.queryCommandValue('formatBlock') || '').toUpperCase().replace(/[<>]/g, '');
      setActiveBlock(block || 'P');
      setActiveMarks({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        ul: document.queryCommandState('insertUnorderedList'),
        ol: document.queryCommandState('insertOrderedList'),
      });
    } catch {
      // Ignore queryCommandState exceptions in unsupported contexts
    }
  };

  // Load initial/reset HTML into Visual DOM only when switching blog item or entering Visual mode
  useEffect(() => {
    if (mode === 'visual' && editorRef.current) {
      const html = toEditableHtml(value);
      if (editorRef.current.innerHTML !== html) {
        editorRef.current.innerHTML = html;
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editorKey, mode]);

  const emitEditorHtml = () => {
    if (!editorRef.current) return;
    const rawHtml = editorRef.current.innerHTML;
    const clean = rawHtml === '<br>' ? '' : rawHtml;
    onChange(clean);
  };

  const runCmd = (command, arg = null) => {
    if (mode !== 'visual' || !editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false, arg);
    emitEditorHtml();
    syncToolbarState();
  };

  const formatHeading = (tag) => {
    runCmd('formatBlock', `<${tag.toLowerCase()}>`);
  };

  const insertHtmlAtCursor = (html) => {
    if (mode !== 'visual' || !editorRef.current) return;
    restoreSelection();
    document.execCommand('insertHTML', false, html);
    emitEditorHtml();
    syncToolbarState();
  };

  const openPopover = (type) => {
    saveSelection();
    if (type === 'link') {
      const sel = window.getSelection();
      setLinkForm({ url: 'https://', text: sel ? sel.toString() : '' });
    }
    setActivePopover((prev) => (prev === type ? null : type));
  };

  const handleInsertLink = (e) => {
    e.preventDefault();
    const url = linkForm.url.trim();
    if (!url) return;
    const label = (linkForm.text || url).trim();
    const safeUrl = /^(https?:\/\/|mailto:|\/)/i.test(url) ? url : `https://${url}`;
    const safeText = label.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    insertHtmlAtCursor(`<a href="${safeUrl.replace(/"/g, '&quot;')}">${safeText}</a>`);
    setActivePopover(null);
  };

  const handleInsertImage = (e) => {
    e.preventDefault();
    const url = imageForm.url.trim();
    if (!url) return;
    const safeUrl = /^(https?:\/\/|\/)/i.test(url) ? url : `https://${url}`;
    const safeAlt = (imageForm.alt || 'Blog image').replace(/"/g, '&quot;');
    insertHtmlAtCursor(
      `<p><img src="${safeUrl.replace(/"/g, '&quot;')}" alt="${safeAlt}" /></p>`
    );
    setImageForm({ url: '', alt: '' });
    setActivePopover(null);
  };

  const handleInsertTable = (e) => {
    e.preventDefault();
    const rows = Math.min(12, Math.max(2, Number(tableForm.rows) || 3));
    const cols = Math.min(8, Math.max(2, Number(tableForm.cols) || 3));
    const headerCells = Array.from({ length: cols }, (_, c) => `<th>Header ${c + 1}</th>`).join('');
    const bodyRows = Array.from({ length: rows - 1 }, () => {
      const cells = Array.from({ length: cols }, () => '<td>Cell</td>').join('');
      return `<tr>${cells}</tr>`;
    }).join('');
    insertHtmlAtCursor(
      `<table><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`
    );
    setActivePopover(null);
  };

  const handleInsertCodeBlock = () => {
    saveSelection();
    const selectedText = window.getSelection()?.toString()?.trim() || 'Code snippet here...';
    const escaped = selectedText.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    insertHtmlAtCursor(`<pre><code>${escaped}</code></pre><p><br></p>`);
  };

  const handleModeSwitch = (nextMode) => {
    if (mode === 'visual' && editorRef.current) {
      emitEditorHtml();
    }
    setActivePopover(null);
    setMode(nextMode);
  };

  const previewHtml = sanitizeBlogHtml(toEditableHtml(value));

  return (
    <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden text-slate-900">
      {/* Header Row */}
      <div className="px-5 pt-4 pb-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold text-slate-900">Content</span>
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 font-medium">
          <Sparkles className="w-3.5 h-3.5 text-slate-400" />
          HTML stored for the existing blog model
        </span>
      </div>

      {/* Mode Switcher: Visual | HTML | Preview */}
      <div className="px-5 pt-3 pb-2.5 flex items-center gap-2 bg-white">
        {[
          { id: 'visual', label: 'Visual' },
          { id: 'html', label: 'HTML' },
          { id: 'preview', label: 'Preview' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleModeSwitch(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === tab.id
                ? 'bg-white text-slate-900 border border-slate-300 shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Formatting Toolbar (Visual Mode) */}
      {mode === 'visual' && (
        <div className="mx-5 mb-3 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5">
          <div className="flex flex-wrap items-center gap-0.5">
            <ToolbarButton title="Undo" onClick={() => runCmd('undo')}>
              <Undo2 className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Redo" onClick={() => runCmd('redo')}>
              <Redo2 className="w-3.5 h-3.5" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarButton title="Bold" active={activeMarks.bold} onClick={() => runCmd('bold')}>
              <Bold className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Italic" active={activeMarks.italic} onClick={() => runCmd('italic')}>
              <Italic className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Underline"
              active={activeMarks.underline}
              onClick={() => runCmd('underline')}
            >
              <Underline className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Strikethrough"
              active={activeMarks.strikeThrough}
              onClick={() => runCmd('strikeThrough')}
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </ToolbarButton>

            <ToolbarDivider />

            {HEADING_BUTTONS.map((h) => (
              <ToolbarButton
                key={h}
                title={`Heading ${h.slice(1)}`}
                active={activeBlock === h}
                onClick={() => formatHeading(h)}
              >
                <span className="text-[11px] font-bold tracking-tight">{h}</span>
              </ToolbarButton>
            ))}
            <ToolbarButton
              title="Paragraph"
              active={activeBlock === 'P' || activeBlock === 'DIV'}
              onClick={() => formatHeading('P')}
            >
              <Pilcrow className="w-3.5 h-3.5" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarButton
              title="Bulleted List"
              active={activeMarks.ul}
              onClick={() => runCmd('insertUnorderedList')}
            >
              <List className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Numbered List"
              active={activeMarks.ol}
              onClick={() => runCmd('insertOrderedList')}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Blockquote"
              active={activeBlock === 'BLOCKQUOTE'}
              onClick={() => runCmd('formatBlock', '<blockquote>')}
            >
              <Quote className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Code Block" onClick={handleInsertCodeBlock}>
              <Code2 className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Link"
              active={activePopover === 'link'}
              onClick={() => openPopover('link')}
            >
              <Link2 className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Image URL"
              active={activePopover === 'image'}
              onClick={() => openPopover('image')}
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton
              title="Insert Table"
              active={activePopover === 'table'}
              onClick={() => openPopover('table')}
            >
              <Table2 className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Horizontal Divider" onClick={() => runCmd('insertHorizontalRule')}>
              <Minus className="w-3.5 h-3.5" />
            </ToolbarButton>

            <ToolbarDivider />

            <ToolbarButton title="Align Left" onClick={() => runCmd('justifyLeft')}>
              <AlignLeft className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Align Center" onClick={() => runCmd('justifyCenter')}>
              <AlignCenter className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Align Right" onClick={() => runCmd('justifyRight')}>
              <AlignRight className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Justify" onClick={() => runCmd('justifyFull')}>
              <AlignJustify className="w-3.5 h-3.5" />
            </ToolbarButton>
            <ToolbarButton title="Clear Formatting" onClick={() => runCmd('removeFormat')}>
              <RemoveFormatting className="w-3.5 h-3.5" />
            </ToolbarButton>
          </div>

          {/* Inline Popovers for Link / Image / Table */}
          {activePopover === 'link' && (
            <form
              onSubmit={handleInsertLink}
              className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                required
                value={linkForm.url}
                onChange={(e) => setLinkForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="https://example.com or /tools/dog-age-calculator"
                className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
              <input
                type="text"
                value={linkForm.text}
                onChange={(e) => setLinkForm((p) => ({ ...p, text: e.target.value }))}
                placeholder="Link text (optional)"
                className="w-44 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Insert Link
              </button>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
            </form>
          )}

          {activePopover === 'image' && (
            <form
              onSubmit={handleInsertImage}
              className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2"
            >
              <input
                type="text"
                required
                value={imageForm.url}
                onChange={(e) => setImageForm((p) => ({ ...p, url: e.target.value }))}
                placeholder="Image URL (e.g. /breeds/golden-retriever.jpg or https://...)"
                className="flex-1 min-w-[220px] px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
              <input
                type="text"
                value={imageForm.alt}
                onChange={(e) => setImageForm((p) => ({ ...p, alt: e.target.value }))}
                placeholder="Alt description"
                className="w-44 px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Insert Image
              </button>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
            </form>
          )}

          {activePopover === 'table' && (
            <form
              onSubmit={handleInsertTable}
              className="mt-2 pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2 text-xs text-slate-700"
            >
              <label className="flex items-center gap-1.5 font-semibold">
                Rows:
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={tableForm.rows}
                  onChange={(e) => setTableForm((p) => ({ ...p, rows: e.target.value }))}
                  className="w-16 px-2 py-1 rounded border border-slate-300 bg-white text-slate-900"
                />
              </label>
              <label className="flex items-center gap-1.5 font-semibold">
                Cols:
                <input
                  type="number"
                  min={2}
                  max={8}
                  value={tableForm.cols}
                  onChange={(e) => setTableForm((p) => ({ ...p, cols: e.target.value }))}
                  className="w-16 px-2 py-1 rounded border border-slate-300 bg-white text-slate-900"
                />
              </label>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
              >
                Insert Table
              </button>
              <button
                type="button"
                onClick={() => setActivePopover(null)}
                className="px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:bg-slate-200"
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}

      {/* Editor Body */}
      <div className="px-5 pb-5">
        {mode === 'visual' && (
          <div className="relative rounded-xl border border-slate-200 bg-white focus-within:border-brand-500 transition">
            {!value?.replace(/<[^>]+>/g, '').trim() && (
              <span className="pointer-events-none absolute top-4 left-4 text-sm text-slate-400">
                Start writing content...
              </span>
            )}
            <div
              ref={editorRef}
              contentEditable
              suppressContentEditableWarning
              onInput={emitEditorHtml}
              onKeyUp={() => {
                saveSelection();
                syncToolbarState();
              }}
              onMouseUp={() => {
                saveSelection();
                syncToolbarState();
              }}
              className="rich-editor-canvas min-h-[380px] p-4 text-sm text-slate-800 leading-relaxed focus:outline-none [&_h1]:text-3xl [&_h1]:font-black [&_h1]:my-3 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-2.5 [&_h4]:text-lg [&_h4]:font-bold [&_h4]:my-2 [&_h5]:text-base [&_h5]:font-bold [&_h5]:my-1.5 [&_h6]:text-sm [&_h6]:font-bold [&_h6]:uppercase [&_h6]:my-1.5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:my-3 [&_pre]:bg-slate-900 [&_pre]:text-emerald-300 [&_pre]:p-3.5 [&_pre]:rounded-xl [&_pre]:font-mono [&_pre]:text-xs [&_pre]:my-3 [&_pre]:overflow-x-auto [&_a]:text-brand-600 [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-3 [&_hr]:border-slate-200 [&_hr]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_td]:border [&_td]:border-slate-300 [&_td]:px-3 [&_td]:py-2"
            />
          </div>
        )}

        {mode === 'html' && (
          <textarea
            rows={16}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="<h2>Your HTML content here...</h2>"
            className="w-full min-h-[380px] p-4 rounded-xl border border-slate-200 bg-slate-950 text-emerald-300 font-mono text-xs leading-relaxed focus:border-brand-500 focus:outline-none"
          />
        )}

        {mode === 'preview' && (
          <div className="min-h-[380px] p-5 rounded-xl border border-slate-200 bg-slate-50/50">
            {previewHtml ? (
              <div
                className="text-sm text-slate-800 leading-relaxed [&_h1]:text-3xl [&_h1]:font-black [&_h1]:my-3 [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:my-3 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:my-2.5 [&_h4]:text-lg [&_h4]:font-bold [&_h4]:my-2 [&_h5]:text-base [&_h5]:font-bold [&_h5]:my-1.5 [&_h6]:text-sm [&_h6]:font-bold [&_h6]:uppercase [&_h6]:my-1.5 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 [&_blockquote]:border-l-4 [&_blockquote]:border-brand-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-slate-600 [&_blockquote]:my-3 [&_pre]:bg-slate-900 [&_pre]:text-emerald-300 [&_pre]:p-3.5 [&_pre]:rounded-xl [&_pre]:font-mono [&_pre]:text-xs [&_pre]:my-3 [&_pre]:overflow-x-auto [&_a]:text-brand-600 [&_a]:underline [&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-3 [&_hr]:border-slate-200 [&_hr]:my-4 [&_table]:w-full [&_table]:border-collapse [&_table]:my-3 [&_th]:border [&_th]:border-slate-300 [&_th]:bg-slate-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold [&_td]:border [&_td]:border-slate-300 [&_td]:px-3 [&_td]:py-2"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            ) : (
              <p className="text-sm text-slate-400 italic">Nothing written yet to preview.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
