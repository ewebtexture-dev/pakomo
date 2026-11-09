'use client';
import SafeImage from '@/components/shared/SafeImage';
import {mediaThumbnail,videoSource} from '@/cms/gallery-media';
export function MediaThumbnail({item}) {
  const video=item.type && item.type!=='image',src=mediaThumbnail(item);
  return <div className="relative w-full h-full bg-slate-900">{src?<SafeImage src={src} alt={item.alt||item.title} loading="lazy" className="w-full h-full object-cover transition-transform group-hover:scale-105"/>:<div className="w-full h-full flex items-center justify-center text-white/70">{item.type==='instagram'?'Instagram':'Video'}</div>}{video&&<span className="absolute inset-0 flex items-center justify-center text-white" aria-hidden="true"><span className="rounded-full bg-black/70 px-5 py-3 text-2xl">▶</span></span>}</div>;
}
export default function GalleryMedia({item}) {
  const source=videoSource(item.type,item.videoUrl);
  if (!source) return <img src={item.image} alt={item.alt||item.title} className="max-w-full max-h-[60dvh] min-h-0 object-contain"/>;
  if (item.type==='video') return <video key={source.url} src={source.url} poster={item.image||undefined} controls playsInline preload="metadata" aria-label={item.title||'Gallery video'} className="w-full max-w-5xl max-h-[60dvh] min-h-0"/>;
  return <div className="w-full max-w-4xl min-h-0 flex flex-col items-center gap-2"><iframe key={source.embed} src={source.embed} title={item.title||'Gallery video'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" className={item.type==='instagram'?'w-full max-w-md h-[55dvh] bg-white rounded-lg':'w-full aspect-video max-h-[60dvh] rounded-lg'}/><a href={source.url} target="_blank" rel="noopener noreferrer" className="text-sm underline">Open on {item.type==='youtube'?'YouTube':'Instagram'}</a></div>;
}
