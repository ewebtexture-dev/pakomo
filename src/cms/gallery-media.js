export function videoSource(type, value) {
  try {
    if (typeof value !== 'string' || !value || /[\s\\]/.test(value)) return null;
    if (type === 'video' && /^\/media\/[a-z0-9][a-z0-9-]{0,150}\.(mp4|webm)$/.test(value)) return {url:value};
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const host = url.hostname.toLowerCase();
    if (type === 'youtube') {
      if (!['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com'].includes(host)) return null;
      const id = host === 'youtu.be' ? url.pathname.slice(1) : url.pathname === '/watch' ? url.searchParams.get('v') : url.pathname.match(/^\/(?:shorts|embed|live)\/([^/]+)\/?$/)?.[1];
      return /^[\w-]{11}$/.test(id || '') ? {url:'https://www.youtube.com/watch?v='+id,embed:'https://www.youtube-nocookie.com/embed/'+id,thumbnail:'https://i.ytimg.com/vi/'+id+'/hqdefault.jpg'} : null;
    }
    if (type === 'instagram' && ['instagram.com','www.instagram.com'].includes(host)) {
      const match = url.pathname.match(/^\/(p|reel|reels|tv)\/([\w-]+)\/?$/);
      if (match) { const canonical = 'https://www.instagram.com/'+(match[1]==='reels'?'reel':match[1])+'/'+match[2]+'/'; return {url:canonical,embed:canonical+'embed/'}; }
    }
    if (type === 'video' && /\.(mp4|webm)$/i.test(url.pathname)) return {url:url.href};
  } catch { /* Invalid URLs are rejected by both the editor and server. */ }
  return null;
}
export function mediaThumbnail(item) {
  return item.image || videoSource(item.type,item.videoUrl)?.thumbnail || '';
}
