'use client';

import { useMemo, useState } from 'react';
import { PostCard } from '@/components/post-card';
import { UploadBar } from '@/components/upload-bar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useContent } from '@/lib/content-store';
import { Search } from 'lucide-react';export default function HomePage() {
  const { posts, getStatus } = useContent();
  const [filter, setFilter] = useState<'todos' | 'video' | 'short' | 'image'>('todos');
  const [query, setQuery] = useState('');

  const visible = useMemo(
    () => posts.filter((p) => getStatus(p.id) !== 'bloqueado'),
    [posts, getStatus]
  );

  const filtered = useMemo(() => {
    return visible.filter((p) => {
      const matchType = filter === 'todos' || p.type === filter;
      const q = query.trim().toLowerCase();
      const matchQuery =
        !q ||
        p.author.toLowerCase().includes(q) ||
        p.channel.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchType && matchQuery;
    });
  }, [visible, filter, query]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 space-y-5">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight">Inicio</h1>
        <p className="text-sm text-muted-foreground">
          Videos e imágenes de los canales que sigues y descubrimientos para ti.
        </p>
      </div>

      <UploadBar feed="home" />

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar creadores, canales o contenido..."
            className="pl-9 h-10 bg-secondary/60 border-border"
          />
        </div>
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
          <TabsList className="bg-secondary/60 h-10">
            <TabsTrigger value="todos" className="text-xs">Todos</TabsTrigger>
            <TabsTrigger value="video" className="text-xs">Videos</TabsTrigger>
            <TabsTrigger value="short" className="text-xs">Cortos</TabsTrigger>
            <TabsTrigger value="image" className="text-xs">Imágenes</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-5">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center">
            <p className="text-sm text-muted-foreground">
              No se encontró contenido para «{query}».
            </p>
          </div>
        ) : (
          filtered.map((post, i) => (
            <div
              key={post.id}
              className="animate-slide-up"
              style={{ animationDelay: `${Math.min(i, 5) * 60}ms` }}
            >
              <PostCard post={post} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
