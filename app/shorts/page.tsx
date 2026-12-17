'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BadgeCheck, Flag, Heart, MessageCircle, Music2, Play, Send, Smile, Share2, Upload } from 'lucide-react';
import { STICKERS, CURRENT_USER, type Comment, type Post } from '@/lib/types';
import { useAppSettings } from '@/lib/app-settings';
import { useContent } from '@/lib/content-store';
import { UploadBar } from '@/components/upload-bar';
import { ReportButton } from '@/components/report-button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)} K`;
  return String(n);
}

function ShortViewer({ post }: { post: Post }) {
  const { subscribed, toggleSubscribe } = useAppSettings();
  const isSubscribed = subscribed.includes(post.channel);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState('');

  const addComment = (partial: Partial<Comment>) => {
    setComments((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: CURRENT_USER.name,
        avatar: CURRENT_USER.avatar,
        time: 'ahora',
        likes: 0,
        ...partial,
      },
    ]);
  };

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative h-full w-full max-w-[420px] overflow-hidden bg-black">
        <img
          src={post.media}
          alt={post.description}
          className="h-full w-full object-cover opacity-95"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/40" />

        <div className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 backdrop-blur-sm">
          <Play className="h-3.5 w-3.5 text-emerald-400 fill-emerald-400" />
          <span className="text-xs font-medium text-white">Reproduciendo</span>
        </div>

        {/* Info del creador */}
        <div className="absolute bottom-0 left-0 right-14 p-4 space-y-3">
          <div className="flex items-center gap-2.5">
            <Avatar className="h-10 w-10 border-2 border-emerald-400/60">
              <AvatarImage src={post.avatar} alt={post.author} />
              <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-1 text-sm font-semibold text-white">
                {post.author}
                {post.verified && <BadgeCheck className="h-4 w-4 text-emerald-400" />}
              </div>
              <div className="text-xs text-white/70">{post.channel}</div>
            </div>
            <Button
              size="sm"
              onClick={() => toggleSubscribe(post.channel)}
              className={
                isSubscribed
                  ? 'ml-auto h-8 bg-white/15 text-white hover:bg-white/25 border border-white/20 backdrop-blur-sm'
                  : 'ml-auto h-8 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold'
              }
            >
              {isSubscribed ? 'Suscrito' : 'Suscribirse'}
            </Button>
          </div>
          <p className="text-sm text-white/90 leading-snug">{post.description}</p>
          <div className="flex items-center gap-1.5 text-xs text-white/60">
            <Music2 className="h-3.5 w-3.5" />
            Sonido original · {post.author}
          </div>
        </div>

        {/* Acciones laterales */}
        <div className="absolute right-3 bottom-6 flex flex-col items-center gap-4">
          <button
            onClick={() => setLiked((v) => !v)}
            className="flex flex-col items-center gap-0.5 text-white transition-transform active:scale-90"
          >
            <Heart className={`h-7 w-7 drop-shadow ${liked ? 'fill-red-500 text-red-500' : ''}`} />
            <span className="text-[11px] font-medium">{formatCount(post.likes + (liked ? 1 : 0))}</span>
          </button>
          <button
            onClick={() => setShowComments((v) => !v)}
            className="flex flex-col items-center gap-0.5 text-white transition-transform active:scale-90"
          >
            <MessageCircle className="h-7 w-7 drop-shadow" />
            <span className="text-[11px] font-medium">{formatCount(comments.length)}</span>
          </button>
          <button className="flex flex-col items-center gap-0.5 text-white transition-transform active:scale-90">
            <Share2 className="h-7 w-7 drop-shadow" />
            <span className="text-[11px] font-medium">Compartir</span>
          </button>
          <ReportButton postId={post.id} />
        </div>

        {/* Panel de comentarios */}
        {showComments && (
          <div className="absolute bottom-0 left-0 right-0 h-[55%] rounded-t-2xl bg-card/95 backdrop-blur-md border-t border-border flex flex-col animate-slide-up">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <span className="text-sm font-medium">{comments.length} comentarios</span>
              <button
                onClick={() => setShowComments(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Cerrar
              </button>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-3 space-y-3">
              {comments.map((c) => (
                <div key={c.id} className="flex gap-2.5">
                  <Avatar className="h-7 w-7 shrink-0 border border-border">
                    <AvatarImage src={c.avatar} alt={c.author} />
                    <AvatarFallback>{c.author.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{c.author}</span>
                      <span className="text-[10px] text-muted-foreground">{c.time}</span>
                    </div>
                    {c.text && <p className="text-sm text-foreground/90">{c.text}</p>}
                    {c.sticker && <span className="text-2xl">{c.sticker}</span>}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5 p-3 border-t border-border">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && text.trim()) {
                    addComment({ text: text.trim() });
                    setText('');
                  }
                }}
                placeholder="Añade un comentario..."
                className="h-9 bg-secondary/60 border-border text-sm"
              />
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted-foreground">
                    <Smile className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent side="top" align="end" className="w-56 p-2">
                  <div className="grid grid-cols-5 gap-1">
                    {STICKERS.map((s) => (
                      <button
                        key={s.name}
                        onClick={() => {
                          addComment({ sticker: s.emoji });
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl hover:bg-secondary hover:scale-110 transition-transform"
                      >
                        {s.emoji}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <Button
                size="icon"
                className="h-9 w-9 shrink-0 bg-emerald-500 hover:bg-emerald-400 text-emerald-950"
                onClick={() => {
                  if (text.trim()) {
                    addComment({ text: text.trim() });
                    setText('');
                  }
                }}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShortsPage() {
  const { posts, getStatus } = useContent();
  const shorts = posts.filter((p) => p.type === 'short' && getStatus(p.id) !== 'bloqueado');
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeIndex = Math.min(index, Math.max(0, shorts.length - 1));

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY > 0 && safeIndex < shorts.length - 1) setIndex((i) => i + 1);
      if (e.deltaY < 0 && safeIndex > 0) setIndex((i) => i - 1);
    },
    [safeIndex, shorts.length]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const goNext = () => safeIndex < shorts.length - 1 && setIndex((i) => i + 1);
  const goPrev = () => safeIndex > 0 && setIndex((i) => i - 1);

  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[420px] px-4 pt-4">
        <UploadBar feed="shorts" />
      </div>
      {shorts.length === 0 ? (
        <div className="flex h-[calc(100vh-3.5rem)] w-full max-w-[420px] flex-col items-center justify-center text-center px-8">
          <p className="font-medium">No hay videos cortos</p>
          <p className="mt-1 text-sm text-muted-foreground">Sube un video vertical de 60 s o menos para publicarlo aquí.</p>
        </div>
      ) : (
      <div
        ref={containerRef}
        className="relative h-[calc(100vh-3.5rem)] w-full max-w-[420px] overflow-hidden touch-pan-y"
      >
        <div
          className="flex flex-col transition-transform duration-500 ease-out"
          style={{ transform: `translateY(-${safeIndex * 100}%)` }}
        >
          {shorts.map((post) => (
            <div key={post.id} className="h-[calc(100vh-3.5rem)] w-full shrink-0">
              <ShortViewer post={post} />
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Controles */}
      <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-2">
        <Button
          size="icon"
          variant="outline"
          onClick={goPrev}
          disabled={safeIndex === 0}
          className="h-10 w-10 rounded-full bg-card/90 border-border backdrop-blur"
          aria-label="Anterior"
        >
          ↑
        </Button>
        <Button
          size="icon"
          variant="outline"
          onClick={goNext}
          disabled={safeIndex === shorts.length - 1}
          className="h-10 w-10 rounded-full bg-card/90 border-border backdrop-blur"
          aria-label="Siguiente"
        >
          ↓
        </Button>
      </div>
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 flex gap-1.5">
        {shorts.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              i === safeIndex ? 'w-6 bg-emerald-400' : 'w-1.5 bg-white/30 hover:bg-white/50'
            }`}
            aria-label={`Ir al corto ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
