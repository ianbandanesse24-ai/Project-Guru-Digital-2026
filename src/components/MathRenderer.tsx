import React, { useMemo, useState, useEffect, useRef } from 'react';
import katex from 'katex';
import mermaid from 'mermaid';
import { sanitizeVisualSvg } from '../lib/visualPresentationRules';
import {
  Maximize2,
  Copy,
  Check,
  Image as ImageIcon,
  ZoomIn,
  X,
  ExternalLink,
  Code2,
  Table as TableIcon,
} from 'lucide-react';

interface MathRendererProps {
  content: string;
  className?: string;
  displayMode?: boolean;
  allowImageZoom?: boolean;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Comprehensive Rich Scientific & Educational Content Renderer
 * Safe placeholder token architecture:
 * 1. Protects KaTeX formulas, code blocks, images from line-splitting & <br/> injections
 * 2. Parses Markdown tables, headings, blockquotes, task lists, and lists accurately
 * 3. Supports scientific symbols, Greek letters, and deep learning badges
 * 4. Image modal lightbox zoom
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
  content,
  className = '',
  displayMode = false,
  allowImageZoom = true,
}) => {
  const [selectedImage, setSelectedImage] = useState<{ src: string; alt: string } | null>(null);

  const renderedHtml = useMemo(() => {
    if (!content) return '';

    // If pure LaTeX string without delimiters and requested displayMode
    if (
      displayMode &&
      !content.includes('$') &&
      !content.includes('\\(') &&
      !content.includes('\\[')
    ) {
      try {
        return katex.renderToString(content.trim(), {
          displayMode: true,
          throwOnError: false,
        });
      } catch {
        return escapeHtml(content);
      }
    }

    const mathBlockTokens: string[] = [];
    const mathInlineTokens: string[] = [];
    const codeBlockTokens: string[] = [];
    const imageTokens: string[] = [];

    let text = content;

    // STEP 1: Extract Fenced Code Blocks (``` ... ```)
    text = text.replace(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g, (_, lang, code) => {
      const rawCode = code.trim();
      const langLower = (lang || '').toLowerCase();

      if (langLower === 'svg' || (langLower === '' && /^<svg[\s>]/i.test(rawCode))) {
        const safeSvg = sanitizeVisualSvg(rawCode);
        const tokenIndex = codeBlockTokens.length;
        const html = `<div class="my-4 p-2.5 sm:p-4 rounded-xl bg-white border border-slate-300 shadow-md overflow-x-auto flex justify-center [&>svg]:max-w-full [&>svg]:h-auto">${safeSvg}</div>`;
        codeBlockTokens.push(html);
        return `\n\n__CODE_BLOCK_${tokenIndex}__\n\n`;
      }

      if (langLower === 'mermaid') {
        const escapedMermaid = escapeHtml(rawCode);
        const tokenIndex = codeBlockTokens.length;
        const html = `<div class="my-4 rounded-xl overflow-hidden border border-teal-500/40 bg-white shadow-lg">
          <div class="px-3 py-1.5 bg-teal-950/90 text-teal-200 border-b border-teal-900/60 flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono font-bold">
            <span>📊 DIAGRAM KONSEP (MERMAID)</span>
            <span class="text-[10px] opacity-75">(Visualisasi Alur & Struktur)</span>
          </div>
          <div class="mermaid p-2.5 sm:p-4 text-center overflow-x-auto text-slate-900 text-xs sm:text-sm font-mono whitespace-pre" data-mermaid-source="${escapedMermaid}">${escapedMermaid}</div>
        </div>`;
        codeBlockTokens.push(html);
        return `\n\n__CODE_BLOCK_${tokenIndex}__\n\n`;
      }

      if (langLower === 'html') {
        const escapedSrcDoc = rawCode.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
        const tokenIndex = codeBlockTokens.length;
        const html = `<div class="my-4 rounded-xl overflow-hidden border border-indigo-500/40 bg-white shadow-lg">
          <div class="px-3 py-1.5 bg-indigo-950/90 text-indigo-200 border-b border-indigo-900/60 flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono font-bold">
            <span>🧪 VISUALISASI INTERAKTIF (HTML)</span>
            <span class="text-[10px] opacity-75">(Simulasi & Grafik Interaktif)</span>
          </div>
          <iframe sandbox="allow-scripts" srcdoc="${escapedSrcDoc}" title="Visual Interaktif" class="w-full min-h-[220px] sm:min-h-[340px] lg:min-h-[400px] border-0 bg-white"></iframe>
        </div>`;
        codeBlockTokens.push(html);
        return `\n\n__CODE_BLOCK_${tokenIndex}__\n\n`;
      }

      const isDiagram =
        code.includes('┌') ||
        code.includes('+--') ||
        code.includes('|') ||
        code.includes('──►') ||
        code.includes('-->') ||
        code.includes('KANVAS') ||
        code.includes('SKETSA') ||
        lang === 'ascii' ||
        lang === 'diagram' ||
        lang === 'flowchart';

      const isCanvas = code.includes('KANVAS') || code.includes('SKETSA') || code.includes('KREASI');

      let blockTitle = lang ? lang.toUpperCase() : 'RUMUS / KODE';
      if (isCanvas) {
        blockTitle = '🎨 KANVAS KREASI & SKETSA VISUAL SISWA';
      } else if (isDiagram) {
        blockTitle = '📊 BAGAN DIAGRAM / ILUSTRASI KONSEP';
      }

      const borderColor = isCanvas
        ? 'border-[var(--app-border-strong)] bg-[var(--app-surface-muted)]'
        : isDiagram
        ? 'border-teal-500/40 bg-[var(--app-surface-muted)] shadow-sm'
        : 'border-[var(--app-border)] bg-[var(--app-surface-muted)]';

      const headerBg = isCanvas
        ? 'bg-[#2B4D5F] text-white border-[var(--app-border)]'
        : isDiagram
        ? 'bg-[#2B4D5F] text-white border-[var(--app-border)]'
        : 'bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border-[var(--app-border)]';

      const tokenIndex = codeBlockTokens.length;
      const html = `<div class="my-4 rounded-xl overflow-hidden border ${borderColor}">
        <div class="px-3 py-1.5 ${headerBg} border-b flex flex-wrap items-center justify-between gap-1 text-[11px] font-mono font-bold">
          <span>${blockTitle}</span>
          <span class="text-[10px] opacity-80">${isCanvas ? '(Ruang Gambar Siswa)' : '(Notasi & Visualisasi)'}</span>
        </div>
        <pre class="p-2.5 sm:p-3.5 text-[11px] sm:text-xs font-mono overflow-x-auto text-[var(--app-text)] leading-relaxed custom-scrollbar bg-[var(--app-surface)]"><code>${escapeHtml(
          rawCode
        )}</code></pre>
      </div>`;
      codeBlockTokens.push(html);
      return `\n\n__CODE_BLOCK_${tokenIndex}__\n\n`;
    });

    // STEP 2: Extract Block LaTeX: $$...$$ or \[...\]
    text = text.replace(/\$\$([\s\S]*?)\$\$/g, (_, math) => {
      const tokenIndex = mathBlockTokens.length;
      let rendered = '';
      try {
        rendered = katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
        rendered = `<div class="katex-block my-4 overflow-x-auto py-3 px-4 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] text-center text-[var(--app-text)] shadow-xs relative group"><div class="katex-inner inline-block">${rendered}</div></div>`;
      } catch {
        rendered = `<div class="katex-error font-mono text-rose-600 dark:text-rose-400 p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-lg border border-rose-300 dark:border-rose-800 text-xs">${escapeHtml(
          math
        )}</div>`;
      }
      mathBlockTokens.push(rendered);
      return `\n\n__MATH_BLOCK_${tokenIndex}__\n\n`;
    });

    text = text.replace(/\\\[([\s\S]*?)\\\]/g, (_, math) => {
      const tokenIndex = mathBlockTokens.length;
      let rendered = '';
      try {
        rendered = katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
        rendered = `<div class="katex-block my-4 overflow-x-auto py-3 px-4 bg-[var(--app-surface-muted)] rounded-xl border border-[var(--app-border)] text-center text-[var(--app-text)] shadow-xs relative group"><div class="katex-inner inline-block">${rendered}</div></div>`;
      } catch {
        rendered = `<div class="katex-error font-mono text-rose-600 dark:text-rose-400 p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-lg border border-rose-300 dark:border-rose-800 text-xs">${escapeHtml(
          math
        )}</div>`;
      }
      mathBlockTokens.push(rendered);
      return `\n\n__MATH_BLOCK_${tokenIndex}__\n\n`;
    });

    // STEP 3: Extract Inline LaTeX: $...$ or \(...\)
    text = text.replace(/\$([^\$\n\r]+?)\$/g, (_, math) => {
      const tokenIndex = mathInlineTokens.length;
      let rendered = '';
      try {
        rendered = `<span class="katex-inline inline-block px-1 font-normal">${katex.renderToString(
          math.trim(),
          { displayMode: false, throwOnError: false }
        )}</span>`;
      } catch {
        rendered = `<code class="text-amber-700 dark:text-amber-300 font-mono text-xs px-1 bg-[var(--app-surface-muted)] rounded">${escapeHtml(
          math
        )}</code>`;
      }
      mathInlineTokens.push(rendered);
      return `__MATH_INLINE_${tokenIndex}__`;
    });

    text = text.replace(/\\\(([\s\S]*?)\\\)/g, (_, math) => {
      const tokenIndex = mathInlineTokens.length;
      let rendered = '';
      try {
        rendered = `<span class="katex-inline inline-block px-1 font-normal">${katex.renderToString(
          math.trim(),
          { displayMode: false, throwOnError: false }
        )}</span>`;
      } catch {
        rendered = `<code class="text-amber-700 dark:text-amber-300 font-mono text-xs px-1 bg-[var(--app-surface-muted)] rounded">${escapeHtml(
          math
        )}</code>`;
      }
      mathInlineTokens.push(rendered);
      return `__MATH_INLINE_${tokenIndex}__`;
    });

    // STEP 4: Extract Images: ![alt](url)
    text = text.replace(/!\[(.*?)\]\((.*?)\)/g, (_, alt, url) => {
      const safeAlt = escapeHtml(alt || 'Ilustrasi Pembelajaran');
      const safeUrl = url.trim();
      const tokenIndex = imageTokens.length;
      const html = `<figure class="my-4 flex flex-col items-center justify-center p-2 rounded-2xl bg-[var(--app-surface-muted)] border border-[var(--app-border)]">
        <img src="${safeUrl}" alt="${safeAlt}" class="max-h-96 max-w-full rounded-xl object-contain shadow-md cursor-pointer hover:opacity-95 transition" data-zoom-src="${safeUrl}" data-zoom-alt="${safeAlt}" loading="lazy" />
        <figcaption class="mt-2 text-xs font-semibold text-[var(--app-text-muted)] text-center flex items-center space-x-1.5">
          <span>${safeAlt}</span>
        </figcaption>
      </figure>`;
      imageTokens.push(html);
      return `\n\n__IMAGE_${tokenIndex}__\n\n`;
    });

    // Helper for Pedagogical Badges & Chips
    const formatBadges = (str: string) => {
      return str
        .replace(/\[(Mindful Learning|Mindful)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60 my-0.5 mr-1">🧠 Mindful Learning</span>')
        .replace(/\[(Meaningful Learning|Meaningful)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 my-0.5 mr-1">💡 Meaningful Learning</span>')
        .replace(/\[(Joyful Learning|Joyful)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 my-0.5 mr-1">🎉 Joyful Learning</span>')
        .replace(/\[(Deep Learning|Pembelajaran Mendalam)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border-strong)] my-0.5 mr-1">✨ Deep Learning</span>')
        .replace(/\[(Diferensiasi Konten|Diferensiasi Proses|Diferensiasi Produk|Diferensiasi Lingkungan|Diferensiasi)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 my-0.5 mr-1">🎯 $1</span>')
        .replace(/\[(HOTS)\]/gi, '<span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 my-0.5 mr-1">🔥 HOTS</span>')
        .replace(/\[(MOTS)\]/gi, '<span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-100 dark:bg-sky-900/60 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-700/60 my-0.5 mr-1">⚡ MOTS</span>')
        .replace(/\[(LOTS)\]/gi, '<span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[var(--app-surface-muted)] text-[var(--app-text-muted)] border border-[var(--app-border)] my-0.5 mr-1">📖 LOTS</span>')
        .replace(/\[(Tujuan Pembelajaran|TP)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)] my-0.5 mr-1">🎯 TP</span>')
        .replace(/\[(Alur Tujuan Pembelajaran|ATP)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-[var(--app-accent-soft)] text-[#2B4D5F] dark:text-[#7EB3CC] border border-[var(--app-border)] my-0.5 mr-1">📈 ATP</span>')
        .replace(/\[(Asesmen Formatif|Formatif)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 my-0.5 mr-1">📝 Asesmen Formatif</span>')
        .replace(/\[(Asesmen Sumatif|Sumatif)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 my-0.5 mr-1">📊 Asesmen Sumatif</span>')
        .replace(/\[(Asesmen Awal|Diagnostik)\]/gi, '<span class="inline-block px-2 py-0.5 rounded-md text-[10px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60 my-0.5 mr-1">🔍 Asesmen Awal</span>')
        .replace(/\[(KKTP)\]/gi, '<span class="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-cyan-100 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/60 my-0.5 mr-1">🎯 KKTP</span>')
        .replace(/(?:🟢\s*(\d*\s*JP|\d+)|\[KBM\s*(\d*\s*JP|\d+)\])/gi, '<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 my-0.5 mr-1">🟢 $1$2</span>')
        .replace(/\[KBM\]/gi, '<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 my-0.5 mr-1">🟢 KBM</span>')
        .replace(/(?:🔴\s*LIBUR|\[LIBUR[^\]]*\])/gi, '<span class="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 my-0.5 mr-1">🔴 LIBUR</span>')
        .replace(/<u>(.*?)<\/u>/gi, '<u class="underline underline-offset-2">$1</u>');
    };

    // STEP 5: Line-by-Line Markdown Parsing (Headings, Tables, Lists, Callouts, Paragraphs)
    const rawLines = text.split(/\r?\n/);
    const htmlBlocks: string[] = [];
    let tableBuffer: string[] = [];
    let listBuffer: { type: 'ul' | 'ol'; items: string[] } | null = null;

    const flushList = () => {
      if (!listBuffer) return;
      if (listBuffer.type === 'ul') {
        htmlBlocks.push(
          `<ul class="my-2.5 space-y-1 pl-5 list-disc text-[var(--app-text)]">${listBuffer.items
            .map((item) => `<li class="leading-relaxed">${item}</li>`)
            .join('')}</ul>`
        );
      } else {
        htmlBlocks.push(
          `<ol class="my-2.5 space-y-1 pl-5 list-decimal text-[var(--app-text)]">${listBuffer.items
            .map((item) => `<li class="leading-relaxed">${item}</li>`)
            .join('')}</ol>`
        );
      }
      listBuffer = null;
    };

    const flushTable = () => {
      if (tableBuffer.length === 0) return;

      const headerLine = tableBuffer[0];
      const dataLines = tableBuffer.slice(1).filter((l) => !/^\|[\s\-:|]+\|$/.test(l.trim()));

      const parseRow = (row: string) => {
        return row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => formatBadges(c.trim().replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')));
      };

      const headers = parseRow(headerLine);
      const rows = dataLines.map(parseRow);

      let tableHtml = `<div class="my-4 overflow-x-auto rounded-xl border border-[var(--app-border)] shadow-xs bg-[var(--app-surface)] custom-scrollbar">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="bg-[#2B4D5F] text-white border-b border-[var(--app-border)] font-bold">`;

      headers.forEach((h) => {
        tableHtml += `<th class="p-2.5 font-bold tracking-wide">${h}</th>`;
      });

      tableHtml += `</tr></thead><tbody class="divide-y divide-[var(--app-border)]">`;

      rows.forEach((r, idx) => {
        const bgClass = idx % 2 === 0 ? 'bg-[var(--app-surface)]' : 'bg-[var(--app-surface-muted)]';
        tableHtml += `<tr class="${bgClass} hover:bg-[var(--app-accent-soft)] transition-colors">`;
        r.forEach((cell) => {
          tableHtml += `<td class="p-2.5 text-[var(--app-text)] align-top">${cell}</td>`;
        });
        tableHtml += `</tr>`;
      });

      tableHtml += `</tbody></table></div>`;
      htmlBlocks.push(tableHtml);
      tableBuffer = [];
    };

    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i];
      const trimmed = line.trim();

      // Check placeholder tokens on their own line
      if (/^__(CODE_BLOCK|MATH_BLOCK|IMAGE)_\d+__$/.test(trimmed)) {
        flushList();
        flushTable();
        htmlBlocks.push(trimmed);
        continue;
      }

      // Check table row
      if (trimmed.startsWith('|') && trimmed.slice(1).includes('|')) {
        flushList();
        tableBuffer.push(trimmed);
        continue;
      } else if (tableBuffer.length > 0) {
        flushTable();
      }

      // Empty line
      if (!trimmed) {
        flushList();
        continue;
      }

      // Horizontal Rule
      if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
        flushList();
        htmlBlocks.push('<hr class="my-5 border-[var(--app-border)]" />');
        continue;
      }

      // Headings
      if (trimmed.startsWith('# ')) {
        flushList();
        const hText = formatBadges(trimmed.replace(/^#\s+/, '').replace(/\*\*/g, ''));
        htmlBlocks.push(`<h1 class="text-base sm:text-lg lg:text-xl font-black text-[var(--app-text)] mt-4 sm:mt-6 mb-2.5 sm:mb-4 pb-1.5 sm:pb-2 border-b border-[var(--app-border-strong)] tracking-wide">${hText}</h1>`);
        continue;
      }
      if (trimmed.startsWith('## ')) {
        flushList();
        const hText = formatBadges(trimmed.replace(/^##\s+/, '').replace(/\*\*/g, ''));
        htmlBlocks.push(`<h2 class="text-sm sm:text-base lg:text-lg font-extrabold text-[var(--app-text)] mt-4 sm:mt-6 mb-2 sm:mb-3 pb-1 border-b border-[var(--app-border)] flex items-center space-x-2"><span class="w-1.5 sm:w-2 h-3.5 sm:h-4 rounded-full bg-[#2B4D5F] dark:bg-[#7EB3CC] inline-block shrink-0"></span><span>${hText}</span></h2>`);
        continue;
      }
      if (trimmed.startsWith('### ')) {
        flushList();
        const hText = formatBadges(trimmed.replace(/^###\s+/, '').replace(/\*\*/g, ''));
        htmlBlocks.push(`<h3 class="text-xs sm:text-sm lg:text-base font-bold text-[#2B4D5F] dark:text-[#7EB3CC] mt-3.5 sm:mt-5 mb-1.5 sm:mb-2 flex items-center space-x-2"><span>${hText}</span></h3>`);
        continue;
      }
      if (trimmed.startsWith('#### ')) {
        flushList();
        const hText = formatBadges(trimmed.replace(/^####\s+/, '').replace(/\*\*/g, ''));
        htmlBlocks.push(`<h4 class="text-[11px] sm:text-xs lg:text-sm font-bold text-[var(--app-text)] mt-3 mb-1">${hText}</h4>`);
        continue;
      }

      // Blockquotes / Callout Boxes (> ...)
      if (trimmed.startsWith('>')) {
        flushList();
        let quoteContent = trimmed.replace(/^>\s*/, '');
        const hasEmoji = /^(📌|💡|⚠️|🔬|🎯|📝|🧠|🎉|⭐|🎨)/.test(quoteContent);
        const icon = hasEmoji ? quoteContent.slice(0, 2) : '📌';
        if (hasEmoji) {
          quoteContent = quoteContent.slice(2).trim();
        }
        const text = formatBadges(
          quoteContent
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic text-[var(--app-text-muted)]">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--app-surface)] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono text-xs border border-[var(--app-border)]">$1</code>')
        );
        htmlBlocks.push(`<div class="my-2.5 sm:my-3.5 p-2.5 sm:p-3.5 rounded-xl bg-[var(--app-accent-soft)] border border-[var(--app-border-strong)] text-[11px] sm:text-xs text-[var(--app-text)] shadow-xs flex items-start space-x-2">
          <span class="text-sm sm:text-base leading-none shrink-0">${icon}</span>
          <div class="flex-1 font-medium leading-relaxed min-w-0">${text}</div>
        </div>`);
        continue;
      }

      // Checkboxes / Task lists (- [ ] or - [x])
      if (/^\s*[-*]\s+\[([ xX])\]\s+/.test(trimmed)) {
        flushList();
        const isChecked = /^\s*[-*]\s+\[([xX])\]\s+/.test(trimmed);
        const label = trimmed.replace(/^\s*[-*]\s+\[([ xX])\]\s+/, '');
        const itemText = formatBadges(
          label
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic text-[var(--app-text-muted)]">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--app-surface-muted)] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono text-xs border border-[var(--app-border)]">$1</code>')
        );
        htmlBlocks.push(`<div class="flex items-start space-x-2 my-1 text-[11px] sm:text-xs text-[var(--app-text)]">
          <span class="w-4 h-4 mt-0.5 rounded flex items-center justify-center font-bold text-[10px] shrink-0 ${
            isChecked ? 'bg-[#2B4D5F] text-white' : 'border border-[var(--app-border-strong)] bg-[var(--app-surface)] text-transparent'
          }">${isChecked ? '✓' : ''}</span>
          <span class="min-w-0">${itemText}</span>
        </div>`);
        continue;
      }

      // Unordered lists (- or *)
      if (/^[-*]\s+/.test(trimmed)) {
        if (!listBuffer || listBuffer.type !== 'ul') {
          flushList();
          listBuffer = { type: 'ul', items: [] };
        }
        const itemText = formatBadges(
          trimmed
            .replace(/^[-*]\s+/, '')
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic text-[var(--app-text-muted)]">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--app-surface-muted)] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono text-xs border border-[var(--app-border)]">$1</code>')
        );
        listBuffer.items.push(itemText);
        continue;
      }

      // Ordered lists (1. 2.)
      if (/^\d+\.\s+/.test(trimmed)) {
        if (!listBuffer || listBuffer.type !== 'ol') {
          flushList();
          listBuffer = { type: 'ol', items: [] };
        }
        const itemText = formatBadges(
          trimmed
            .replace(/^\d+\.\s+/, '')
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic text-[var(--app-text-muted)]">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--app-surface-muted)] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono text-xs border border-[var(--app-border)]">$1</code>')
        );
        listBuffer.items.push(itemText);
        continue;
      }

      flushList();

      // Regular Paragraph
      const pText = formatBadges(
        trimmed
          .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-[var(--app-text)]">$1</strong>')
          .replace(/\*(.*?)\*/g, '<em class="italic text-[var(--app-text-muted)]">$1</em>')
          .replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 rounded bg-[var(--app-surface-muted)] text-[#2B4D5F] dark:text-[#7EB3CC] font-mono text-xs border border-[var(--app-border)]">$1</code>')
      );
      htmlBlocks.push(`<p class="my-1.5 sm:my-2 leading-relaxed text-[11px] sm:text-xs lg:text-sm text-[var(--app-text)]">${pText}</p>`);
    }

    flushList();
    flushTable();

    let fullHtml = htmlBlocks.join('\n');

    // STEP 6: Restore Placeholders Safely
    mathBlockTokens.forEach((token, idx) => {
      fullHtml = fullHtml.split(`__MATH_BLOCK_${idx}__`).join(token);
    });

    mathInlineTokens.forEach((token, idx) => {
      fullHtml = fullHtml.split(`__MATH_INLINE_${idx}__`).join(token);
    });

    codeBlockTokens.forEach((token, idx) => {
      fullHtml = fullHtml.split(`__CODE_BLOCK_${idx}__`).join(token);
    });

    imageTokens.forEach((token, idx) => {
      fullHtml = fullHtml.split(`__IMAGE_${idx}__`).join(token);
    });

    return fullHtml;
  }, [content, displayMode]);

  // Click delegation for images
  const handleContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!allowImageZoom) return;
    const target = e.target as HTMLElement;
    if (target.tagName === 'IMG' && target.hasAttribute('data-zoom-src')) {
      const src = target.getAttribute('data-zoom-src') || '';
      const alt = target.getAttribute('data-zoom-alt') || 'Gambar';
      if (src) {
        setSelectedImage({ src, alt });
      }
    }
  };

  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const mermaidNodes = Array.from(container.querySelectorAll<HTMLElement>('.mermaid'));
    if (mermaidNodes.length === 0) return;

    let cancelled = false;
    try {
      mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'strict' });
    } catch {
      // already initialized
    }

    mermaidNodes.forEach(async (node, idx) => {
      const source = node.getAttribute('data-mermaid-source') || node.textContent || '';
      if (!source.trim() || cancelled) return;
      try {
        const { svg } = await mermaid.render(`math-mermaid-${Date.now()}-${idx}`, source.trim());
        if (!cancelled) {
          node.innerHTML = svg;
          node.style.whiteSpace = 'normal';
        }
      } catch {
        // Leave fallback text if Mermaid parsing fails
      }
    });

    return () => {
      cancelled = true;
    };
  }, [renderedHtml]);

  return (
    <>
      <div
        ref={containerRef}
        onClick={handleContainerClick}
        className={`math-rendered-content text-[var(--app-text)] leading-relaxed select-text ${className}`}
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />

      {/* Image Lightbox Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex flex-col items-center justify-center p-2.5 sm:p-4 animate-fadeIn"
          onClick={() => setSelectedImage(null)}
        >
          <div
            className="relative w-full max-w-[95vw] sm:max-w-4xl max-h-[92dvh] bg-[var(--app-surface)] border border-[var(--app-border)] rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-3 bg-[var(--app-surface-muted)] border-b border-[var(--app-border)] flex items-center justify-between gap-2">
              <div className="flex items-center space-x-2 text-xs text-[var(--app-text)] font-bold min-w-0">
                <ImageIcon className="w-4 h-4 text-[#2B4D5F] dark:text-[#7EB3CC] shrink-0" />
                <span className="truncate">{selectedImage.alt}</span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                className="p-2 sm:p-1.5 rounded-lg bg-[var(--app-surface)] hover:bg-[var(--app-accent-soft)] text-[var(--app-text)] border border-[var(--app-border)] transition shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Image View */}
            <div className="p-3 sm:p-4 flex items-center justify-center overflow-auto max-h-[75dvh]">
              <img
                src={selectedImage.src}
                alt={selectedImage.alt}
                className="max-h-full max-w-full object-contain rounded-lg shadow-lg"
              />
            </div>

            {/* Modal Footer */}
            <div className="p-2.5 bg-[var(--app-surface-muted)] border-t border-[var(--app-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--app-text-muted)]">
              <span>Klik di luar gambar atau tombol silang untuk menutup</span>
              <a
                href={selectedImage.src}
                target="_blank"
                rel="noreferrer"
                className="flex items-center space-x-1 text-[#2B4D5F] dark:text-[#7EB3CC] hover:underline font-semibold"
              >
                <span>Buka di Tab Baru</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

