import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  process.env.VITE_SUPABASE_URL ||
  process.env.SUPABASE_URL ||
  'https://dgftsujwpfpaciivojsb.supabase.co';

const SUPABASE_ANON_KEY =
  process.env.VITE_SUPABASE_ANON_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  'sb_publishable_LWzq-63GoFKZX2gs-kfnSQ_9KDgr7tb';

const DEFAULT_TITLE = 'Kad Jemputan Perkahwinan';
const DEFAULT_DESCRIPTION =
  'Jemputan rasmi ke majlis perkahwinan. Klik untuk lihat aturcara, lokasi Waze/Maps & pengesahan kehadiran (RSVP).';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeSlug(raw) {
  return String(raw ?? '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 64);
}

function extractSlugFromRequest(req) {
  const querySlug = req.query?.slug ?? req.query?.c ?? '';
  const firstQuery = Array.isArray(querySlug) ? querySlug[0] : querySlug;
  let candidate = normalizeSlug(firstQuery);

  if (!candidate && req.url) {
    try {
      const parsed = new URL(req.url, 'https://walimatulurus-digital.vercel.app');
      const fromQuery = parsed.searchParams.get('slug') || parsed.searchParams.get('c') || '';
      candidate = normalizeSlug(fromQuery);
      if (!candidate) {
        const trimmedPath = parsed.pathname.replace(/^\/+|\/+$/g, '');
        if (trimmedPath && !trimmedPath.startsWith('api/')) {
          candidate = normalizeSlug(trimmedPath);
        }
      }
    } catch {
      // Ignore URL parse error
    }
  }

  return candidate;
}

function formatMalayDate(dateStr) {
  if (!dateStr) return '';
  const parsed = new Date(`${String(dateStr).trim()}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return String(dateStr).trim();
  return parsed.toLocaleDateString('ms-MY', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function isSocialCrawler(userAgent) {
  return /(WhatsApp|TelegramBot|facebookexternalhit|Facebot|Twitterbot|Slackbot|Discordbot|LinkedInBot|Applebot|Pinterest|Googlebot|bingbot|bot|crawler|spider)/i.test(
    String(userAgent ?? ''),
  );
}

async function fetchWeddingRecord(rawSlug) {
  if (!rawSlug) return null;

  const stripped = rawSlug.startsWith('kad-jemputan-')
    ? rawSlug.replace(/^kad-jemputan-/, '')
    : rawSlug;
  const prefixed = rawSlug.startsWith('kad-jemputan-')
    ? rawSlug
    : `kad-jemputan-${rawSlug}`;

  const candidates = Array.from(new Set([stripped, rawSlug, prefixed].filter(Boolean)));
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Primary table used by the app: public.invitations
  try {
    const { data, error } = await supabase
      .from('invitations')
      .select('slug, config')
      .in('slug', candidates);

    if (!error && Array.isArray(data) && data.length > 0) {
      const preferred =
        candidates
          .map((c) => data.find((row) => row.slug === c))
          .find(Boolean) || data[0];

      const rawConfig =
        typeof preferred.config === 'string'
          ? JSON.parse(preferred.config)
          : preferred.config || {};

      return {
        slug: preferred.slug,
        brideName:
          rawConfig.brideNickname ||
          rawConfig.bride_name ||
          rawConfig.brideFullName ||
          '',
        groomName:
          rawConfig.groomNickname ||
          rawConfig.groom_name ||
          rawConfig.groomFullName ||
          '',
        ceremonyDate:
          rawConfig.ceremonyDate || rawConfig.event_date || rawConfig.date || '',
        venueName:
          rawConfig.venueName || rawConfig.venue || rawConfig.location || '',
      };
    }
  } catch {
    // Fall through to optional weddings table
  }

  // 2. Fallback check if a separate public.weddings table exists
  try {
    const { data, error } = await supabase
      .from('weddings')
      .select('*')
      .in('slug', candidates);

    if (!error && Array.isArray(data) && data.length > 0) {
      const preferred =
        candidates
          .map((c) => data.find((row) => row.slug === c))
          .find(Boolean) || data[0];

      const nested =
        preferred.config && typeof preferred.config === 'object'
          ? preferred.config
          : preferred;

      return {
        slug: preferred.slug || stripped,
        brideName:
          nested.brideNickname ||
          nested.bride_name ||
          preferred.bride_name ||
          preferred.bride ||
          '',
        groomName:
          nested.groomNickname ||
          nested.groom_name ||
          preferred.groom_name ||
          preferred.groom ||
          '',
        ceremonyDate:
          nested.ceremonyDate ||
          nested.event_date ||
          preferred.event_date ||
          preferred.date ||
          '',
        venueName:
          nested.venueName ||
          nested.venue ||
          preferred.venue ||
          preferred.location ||
          '',
      };
    }
  } catch {
    // Ignore missing weddings table
  }

  return null;
}

function replaceMetaTag(html, attrName, attrValue, content) {
  const safe = escapeHtml(content);
  const regex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i',
  );
  const replacement = `<meta ${attrName}="${attrValue}" content="${safe}" />`;
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `  ${replacement}\n  </head>`);
}

function readBuiltHtmlTemplate() {
  const distPath = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(distPath)) {
    return { html: fs.readFileSync(distPath, 'utf8'), isBuilt: true };
  }
  const rootPath = path.join(process.cwd(), 'index.html');
  if (fs.existsSync(rootPath)) {
    return { html: fs.readFileSync(rootPath, 'utf8'), isBuilt: false };
  }
  return { html: null, isBuilt: false };
}

function buildFallbackPreviewHtml({ title, description, canonicalUrl, redirectPath }) {
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeUrl = escapeHtml(canonicalUrl);
  const safeRedirect = JSON.stringify(redirectPath);

  return `<!doctype html>
<html lang="ms">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:url" content="${safeUrl}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <script>
      if (!/(WhatsApp|TelegramBot|facebookexternalhit|Facebot|Twitterbot|Slackbot|Discordbot|LinkedInBot|bot|crawler|spider)/i.test(navigator.userAgent)) {
        window.location.replace(${safeRedirect});
      }
    </script>
  </head>
  <body style="font-family: system-ui, sans-serif; background: #FAF8F5; color: #241F1C; padding: 2rem; text-align: center;">
    <h1>${safeTitle}</h1>
    <p>${safeDesc}</p>
    <p><a href="${escapeHtml(redirectPath)}">Buka Kad Jemputan</a></p>
  </body>
</html>`;
}

export default async function handler(req, res) {
  const rawSlug = extractSlugFromRequest(req);
  const cleanStrippedSlug = rawSlug.startsWith('kad-jemputan-')
    ? rawSlug.replace(/^kad-jemputan-/, '')
    : rawSlug;
  const cleanPath = cleanStrippedSlug
    ? `/kad-jemputan-${cleanStrippedSlug}`
    : '/';

  const host = req.headers['x-forwarded-host'] || req.headers.host || 'walimatulurus-digital.vercel.app';
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const canonicalUrl = `${proto}://${host}${cleanPath}`;

  const record = await fetchWeddingRecord(rawSlug);

  const hasCouple = Boolean(record?.brideName && record?.groomName);
  const title = hasCouple
    ? `Kad Jemputan Perkahwinan ${record.brideName} & ${record.groomName}`
    : DEFAULT_TITLE;

  const formattedDate = formatMalayDate(record?.ceremonyDate);
  const venue = String(record?.venueName ?? '').trim();

  let description = DEFAULT_DESCRIPTION;
  if (formattedDate && venue) {
    description = `Jemputan ke majlis perkahwinan pada ${formattedDate} di ${venue}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  } else if (venue) {
    description = `Jemputan ke majlis perkahwinan di ${venue}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  } else if (formattedDate) {
    description = `Jemputan ke majlis perkahwinan pada ${formattedDate}. Klik untuk lihat butiran majlis, lokasi & RSVP.`;
  }

  const userAgent = req.headers['user-agent'] || '';
  const { html: templateHtml, isBuilt } = readBuiltHtmlTemplate();

  // If a real browser hit /api/preview directly and dist/index.html isn't available, redirect cleanly
  if (!isBuilt && !isSocialCrawler(userAgent) && cleanPath !== '/') {
    res.writeHead(302, { Location: cleanPath });
    res.end();
    return;
  }

  let outputHtml;
  if (templateHtml && isBuilt) {
    outputHtml = templateHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(title)}</title>`,
    );
    outputHtml = replaceMetaTag(outputHtml, 'name', 'description', description);
    outputHtml = replaceMetaTag(outputHtml, 'property', 'og:title', title);
    outputHtml = replaceMetaTag(outputHtml, 'property', 'og:description', description);
    outputHtml = replaceMetaTag(outputHtml, 'property', 'og:url', canonicalUrl);
    outputHtml = replaceMetaTag(outputHtml, 'name', 'twitter:title', title);
    outputHtml = replaceMetaTag(outputHtml, 'name', 'twitter:description', description);
  } else {
    outputHtml = buildFallbackPreviewHtml({
      title,
      description,
      canonicalUrl,
      redirectPath: cleanPath,
    });
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.end(outputHtml);
}
