'use client';

import { useRef, useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useAppSettings } from '@/lib/app-settings';
import { useContent } from '@/lib/content-store';
import { useModQueue } from '@/lib/mod-queue';
import { ReportButton } from '@/components/report-button';
import {
  type Post,
  type Comment,
  STICKERS,
  CURRENT_USER,
} from '@/lib/types';
import {
  BadgeCheck,
  Bell,
  BellOff,
  Download,
  Eye,
  FileText,
  Heart,
  Image as ImageIcon,
  MessageCircle,
  Play,
  Send,
  ShieldAlert,
  Smile,
  ThumbsUp,
} from 'lucide-react';

function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)} M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)} K`;
  return String(n);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function exportCommentsAsTxt(post: Post, comments: Comment[]) {
  const lines = [
    `CreatorJiyū — Exportación de comentarios`,
    `Publicación: ${post.description.slice(0, 80)}`,
    `Canal: ${post.channel} — Creador: ${post.author}`,
    `Fecha de exportación: ${new Date().toLocaleString('es')}`,
    `Total de comentarios: ${comments.length}`,
    '',
    '————————————————————————————',
    '',
    ...comments.map(
      (c, i) =>
        `[${i + 1}] ${c.author} (${c.time})\n` +
        (c.text ? `${c.text}\n` : '') +
        (c.sticker ? `[sticker: ${c.sticker}]\n` : '') +
        (c.image ? `[imagen adjunta]\n` : '') +
        `Me gusta: ${c.likes}\n`
    ),
  ];
  downloadBlob(
    new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }),
    `comentarios-${post.id}.txt`
  );
}

async function exportCommentsAsPng(post: Post, comments: Comment[]) {
  const W = 720;
  const PAD = 32;
  const LINE = 22;
  const CARD = 96;
  const H = 190 + comments.length * CARD;

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0c0f12');
  bg.addColorStop(1, '#10141a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Encabezado
  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('CreatorJiyū', PAD, 52);
  ctx.fillStyle = '#8b949e';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Comentarios de ${post.author} · ${post.channel}`, PAD, 80);
  ctx.fillText(
    `${comments.length} comentarios · Exportado ${new Date().toLocaleDateString('es')}`,
    PAD,
    102
  );
  ctx.strokeStyle = '#232a33';
  ctx.beginPath();
  ctx.moveTo(PAD, 126);
  ctx.lineTo(W - PAD, 126);
  ctx.stroke();

  comments.forEach((c, i) => {
    const y = 160 + i * CARD;
    // Iniciales como avatar
    ctx.fillStyle = '#1c9d64';
    ctx.beginPath();
    ctx.arc(PAD + 20, y + 20, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#04150d';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.author.charAt(0).toUpperCase(), PAD + 20, y + 26);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#e6edf3';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(c.author, PAD + 56, y + 14);
    ctx.fillStyle = '#7d8590';
    ctx.font = '12px sans-serif';
    ctx.fillText(c.time, PAD + 56, y + 32);

    if (c.text) {
      ctx.fillStyle = '#c9d1d9';
      ctx.font = '14px sans-serif';
      const words = c.text.split(' ');
      let line = '';
      let ly = y + 56;
      for (const w of words) {
        const test = line + w + ' ';
        if (ctx.measureText(test).width > W - PAD * 2 - 56 && line) {
          ctx.fillText(line, PAD + 56, ly);
          line = w + ' ';
          ly += LINE;
        } else {
          line = test;
        }
      }
      ctx.fillText(line.trim(), PAD + 56, ly);
    }
    if (c.sticker) {
      ctx.font = '30px sans-serif';
      ctx.fillText(c.sticker, PAD + 56, y + 70);
    }
    if (c.image) {
      ctx.fillStyle = '#2a313a';
      ctx.beginPath();
      ctx.roundRect(PAD + 56, y + 46, 120, 34, 8);
      ctx.fill();
      ctx.fillStyle = '#8b949e';
      ctx.font = '12px sans-serif';
      ctx.fillText('🖼 imagen adjunta', PAD + 66, y + 68);
    }
    ctx.fillStyle = '#7d8590';
    ctx.font = '12px sans-serif';
    ctx.fillText(`♥ ${c.likes}`, PAD + 56, y + CARD - 12);
  });

  // Marca de agua
  ctx.fillStyle = '#30363d';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Generado en CreatorJiyū', W - PAD, H - 16);
  ctx.textAlign = 'left';

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `comentarios-${post.id}.png`);
  }, 'image/png');
}

interface PostCardProps {
  post: Post;
}

export function PostCard({ post }: PostCardProps) {
  const { subscribed, toggleSubscribe } = useAppSettings();
  const { getStatus, getReports } = useContent();
  const { markProtected } = useModQueue();
  const status = getStatus(post.id);
  const reportCount = getReports(post.id);
  const isSubscribed = subscribed.includes(post.channel);
  const [comments, setComments] = useState<Comment[]>(post.comments);
  const [showComments, setShowComments] = useState(false);
  const [text, setText] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const addComment = (partial: Partial<Comment>) => {
    const c: Comment = {
      id: `c-${Date.now()}`,
      author: CURRENT_USER.name,
      avatar: CURRENT_USER.avatar,
      time: 'ahora',
      likes: 0,
      ...partial,
    };
    setComments((prev) => [...prev, c]);
  };

  const handleSend = () => {
    if (!text.trim() && !imagePreview) return;
    addComment({ text: text.trim() || undefined, image: imagePreview ?? undefined });
    setText('');
    setImagePreview(null);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result as string);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadMedia = async () => {
    markProtected(post.id);
    try {
      const res = await fetch(post.media, { mode: 'cors' });
      const blob = await res.blob();
      const ext = post.type === 'image' ? 'jpg' : 'mp4';
      downloadBlob(blob, `${post.channel.replace(/\s+/g, '-').toLowerCase()}-${post.id}.${ext}`);
    } catch {
      window.open(post.media, '_blank');
    }
  };

  return (
    <article className="rounded-2xl border border-border bg-card overflow-hidden animate-fade-in">
      {/* Cabecera del creador */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Avatar className="h-10 w-10 border border-border">
          <AvatarImage src={post.avatar} alt={post.author} />
          <AvatarFallback>{post.author.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-sm truncate">{post.author}</span>
            {post.verified && (
              <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            )}
            <Badge
              variant="outline"
              className="ml-1 text-[10px] px-1.5 py-0 h-4.5 border-border text-muted-foreground shrink-0"
            >
              {post.type === 'video' ? 'Video' : post.type === 'short' ? 'Video Corto' : 'Imagen'}
            </Badge>
            {status === 'revision' && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-400/40 bg-amber-400/10 text-amber-400 shrink-0">
                <ShieldAlert className="h-3 w-3 mr-1" />
                En revisión
              </Badge>
            )}
          </div>
          <div className="text-xs text-muted-foreground truncate">
            {post.channel} · {post.time}
          </div>
        </div>
        <Button
          size="sm"
          onClick={() => toggleSubscribe(post.channel)}
          className={
            isSubscribed
              ? 'h-8 bg-secondary text-muted-foreground hover:bg-secondary/80 border border-border'
              : 'h-8 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold'
          }
        >
          {isSubscribed ? (
            <>
              <BellOff className="h-3.5 w-3.5 mr-1" /> Suscrito
            </>
          ) : (
            <>
              <Bell className="h-3.5 w-3.5 mr-1" /> Suscribirse
            </>
          )}
        </Button>
      </div>

      {/* Descripción */}
      <p className="px-4 pb-3 text-sm text-foreground/90 leading-relaxed">
        {post.description}
      </p>

      {/* Medio */}
      <div
        className={`relative w-full overflow-hidden bg-black ${
          post.type === 'short' ? 'max-w-[320px] mx-auto' : ''
        }`}
      >
        {post.type === 'video' ? (
          <div className="relative aspect-video group">
            <img
              src={post.poster ?? post.media}
              alt={post.description}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/90 shadow-lg glow-primary transition-transform group-hover:scale-110">
                <Play className="h-6 w-6 ml-0.5 text-emerald-950 fill-emerald-950" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[11px] text-white">
              <Eye className="h-3 w-3" /> {formatCount(post.views)} vistas
            </div>
          </div>
        ) : post.type === 'short' ? (
          <div className="relative aspect-[9/16] group">
            <img
              src={post.poster ?? post.media}
              alt={post.description}
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 transition-colors group-hover:bg-black/35">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/90 transition-transform group-hover:scale-110">
                <Play className="h-5 w-5 ml-0.5 text-emerald-950 fill-emerald-950" />
              </div>
            </div>
            <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[11px] text-white">
              <Eye className="h-3 w-3" /> {formatCount(post.views)}
            </div>
          </div>
        ) : (
          <div className="relative group">
            <img
              src={post.media}
              alt={post.description}
              className="w-full max-h-[420px] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              loading="lazy"
            />
            <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-md bg-black/70 px-2 py-1 text-[11px] text-white">
              <Eye className="h-3 w-3" /> {formatCount(post.views)}
            </div>
          </div>
        )}
      </div>

      {/* Barra de acciones */}
      <div className="flex items-center gap-1 px-2 py-2 border-t border-border">
        <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10">
          <Heart className="h-4 w-4" />
          <span className="text-xs">{formatCount(post.likes)}</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-emerald-400 hover:bg-emerald-500/10"
          onClick={() => setShowComments((v) => !v)}
        >
          <MessageCircle className="h-4 w-4" />
          <span className="text-xs">{formatCount(comments.length)}</span>
        </Button>
        <div className="flex-1" />

        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <Download className="h-4 w-4" />
              <span className="text-xs hidden sm:inline">Descargar</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-56 p-2">
            <button
              onClick={handleDownloadMedia}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm hover:bg-secondary transition-colors"
            >
              <Download className="h-4 w-4 text-emerald-400" />
              {post.type === 'image' ? 'Descargar imagen' : 'Descargar archivo'}
            </button>
            <button
              onClick={() => exportCommentsAsTxt(post, comments)}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm hover:bg-secondary transition-colors"
            >
              <FileText className="h-4 w-4 text-sky-400" />
              Comentarios como .txt
            </button>
            <button
              onClick={() => exportCommentsAsPng(post, comments)}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm hover:bg-secondary transition-colors"
            >
              <ImageIcon className="h-4 w-4 text-amber-400" />
              Comentarios como .png
            </button>
          </PopoverContent>
        </Popover>
        <ReportButton postId={post.id} />
      </div>

      {/* Comentarios */}
      {showComments && (
        <div className="border-t border-border px-4 py-3 space-y-3 animate-fade-in">
          {comments.length === 0 && (
            <p className="text-sm text-muted-foreground py-2">
              Aún no hay comentarios. ¡Sé el primero!
            </p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <Avatar className="h-8 w-8 shrink-0 border border-border">
                <AvatarImage src={c.avatar} alt={c.author} />
                <AvatarFallback>{c.author.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="rounded-xl bg-secondary/60 border border-border/60 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium">{c.author}</span>
                    <span className="text-[10px] text-muted-foreground">{c.time}</span>
                  </div>
                  {c.text && (
                    <p className="mt-0.5 text-sm text-foreground/90 break-words">{c.text}</p>
                  )}
                  {c.sticker && <span className="text-3xl leading-none mt-1 block">{c.sticker}</span>}
                  {c.image && (
                    <img
                      src={c.image}
                      alt="Imagen adjunta"
                      className="mt-1.5 max-h-40 rounded-lg border border-border object-cover"
                    />
                  )}
                </div>
                <button className="mt-1 ml-1 flex items-center gap-1 text-[11px] text-muted-foreground hover:text-red-400 transition-colors">
                  <ThumbsUp className="h-3 w-3" /> {c.likes}
                </button>
              </div>
            </div>
          ))}

          {/* Formulario de comentario */}
          <div className="flex gap-2.5 pt-1">
            <Avatar className="h-8 w-8 shrink-0 border border-border">
              <AvatarImage src={CURRENT_USER.avatar} alt="Tú" />
              <AvatarFallback>T</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 space-y-2">
              {imagePreview && (
                <div className="relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Vista previa"
                    className="h-20 rounded-lg border border-border"
                  />
                  <button
                    onClick={() => setImagePreview(null)}
                    className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-white text-xs"
                    aria-label="Quitar imagen"
                  >
                    ×
                  </button>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Escribe un comentario..."
                  className="h-9 bg-secondary/60 border-border text-sm"
                />
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={() => fileRef.current?.click()}
                  aria-label="Adjuntar imagen"
                >
                  <ImageIcon className="h-4 w-4" />
                </Button>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 shrink-0 text-muted-foreground hover:text-foreground"
                      aria-label="Stickers"
                    >
                      <Smile className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="w-56 p-2">
                    <div className="grid grid-cols-5 gap-1">
                      {STICKERS.map((s) => (
                        <button
                          key={s.name}
                          onClick={() => addComment({ sticker: s.emoji })}
                          className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl hover:bg-secondary transition-transform hover:scale-110"
                          title={s.name}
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
                  onClick={handleSend}
                  aria-label="Enviar comentario"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
