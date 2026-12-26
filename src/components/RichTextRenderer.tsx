import React from 'react';
import { sanitizeSafeHref, sanitizeEmbedVideoUrl, sanitizeSafeMediaUrl } from '../utils/sanitizeHtml';
import { resolveSafeImage } from '../utils/resolveImage';

const ALLOWED_TAGS = new Set([
  'h1', 'h2', 'h3', 'h4', 'p', 'br', 'hr',
  'strong', 'b', 'em', 'i', 'u', 's', 'code', 'pre',
  'blockquote', 'ul', 'ol', 'li', 'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td', 'iframe', 'div', 'span',
]);

function renderNode(node: ChildNode, key: string): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  // Drop disallowed/dangerous elements completely
  if (tag === 'script' || tag === 'style' || tag === 'object' || tag === 'embed') {
    return null;
  }

  const children = Array.from(el.childNodes).map((child, i) => renderNode(child, `${key}-${i}`));

  if (!ALLOWED_TAGS.has(tag)) {
    return <React.Fragment key={key}>{children}</React.Fragment>;
  }

  switch (tag) {
    case 'br':
      return <br key={key} />;
    case 'hr':
      return <hr key={key} className="my-8 border-charcoal/15" />;
    case 'a': {
      const href = sanitizeSafeHref(el.getAttribute('href') || '');
      const isExt = href.startsWith('http');
      return (
        <a
          key={key}
          href={href}
          target={isExt ? '_blank' : undefined}
          rel={isExt ? 'noopener noreferrer' : undefined}
          className="font-semibold text-gold-dark underline decoration-gold/50 underline-offset-4 transition hover:text-charcoal"
        >
          {children}
        </a>
      );
    }
    case 'img': {
      const src = sanitizeSafeMediaUrl(el.getAttribute('src') || '');
      if (!src) return null;
      return (
        <img
          key={key}
          src={resolveSafeImage(src)}
          alt={el.getAttribute('alt') || ''}
          loading="lazy"
          className="my-6 w-full rounded-xl border border-charcoal/10 object-cover shadow-sm"
        />
      );
    }
    case 'iframe': {
      const src = sanitizeEmbedVideoUrl(el.getAttribute('src') || '');
      if (!src) return null;
      return (
        <div key={key} className="my-6 aspect-video w-full overflow-hidden rounded-xl border border-charcoal/15 bg-black">
          <iframe
            src={src}
            title={el.getAttribute('title') || 'ویدیوی آموزشی'}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        </div>
      );
    }
    case 'h1':
    case 'h2':
      return (
        <h2 key={key} className="mt-10 mb-4 text-2xl font-black leading-snug text-charcoal sm:text-3xl">
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3 key={key} className="mt-8 mb-3 text-xl font-extrabold text-charcoal">
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4 key={key} className="mt-6 mb-2 text-lg font-bold text-charcoal">
          {children}
        </h4>
      );
    case 'p':
      return (
        <p key={key} className="mb-5 text-[15px] leading-9 text-charcoal/85">
          {children}
        </p>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-6 rounded-l-xl border-r-4 border-gold bg-ivory-soft px-6 py-4 text-base font-medium leading-8 text-charcoal/90"
        >
          {children}
        </blockquote>
      );
    case 'ul':
      return (
        <ul key={key} className="my-5 list-disc space-y-2 pr-6 text-[15px] leading-8 text-charcoal/85">
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol key={key} className="my-5 list-decimal space-y-2 pr-6 text-[15px] leading-8 text-charcoal/85">
          {children}
        </ol>
      );
    case 'pre':
      return (
        <pre
          key={key}
          dir="ltr"
          className="my-6 overflow-x-auto rounded-xl border border-charcoal/15 bg-[#1A1C20] p-4 text-left font-mono text-xs leading-6 text-ivory"
        >
          {children}
        </pre>
      );
    case 'code':
      return (
        <code key={key} className="rounded bg-charcoal/10 px-1.5 py-0.5 font-mono text-[13px] text-charcoal">
          {children}
        </code>
      );
    case 'figure':
      return (
        <figure key={key} className="my-7">
          {children}
        </figure>
      );
    case 'figcaption':
      return (
        <figcaption key={key} className="mt-2 text-center text-xs text-taupe">
          {children}
        </figcaption>
      );
    case 'table':
      return (
        <div key={key} className="my-6 overflow-x-auto rounded-xl border border-charcoal/15">
          <table className="w-full border-collapse text-right text-sm">{children}</table>
        </div>
      );
    case 'thead':
      return <thead key={key} className="bg-ivory-soft font-bold text-charcoal">{children}</thead>;
    case 'tbody':
      return <tbody key={key} className="divide-y divide-charcoal/10 bg-white">{children}</tbody>;
    case 'tr':
      return <tr key={key}>{children}</tr>;
    case 'th':
      return <th key={key} className="border-b border-charcoal/15 px-4 py-3 text-xs font-bold">{children}</th>;
    case 'td':
      return <td key={key} className="px-4 py-3 text-xs leading-6 text-charcoal/85">{children}</td>;
    default:
      return React.createElement(tag, { key }, children);
  }
}

export const RichTextRenderer: React.FC<{ html: string; className?: string }> = ({
  html,
  className = '',
}) => {
  if (!html || typeof DOMParser === 'undefined') return null;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const nodes = Array.from(doc.body.childNodes).map((n, i) => renderNode(n, `rt-${i}`));
  return <div className={`cms-rich-text ${className}`}>{nodes}</div>;
};
