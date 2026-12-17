'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useContent } from '@/lib/content-store';
import { useModQueue } from '@/lib/mod-queue';
import { CURRENT_USER, type MediaType, type Post } from '@/lib/types';
import { AlertCircle, Upload, X } from 'lucide-react';

interface UploadBarProps {
  feed: 'home' | 'shorts';
}

async function classifyVideo(file: File): Promise<{ short: boolean; duration: number }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      const duration = video.duration;
      const vertical = video.videoHeight > video.videoWidth;
      const square = video.videoHeight === video.videoWidth;
      URL.revokeObjectURL(url);
      resolve({ short: duration <= 60 && (vertical || square), duration });
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve({ short: false, duration: 0 });
    };
    video.src = url;
  });
}

export function UploadBar({ feed }: UploadBarProps) {
  const { addPost } = useContent();
  const { addCase } = useModQueue();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<{ url: string; isVideo: boolean } | null>(null);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);

  const pick = () => fileRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    const isImage = file.type.startsWith('image/');
    if (!isVideo && !isImage) {
      toast({ title: 'Archivo no compatible', description: 'Sube una imagen o un video.' });
      return;
    }
    setPreview({ url: URL.createObjectURL(file), isVideo });
    e.target.value = '';
  };

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview.url);
    setPreview(null);
    setDescription('');
  };

  const publish = async () => {
    if (!preview || busy) return;
    setBusy(true);
    let type: MediaType = preview.isVideo ? 'video' : 'image';
    let note = '';

    if (preview.isVideo) {
      const res = await fetch(preview.url).then((r) => r.blob());
      const file = new File([res], 'video.mp4', { type: 'video/mp4' });
      const { short, duration } = await classifyVideo(file);
      if (short) {
        type = 'short';
        note = `Video vertical/cuadrado de ${Math.round(duration)} s: clasificado como Video Corto.`;
      } else {
        note =
          duration > 60
            ? `Duración ${Math.round(duration)} s (> 60 s): clasificado como Video.`
            : 'Proporción horizontal: clasificado como Video.';
      }
    }

    const id = `up-${Date.now()}`;
    const post: Post = {
      id,
      type,
      author: CURRENT_USER.name,
      avatar: CURRENT_USER.avatar,
      verified: false,
      channel: 'Tu canal',
      time: 'ahora',
      description: description.trim() || 'Contenido nuevo subido por mí.',
      media: preview.url,
      likes: 0,
      views: 0,
      comments: [],
    };
    addPost(post);
    addCase({
      id,
      title: description.trim().slice(0, 60) || 'Contenido subido por @tu_canal',
      author: CURRENT_USER.name,
      avatar: CURRENT_USER.avatar,
      reason: 'Revisión automática de nueva publicación',
      detail: 'Publicación recién subida. Entra en la ventana estándar de revisión de 24 horas.',
      contentType: type === 'short' ? 'short' : type === 'image' ? 'image' : 'video',
    });

    clear();
    setBusy(false);
    toast({
      title: 'Contenido en revisión',
      description:
        note ||
        'Tu publicación aparece al inicio del feed con etiqueta «En revisión» y su caso en la cola de 24 h.',
    });
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          className="h-9 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold"
          onClick={pick}
        >
          <Upload className="h-4 w-4 mr-1.5" /> Subir contenido
        </Button>
        <p className="text-xs text-muted-foreground">
          Imagen o video del dispositivo. Los videos verticales o cuadrados de 60 s o menos se publican como Video Corto.
        </p>
      </div>
      <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleFile} />

      {preview && (
        <div className="space-y-3 animate-fade-in">
          <div className="relative inline-block max-w-full">
            {preview.isVideo ? (
              <video src={preview.url} controls className="max-h-64 rounded-xl border border-border" />
            ) : (
              <img src={preview.url} alt="Vista previa" className="max-h-64 rounded-xl border border-border" />
            )}
            <button
              onClick={clear}
              className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-white"
              aria-label="Quitar archivo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Añade una descripción (opcional)..."
            className="min-h-[64px] bg-secondary/60 border-border text-sm"
          />
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              disabled={busy}
              className="h-9 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold"
              onClick={publish}
            >
              {busy ? 'Clasificando...' : 'Publicar y enviar a revisión'}
            </Button>
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <AlertCircle className="h-3.5 w-3.5 text-amber-400" />
              Pasará 24 h en «En Revisión» antes de publicarse definitivamente.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
