'use client';

import { useState } from 'react';
import { CHATS, CURRENT_USER, STICKERS, type ChatConversation } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowLeft, MessageCircle, Send, Smile } from 'lucide-react';

export default function ChatsPage() {
  const [chats, setChats] = useState<ChatConversation[]>(CHATS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [text, setText] = useState('');

  const active = chats.find((c) => c.id === activeId) ?? null;

  const sendMessage = (partial?: { sticker?: string }) => {
    if (!active) return;
    const content = text.trim();
    if (!content && !partial?.sticker) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === active.id
          ? {
              ...c,
              lastMessage: partial?.sticker ?? content,
              lastTime: 'Ahora',
              messages: [
                ...c.messages,
                {
                  id: `m-${Date.now()}`,
                  fromMe: true,
                  text: partial?.sticker ? '' : content,
                  sticker: partial?.sticker,
                  time: 'Ahora',
                },
              ],
            }
          : c
      )
    );
    setText('');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Chats Privados</h1>
        <p className="text-sm text-muted-foreground">
          Conversaciones cifradas de extremo a extremo entre creadores.
        </p>
      </div>

      <div className="grid md:grid-cols-[280px_1fr] gap-4 h-[calc(100vh-13rem)] min-h-[480px]">
        {/* Lista de conversaciones */}
        <div
          className={`rounded-2xl border border-border bg-card overflow-y-auto scrollbar-thin ${
            active ? 'hidden md:block' : ''
          }`}
        >
          {chats.map((c) => (
            <button
              key={c.id}
              onClick={() => setActiveId(c.id)}
              className={`flex w-full items-center gap-3 px-3 py-3 text-left border-b border-border/50 transition-colors ${
                activeId === c.id ? 'bg-emerald-500/8' : 'hover:bg-secondary/50'
              }`}
            >
              <div className="relative shrink-0">
                <Avatar className="h-10 w-10 border border-border">
                  <AvatarImage src={c.avatar} alt={c.name} />
                  <AvatarFallback>{c.name.charAt(0)}</AvatarFallback>
                </Avatar>
                {c.online && (
                  <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full bg-emerald-400 border-2 border-card" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium truncate">{c.name}</span>
                  <span className="text-[10px] text-muted-foreground shrink-0">{c.lastTime}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground truncate">
                    {c.lastSticker ? `${c.lastSticker} Sticker` : c.lastMessage}
                  </span>
                  {c.unread > 0 && (
                    <span className="flex h-4.5 min-w-4.5 h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-bold text-emerald-950 shrink-0">
                      {c.unread}
                    </span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* Vista de conversación */}
        <div className={`rounded-2xl border border-border bg-card flex flex-col ${active ? '' : 'hidden md:flex'}`}>
          {!active ? (
            <div className="flex flex-1 flex-col items-center justify-center text-center px-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary border border-border mb-4">
                <MessageCircle className="h-6 w-6 text-muted-foreground" />
              </div>
              <p className="font-medium">Selecciona una conversación</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tus mensajes son privados y no salen de este espacio.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 md:hidden"
                  onClick={() => setActiveId(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <Avatar className="h-9 w-9 border border-border">
                  <AvatarImage src={active.avatar} alt={active.name} />
                  <AvatarFallback>{active.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="leading-tight">
                  <div className="text-sm font-medium">{active.name}</div>
                  <div className={`text-[11px] ${active.online ? 'text-emerald-400' : 'text-muted-foreground'}`}>
                    {active.online ? 'En línea' : 'Desconectado'}
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 space-y-2.5">
                {active.messages.map((m) => (
                  <div key={m.id} className={`flex ${m.fromMe ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm ${
                        m.fromMe
                          ? 'bg-emerald-500/15 border border-emerald-500/25 text-foreground'
                          : 'bg-secondary/70 border border-border text-foreground'
                      }`}
                    >
                      {m.sticker ? (
                        <span className="text-4xl leading-none block py-1">{m.sticker}</span>
                      ) : (
                        <p className="leading-relaxed">{m.text}</p>
                      )}
                      <span className="mt-0.5 block text-right text-[10px] text-muted-foreground">
                        {m.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-1.5 border-t border-border p-3">
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                  placeholder={`Mensaje para ${active.name}...`}
                  className="h-9 bg-secondary/60 border-border text-sm"
                />
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-9 w-9 shrink-0 text-muted-foreground hover:text-foreground">
                      <Smile className="h-4 w-4" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent side="top" align="end" className="w-56 p-2">
                    <div className="grid grid-cols-5 gap-1">
                      {STICKERS.map((s) => (
                        <button
                          key={s.name}
                          onClick={() => sendMessage({ sticker: s.emoji })}
                          className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl hover:bg-secondary hover:scale-110 transition-transform"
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
                  onClick={() => sendMessage()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
