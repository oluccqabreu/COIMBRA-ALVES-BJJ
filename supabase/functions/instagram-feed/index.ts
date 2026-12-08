// Secrets are configured on the Supabase project, where this function runs.
const CACHE_MS = 5 * 60 * 1000;
const STALE_MS = 60 * 60 * 1000;
let cached;
let pending;

function publicPost(permalink) {
  if (typeof permalink !== 'string') return '';
  try {
    const url = new URL(permalink);
    const path = url.pathname.match(/^\/(p|reel|reels)\/([A-Za-z0-9_-]+)\/?$/);
    if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.host) || !path) return '';
    return 'https://www.instagram.com/' + (path[1] === 'p' ? 'p' : 'reel') + '/' + path[2] + '/';
  } catch {
    return '';
  }
}

function publicMedia(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' && /(^|\.)(cdninstagram\.com|fbcdn\.net)$/.test(url.hostname) &&
        !url.username && !url.password && !url.port) return url.href;
  } catch {
    return '';
  }
  return '';
}

async function getPosts() {
  const token = Deno.env.get('INSTAGRAM_ACCESS_TOKEN')?.trim();
  const account = Deno.env.get('INSTAGRAM_USER_ID')?.trim();
  const version = Deno.env.get('INSTAGRAM_GRAPH_VERSION')?.trim() || 'v27.0';
  if (!token || !account || !/^\d+$/.test(account) || !/^v\d+\.\d+$/.test(version)) throw Error('Instagram configuration missing');
  const url = new URL('https://graph.instagram.com/' + version + '/' + account + '/media');
  url.searchParams.set('fields', 'permalink,caption,media_type,media_url,thumbnail_url');
  url.searchParams.set('limit', '12');
  url.searchParams.set('access_token', token);
  const upstream = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: 'error' });
  if (!upstream.ok) throw Error('Instagram request failed');
  const { data } = await upstream.json();
  if (!Array.isArray(data)) throw Error('Invalid Instagram response');
  const posts = data.flatMap(item => {
    const url = publicPost(item?.permalink);
    const isVideo = item?.media_type === 'VIDEO';
    const image = publicMedia(isVideo ? item.thumbnail_url : item?.media_url);
    const video = isVideo ? publicMedia(item.media_url) : '';
    if (!url || (!image && !video)) return [];
    const title = typeof item.caption === 'string' ? item.caption.trim().slice(0, 150) : '';
    return [{ url, image, video, title }];
  }).slice(0, 6);
  cached = { posts, at: Date.now() };
  return posts;
}

function reply(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET',
      'Cache-Control': status === 200 ? 'public, max-age=120, s-maxage=300' : 'no-store',
    },
  });
}

Deno.serve(async request => {
  if (request.method !== 'GET') return reply({ error: 'Method not allowed' }, 405);
  if (cached && Date.now() - cached.at < CACHE_MS) return reply({ posts: cached.posts });
  try {
    pending ??= getPosts().finally(() => { pending = undefined; });
    return reply({ posts: await pending });
  } catch {
    if (cached && Date.now() - cached.at < STALE_MS) return reply({ posts: cached.posts });
    return reply({ error: 'Instagram feed unavailable' }, 503);
  }
});

