'use client';

import { useState } from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useContent } from '@/lib/content-store';
import { REPORT_REASONS } from '@/lib/types';
import { Flag } from 'lucide-react';

export function ReportButton({ postId }: { postId: string }) {
  const { reportPost } = useContent();
  const { toast } = useToast();
  const [reason, setReason] = useState('');
  const [custom, setCustom] = useState('');
  const [open, setOpen] = useState(false);

  const send = (finalReason: string) => {
    const total = reportPost(postId, finalReason);
    setOpen(false);
    setReason('');
    setCustom('');
    toast({
      title:
        total >= 3
          ? 'Publicación devuelta a En Revisión'
          : `Reporte enviado (${total}/3)`,
      description:
        total >= 3
          ? 'Acumuló 3 reportes y regresó automáticamente a la cola de moderación con 24 h nuevas.'
          : 'Gracias. Con 3 reportes el contenido vuelve a revisión automáticamente.',
    });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="gap-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10"
        >
          <Flag className="h-4 w-4" />
          <span className="text-xs hidden sm:inline">Reportar</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-3 space-y-2">
        <p className="text-sm font-medium">Reportar publicación</p>
        {REPORT_REASONS.map((r) => (
          <button
            key={r}
            onClick={() => send(r)}
            className={`flex w-full items-center rounded-md border px-2.5 py-2 text-left text-sm transition-colors ${
              reason === r
                ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-400'
                : 'border-border hover:bg-secondary'
            }`}
          >
            {r}
          </button>
        ))}
        <Textarea
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Motivo personalizado (opcional)..."
          className="min-h-[56px] bg-secondary/60 border-border text-sm"
        />
        <Button
          size="sm"
          className="w-full h-8 bg-red-500 hover:bg-red-400 text-white font-semibold"
          disabled={!custom.trim()}
          onClick={() => send(custom.trim())}
        >
          Enviar reporte
        </Button>
      </PopoverContent>
    </Popover>
  );
}
