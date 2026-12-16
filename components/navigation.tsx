'use client';

import { useRouter, usePathname } from 'next/navigation';
import { useState } from 'react';
import { ROLES, CURRENT_USER, type RoleId } from '@/lib/types';
import { useAppSettings } from '@/lib/app-settings';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import {
  Home,
  Zap,
  Layers,
  MessageCircle,
  Bell,
  User,
  ShieldCheck,
  ChevronDown,
  Menu,
  Feather,
  BadgeCheck,
  ScrollText,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export const NAV_ITEMS: {
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { href: '/', label: 'Inicio', icon: Home },
  { href: '/shorts', label: 'Videos Cortos', icon: Zap },
  { href: '/moderacion', label: 'Colas de Moderación', icon: Layers },
  { href: '/chats', label: 'Chats Privados', icon: MessageCircle },
  { href: '/notificaciones', label: 'Notificaciones', icon: Bell },
  { href: '/perfil', label: 'Mi Perfil', icon: User },
];

function RoleSelector() {
  const { role, setRole } = useAppSettings();
  const current = ROLES.find((r) => r.id === role)!;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="h-9 gap-2 border-border bg-secondary/60 hover:bg-secondary justify-between w-full max-w-[220px]"
        >
          <span className="flex items-center gap-2 min-w-0">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
            <span className="truncate text-sm font-medium">{current.label}</span>
            <Badge variant="outline" className={`hidden sm:inline-flex text-[10px] px-1.5 py-0 ${current.color}`}>
              {current.badge}
            </Badge>
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
          Cambiar vista de rol (simulación)
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ROLES.map((r) => (
          <DropdownMenuItem
            key={r.id}
            onClick={() => setRole(r.id as RoleId)}
            className="gap-2.5 py-2.5 cursor-pointer"
          >
            <div className={`flex h-7 w-7 items-center justify-center rounded-md border ${r.color}`}>
              <ShieldCheck className="h-3.5 w-3.5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-sm font-medium">
                {r.label}
                {r.id === role && <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" />}
              </div>
              <div className="text-xs text-muted-foreground truncate">{r.description}</div>
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <a
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
              active
                ? 'bg-emerald-500/12 text-emerald-400'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            }`}
          >
            <item.icon className={`h-5 w-5 shrink-0 ${active ? 'text-emerald-400' : ''}`} />
            {item.label}
            {item.href === '/notificaciones' && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-emerald-950">
                3
              </span>
            )}
            {item.href === '/moderacion' && (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-amber-950">
                30
              </span>
            )}
          </a>
        );
      })}
    </nav>
  );
}

export function TopBar() {
  const { role, resetTerms } = useAppSettings();
  const current = ROLES.find((r) => r.id === role)!;
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="flex h-14 items-center gap-3 px-4">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden shrink-0">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-4 bg-card border-border">
            <SheetTitle className="flex items-center gap-2 mb-4 text-foreground">
              <Feather className="h-5 w-5 text-emerald-400" />
              CreatorJiyū
            </SheetTitle>
            <NavLinks onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>

        <a href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30">
            <Feather className="h-5 w-5 text-emerald-400" />
          </div>
          <span className="font-semibold tracking-tight text-[15px] hidden sm:block">
            Creator<span className="text-emerald-400">Jiyū</span>
          </span>
        </a>

        <div className="hidden lg:block ml-6 w-56">
          <RoleSelector />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden relative"
            onClick={() => (window.location.href = '/notificaciones')}
            aria-label="Notificaciones"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-400" />
          </Button>
          <button
            onClick={resetTerms}
            className="hidden md:flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
          >
            <ScrollText className="h-3.5 w-3.5" />
            Ver Términos
          </button>
          <a href="/perfil" className="flex items-center gap-2 rounded-full pl-1 pr-2 py-1 hover:bg-secondary transition-colors">
            <Avatar className="h-8 w-8 border border-border">
              <AvatarImage src={CURRENT_USER.avatar} alt="Tu perfil" />
              <AvatarFallback>T</AvatarFallback>
            </Avatar>
            <div className="hidden xl:block leading-tight text-left">
              <div className="text-xs font-medium">Tú</div>
              <div className={`text-[10px] ${current.color.split(' ')[0]}`}>{current.badge}</div>
            </div>
          </a>
        </div>
      </div>
      <div className="lg:hidden px-3 pb-2">
        <RoleSelector />
      </div>
    </header>
  );
}

export function SideNav() {
  return (
    <aside className="fixed left-0 top-14 bottom-0 z-40 hidden lg:flex w-60 flex-col border-r border-border bg-card/40 px-3 py-4">
      <NavLinks />
      <div className="mt-auto rounded-xl border border-border bg-card p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
          <ShieldCheck className="h-3.5 w-3.5" />
          Moderación transparente
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground leading-relaxed">
          Cada decisión de moderación queda registrada y puede apelarse desde las colas públicas.
        </p>
      </div>
    </aside>
  );
}
