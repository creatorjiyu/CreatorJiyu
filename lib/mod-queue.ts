'use client';

import { useCallback, useEffect, useState } from 'react';
import { useContent } from '@/lib/content-store';
import {
  QUEUE_ITEMS,
  type ModItem,
  type ModVote,
  type QueueStatus,
} from '@/lib/types';

const MOD_KEY = 'creatorjiyu.modItems';
const DAY_MS = 24 * 60 * 60 * 1000;

function seedItems(): ModItem[] {
  const now = Date.now();
  const base = QUEUE_ITEMS.map((q, i): ModItem => {
    const status: QueueStatus = 'revision';
    const contentType = ['video', 'comment', 'short', 'image', 'message'][i] as ModItem['contentType'];
    return {
      id: q.id,
      title: q.title,
      author: q.author,
      avatar: q.avatar,
      reason: q.reason,
      detail: q.detail,
      contentType,
      status,
      expiresAt: now + (20 - i * 4.5) * 60 * 60 * 1000,
      votes: [],
      tieRequested: false,
    };
  });

  return [
    ...base,
    {
      id: 's1',
      title: 'Collage "Rostros de la ciudad"',
      author: 'Nocturna',
      avatar: QUEUE_ITEMS[0].avatar,
      reason: 'Reporte por supuesto contenido sensible',
      detail: 'Reporte resuelto como apto para todo público. El contenido volvió a publicarse con etiqueta artística.',
      contentType: 'image',
      status: 'subido',
      expiresAt: now - DAY_MS,
      votes: [
        { user: 'Mod·Ana', vote: 'apropiado', role: 'moderador' },
        { user: 'Mod·Iván', vote: 'apropiado', role: 'moderador' },
      ],
    },
    {
      id: 's2',
      title: 'Video con música sin acreditar',
      author: 'Berlin Frames',
      avatar: QUEUE_ITEMS[1].avatar,
      reason: 'Posible infracción de derechos',
      detail: 'Bloqueado preventivamente mientras se acredita al autor de la pista de fondo.',
      contentType: 'video',
      status: 'bloqueado',
      expiresAt: now - DAY_MS * 2,
      votes: [{ user: 'Mod·Ana', vote: 'inapropiado', role: 'moderador' }],
    },
    {
      id: 's3',
      title: 'Mensaje de contacto ambiguo',
      author: 'Cuenta sin verificar',
      avatar: QUEUE_ITEMS[3].avatar,
      reason: 'Reporte de usuario',
      detail: 'El reporte expiró sin quórum de votos y quedó en espera de decisión humana.',
      contentType: 'message',
      status: 'indefinido',
      expiresAt: now - 3 * DAY_MS,
      votes: [
        { user: 'Mod·Ana', vote: 'apropiado', role: 'moderador' },
        { user: 'Mod·Iván', vote: 'inapropiado', role: 'moderador' },
      ],
      tieRequested: true,
    },
  ];
}

export function useModQueue() {
  const [items, setItems] = useState<ModItem[] | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(MOD_KEY);
      if (saved) {
        setItems(JSON.parse(saved) as ModItem[]);
        return;
      }
    } catch {}
    setItems(seedItems());
  }, []);

  const persist = useCallback((next: ModItem[]) => {
    try {
      localStorage.setItem(MOD_KEY, JSON.stringify(next));
    } catch {}
    setItems(next);
  }, []);

  // Cuenta atrás: expira a Indefinido lo no protegido y en revisión
  useEffect(() => {
    if (!items) return;
    const interval = setInterval(() => {
      const now = Date.now();
      const expired = items.some(
        (i) => !i.protectedByDownload && i.status === 'revision' && i.expiresAt <= now
      );
      if (expired) {
        persist(
          items.map((i) =>
            !i.protectedByDownload && i.status === 'revision' && i.expiresAt <= now
              ? { ...i, status: 'indefinido' as const }
              : i
          )
        );
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [items, persist]);

  const vote = useCallback(
    (id: string, vote: ModVote, user: string, role: ModItem['votes'][number]['role']) => {
      if (!items) return;
      persist(
        items.map((i) =>
          i.id === id && !i.votes.some((v) => v.user === user)
            ? { ...i, votes: [...i.votes, { user, vote, role }] }
            : i
        )
      );
    },
    [items, persist]
  );

  const setStatus = useCallback(
    (id: string, status: QueueStatus) => {
      if (!items) return;
      persist(
        items.map((i) =>
          i.id === id
            ? {
                ...i,
                status,
                expiresAt: status === 'revision' ? Date.now() + DAY_MS : i.expiresAt,
              }
            : i
        )
      );
    },
    [items, persist]
  );

  const requestTie = useCallback(
    (id: string) => {
      if (!items) return;
      persist(items.map((i) => (i.id === id ? { ...i, tieRequested: true } : i)));
    },
    [items, persist]
  );

  const markProtected = useCallback(
    (id: string) => {
      if (!items) return;
      persist(items.map((i) => (i.id === id ? { ...i, protectedByDownload: true } : i)));
    },
    [items, persist]
  );

  const resetQueue = useCallback(() => {
    localStorage.removeItem(MOD_KEY);
    setItems(seedItems());
  }, []);

  const addCase = useCallback(
    (item: Pick<ModItem, 'id' | 'title' | 'author' | 'avatar' | 'reason' | 'detail' | 'contentType'>) => {
      setItems((prev) => {
        const base = prev ?? [];
        const next: ModItem[] = [
          {
            ...item,
            status: 'revision' as const,
            expiresAt: Date.now() + DAY_MS,
            votes: [],
            tieRequested: false,
          },
          ...base.filter((p) => p.id !== item.id),
        ];
        try {
          localStorage.setItem(MOD_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    []
  );

  return { items: items ?? [], loaded: !!items, vote, setStatus, requestTie, markProtected, resetQueue, addCase };
}

export function formatRemaining(expiresAt: number, now: number): string {
  const diff = expiresAt - now;
  if (diff <= 0) return 'Expirado';
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function exportReportTxt(item: ModItem) {
  const lines = [
    'CreatorJiyū — Exportación de caso de moderación',
    `Caso: ${item.title}`,
    `Autor: ${item.author}`,
    `Motivo: ${item.reason}`,
    `Detalle: ${item.detail}`,
    `Votos: ${item.votes.map((v) => `${v.user}: ${v.vote}`).join(', ') || 'sin votos'}`,
    `Fecha: ${new Date().toLocaleString('es')}`,
  ];
  downloadBlob(
    new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }),
    `caso-${item.id}.txt`
  );
}

export function exportReportPng(item: ModItem) {
  const W = 720;
  const H = 360;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0c0f12');
  bg.addColorStop(1, '#10141a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('CreatorJiyū — Caso de moderación', 32, 52);

  ctx.fillStyle = '#e6edf3';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(item.title.slice(0, 62), 32, 96);

  ctx.fillStyle = '#8b949e';
  ctx.font = '14px sans-serif';
  ctx.fillText(`Autor: ${item.author}`, 32, 126);
  ctx.fillText(`Motivo: ${item.reason}`, 32, 150);
  ctx.fillText(`Estado: ${item.status}`, 32, 174);
  ctx.fillText(
    `Votos: ${item.votes.map((v) => `${v.user}: ${v.vote}`).join(', ') || 'sin votos'}`,
    32,
    198
  );

  ctx.fillStyle = '#c9d1d9';
  ctx.font = '14px sans-serif';
  const words = item.detail.split(' ');
  let line = '';
  let ly = 236;
  for (const w of words) {
    const test = line + w + ' ';
    if (ctx.measureText(test).width > W - 64 && line) {
      ctx.fillText(line, 32, ly);
      line = w + ' ';
      ly += 22;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), 32, ly);

  ctx.fillStyle = '#30363d';
  ctx.font = '12px sans-serif';
  ctx.fillText(`Exportado ${new Date().toLocaleString('es')}`, 32, H - 24);

  canvas.toBlob((blob) => {
    if (blob) downloadBlob(blob, `caso-${item.id}.png`);
  }, 'image/png');
}
