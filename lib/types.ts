export type RoleId = 'creador' | 'admin' | 'moderador' | 'usuario';

export interface Role {
  id: RoleId;
  label: string;
  badge: string;
  description: string;
  color: string;
  canModerate: boolean;
  canSeeAllQueues: boolean;
  verified: boolean;
}

export const ROLES: Role[] = [
  {
    id: 'creador',
    label: 'Creador',
    badge: 'Rango Supremo',
    description: 'Control total de la plataforma y sus canales.',
    color: 'text-amber-400 border-amber-400/40 bg-amber-400/10',
    canModerate: true,
    canSeeAllQueues: true,
    verified: true,
  },
  {
    id: 'admin',
    label: 'Admin',
    badge: 'Administración',
    description: 'Gestiona colas, reportes y moderadores.',
    color: 'text-emerald-400 border-emerald-400/40 bg-emerald-400/10',
    canModerate: true,
    canSeeAllQueues: true,
    verified: true,
  },
  {
    id: 'moderador',
    label: 'Moderador de Cola',
    badge: 'Suscrito',
    description: 'Revisa y resuelve las colas asignadas a su canal.',
    color: 'text-sky-400 border-sky-400/40 bg-sky-400/10',
    canModerate: true,
    canSeeAllQueues: false,
    verified: true,
  },
  {
    id: 'usuario',
    label: 'Usuario Regular',
    badge: 'Miembro',
    description: 'Disfruta y crea contenido con libertad creativa.',
    color: 'text-zinc-300 border-zinc-500/40 bg-zinc-500/10',
    canModerate: false,
    canSeeAllQueues: false,
    verified: false,
  },
];

export type MediaType = 'video' | 'short' | 'image';

export interface Comment {
  id: string;
  author: string;
  avatar: string;
  text?: string;
  image?: string;
  sticker?: string;
  time: string;
  likes: number;
}

export interface Post {
  id: string;
  type: MediaType;
  author: string;
  avatar: string;
  verified: boolean;
  channel: string;
  time: string;
  description: string;
  media: string;
  poster?: string;
  likes: number;
  views: number;
  comments: Comment[];
}

export const STICKERS: { emoji: string; name: string }[] = [
  { emoji: '🎨', name: 'arte' },
  { emoji: '🔥', name: 'fuego' },
  { emoji: '✨', name: 'brillo' },
  { emoji: '😂', name: 'risa' },
  { emoji: '👀', name: 'ojos' },
  { emoji: '🙌', name: 'aplausos' },
  { emoji: '💜', name: 'corazón' },
  { emoji: '🚀', name: 'cohete' },
  { emoji: '🌈', name: 'arcoíris' },
  { emoji: '👏', name: 'clap' },
];

export const CURRENT_USER = {
  avatar:
    'https://images.pexels.com/photos/16105457/pexels-photo-16105457.jpeg?auto=compress&cs=tinysrgb&h=200&w=200',
  name: 'Tú',
  handle: '@tu_canal',
};

const AV1 =
  'https://images.pexels.com/photos/16869444/pexels-photo-16869444.jpeg?auto=compress&cs=tinysrgb&h=200&w=200';
const AV2 =
  'https://images.pexels.com/photos/7526101/pexels-photo-7526101.jpeg?auto=compress&cs=tinysrgb&h=200&w=200';
const AV3 =
  'https://images.pexels.com/photos/10426587/pexels-photo-10426587.jpeg?auto=compress&cs=tinysrgb&h=200&w=200';
const AV4 =
  'https://images.pexels.com/photos/9534280/pexels-photo-9534280.jpeg?auto=compress&cs=tinysrgb&h=200&w=200';
const AV5 =
  'https://images.pexels.com/photos/13445762/pexels-photo-13445762.jpeg?auto=compress&cs=tinysrgb&h=200&w=200';

export const POSTS: Post[] = [
  {
    id: 'p1',
    type: 'video',
    author: 'Lia Morado',
    avatar: AV1,
    verified: true,
    channel: 'Estudio Neon',
    time: 'hace 2 h',
    description:
      'Así pinté este retrato con luz UV en mi estudio. Proceso completo, sin cortes. La libertad creativa es esto. #neon #arte',
    media:
      'https://images.pexels.com/photos/20513989/pexels-photo-20513989.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    poster:
      'https://images.pexels.com/photos/20513989/pexels-photo-20513989.jpeg?auto=compress&cs=tinysrgb&h=350&w=620',
    likes: 1284,
    views: 24500,
    comments: [
      {
        id: 'c1',
        author: 'Maku',
        avatar: AV2,
        text: 'El contraste de colores es brutal, ¡sigue así!',
        time: 'hace 1 h',
        likes: 34,
      },
      {
        id: 'c2',
        author: 'Sofi',
        avatar: AV3,
        text: '',
        sticker: '🔥',
        time: 'hace 45 min',
        likes: 12,
      },
      {
        id: 'c3',
        author: 'Dani Studio',
        avatar: AV4,
        text: '¿Qué pigmentos usaste para el efecto UV? Quedó increíble.',
        time: 'hace 20 min',
        likes: 7,
      },
    ],
  },
  {
    id: 'p2',
    type: 'short',
    author: 'Kai Urbano',
    avatar: AV2,
    verified: true,
    channel: 'Calles de Noche',
    time: 'hace 5 h',
    description:
      'Truco a las 2 AM en el skatepark 🛹 #shorts #skate',
    media:
      'https://images.pexels.com/photos/9382947/pexels-photo-9382947.jpeg?auto=compress&cs=tinysrgb&h=900&w=506',
    poster:
      'https://images.pexels.com/photos/9382947/pexels-photo-9382947.jpeg?auto=compress&cs=tinysrgb&h=700&w=394',
    likes: 8921,
    views: 152000,
    comments: [
      {
        id: 'c1',
        author: 'Vero',
        avatar: AV5,
        text: 'Ese ollie fue perfectamente limpio.',
        time: 'hace 3 h',
        likes: 88,
      },
      {
        id: 'c2',
        author: 'Nico',
        avatar: AV2,
        text: '',
        sticker: '🙌',
        time: 'hace 2 h',
        likes: 41,
      },
    ],
  },
  {
    id: 'p3',
    type: 'image',
    author: 'RenderLab',
    avatar: AV4,
    verified: false,
    channel: 'Arte Digital',
    time: 'hace 8 h',
    description:
      'Nueva pieza abstracta: "Esferas en fuga". Descarga libre en alta calidad, como siempre.',
    media:
      'https://images.pexels.com/photos/28408920/pexels-photo-28408920.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    likes: 542,
    views: 8700,
    comments: [
      {
        id: 'c1',
        author: 'Ari',
        avatar: AV1,
        text: 'La paleta de colores es hipnótica. ¿La vendes como wallpaper?',
        time: 'hace 6 h',
        likes: 19,
      },
    ],
  },
  {
    id: 'p4',
    type: 'short',
    author: 'Sara Flow',
    avatar: AV5,
    verified: true,
    channel: 'Danza Libre',
    time: 'hace 12 h',
    description:
      'Baile improvisado por el centro de la ciudad. Sin guion, sin permisos, solo flow. #dance',
    media:
      'https://images.pexels.com/photos/8929030/pexels-photo-8929030.jpeg?auto=compress&cs=tinysrgb&h=900&w=506',
    poster:
      'https://images.pexels.com/photos/8929030/pexels-photo-8929030.jpeg?auto=compress&cs=tinysrgb&h=700&w=394',
    likes: 3240,
    views: 61000,
    comments: [
      {
        id: 'c1',
        author: 'Leo',
        avatar: AV3,
        text: '',
        sticker: '✨',
        time: 'hace 10 h',
        likes: 23,
      },
      {
        id: 'c2',
        author: 'Cami',
        avatar: AV1,
        text: 'La energía que transmites es contagiosa 💜',
        time: 'hace 9 h',
        likes: 55,
      },
    ],
  },
  {
    id: 'p5',
    type: 'image',
    author: 'Nocturna',
    avatar: AV3,
    verified: false,
    channel: 'Fotografía Urbana',
    time: 'hace 1 d',
    description:
      'Niebla sobre el puente a las 5 AM. Larga exposición, edición mínima.',
    media:
      'https://images.pexels.com/photos/40293118/pexels-photo-40293118.jpeg?auto=compress&cs=tinysrgb&h=900&w=506',
    likes: 1890,
    views: 22400,
    comments: [
      {
        id: 'c1',
        author: 'Kai Urbano',
        avatar: AV2,
        text: 'Esa atmósfera se siente como película. Buen ojo.',
        time: 'hace 20 h',
        likes: 31,
      },
    ],
  },
  {
    id: 'p6',
    type: 'video',
    author: 'Berlin Frames',
    avatar: AV2,
    verified: true,
    channel: 'Cine Nocturno',
    time: 'hace 1 d',
    description:
      'Documental corto: una noche lluviosa en Berlín, contada a través de sus reflejos.',
    media:
      'https://images.pexels.com/photos/11290329/pexels-photo-11290329.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    poster:
      'https://images.pexels.com/photos/11290329/pexels-photo-11290329.jpeg?auto=compress&cs=tinysrgb&h=350&w=620',
    likes: 742,
    views: 12300,
    comments: [
      {
        id: 'c1',
        author: 'Nocturna',
        avatar: AV3,
        text: 'La fotografía es de otro nivel. ¿Con qué cámara grabaste?',
        time: 'hace 22 h',
        likes: 14,
      },
    ],
  },
];

export interface QueueChannel {
  id: string;
  name: string;
  icon: string;
  pending: number;
  escalated: number;
  assignedTo: string;
}

export const QUEUE_CHANNELS: QueueChannel[] = [
  {
    id: 'q1',
    name: 'Reportes de Contenido',
    icon: 'flag',
    pending: 14,
    escalated: 2,
    assignedTo: 'Todos los canales',
  },
  {
    id: 'q2',
    name: 'Apelaciones',
    icon: 'scale',
    pending: 5,
    escalated: 1,
    assignedTo: 'Equipo de Apelaciones',
  },
  {
    id: 'q3',
    name: 'Verificación de Creadores',
    icon: 'badge',
    pending: 8,
    escalated: 0,
    assignedTo: 'Equipo de Creadores',
  },
  {
    id: 'q4',
    name: 'Soporte de Seguridad',
    icon: 'shield',
    pending: 3,
    escalated: 4,
    assignedTo: 'Creador y Admins',
  },
];

export interface QueueItem {
  id: string;
  channel: string;
  title: string;
  author: string;
  avatar: string;
  reason: string;
  detail: string;
  time: string;
  priority: 'alta' | 'media' | 'baja';
}

export const QUEUE_ITEMS: QueueItem[] = [
  {
    id: 'i1',
    channel: 'q1',
    title: 'Retrato UV sin clasificación de edad',
    author: 'Lia Morado',
    avatar: AV1,
    reason: 'Contenido sensible sin etiqueta',
    detail: 'El video muestra pintura corporal artística sin la etiqueta "Contenido artístico" requerida.',
    time: 'hace 30 min',
    priority: 'media',
  },
  {
    id: 'i2',
    channel: 'q1',
    title: 'Spam repetido en comentarios',
    author: 'Cuenta detectada',
    avatar: AV5,
    reason: 'Spam / Publicidad',
    detail: 'La cuenta ha publicado el mismo enlace comercial 12 veces en comentarios del canal Arte Digital.',
    time: 'hace 1 h',
    priority: 'alta',
  },
  {
    id: 'i3',
    channel: 'q2',
    title: 'Apelación: video eliminado por error',
    author: 'Sara Flow',
    avatar: AV5,
    reason: 'Apelación de decisión',
    detail: 'El video de danza fue eliminado por "vulgareidad". La creadora apela: es baile urbano estándar.',
    time: 'hace 2 h',
    priority: 'alta',
  },
  {
    id: 'i4',
    channel: 'q3',
    title: 'Solicitud de verificación: RenderLab',
    author: 'RenderLab',
    avatar: AV4,
    reason: 'Verificación de identidad',
    detail: 'El creador solicita la insignia de verificado con 8.700 visualizaciones y portafolio externo.',
    time: 'hace 4 h',
    priority: 'baja',
  },
  {
    id: 'i5',
    channel: 'q4',
    title: 'Intento de suplantación detectado',
    author: 'Sistema automático',
    avatar: AV2,
    reason: 'Seguridad de cuentas',
    detail: 'Tres intentos fallidos de acceso a la cuenta Berlin Frames desde ubicaciones distintas.',
    time: 'hace 5 h',
    priority: 'alta',
  },
];

export interface ChatConversation {
  id: string;
  name: string;
  avatar: string;
  online: boolean;
  lastMessage: string;
  lastTime: string;
  unread: number;
  messages: { id: string; fromMe: boolean; text: string; sticker?: string; time: string }[];
  lastSticker?: string;
}

export const CHATS: ChatConversation[] = [
  {
    id: 'ch1',
    name: 'Lia Morado',
    avatar: AV1,
    online: true,
    lastMessage: '¡Gracias por el apoyo en el nuevo video!',
    lastTime: '12:40',
    unread: 2,
    messages: [
      {
        id: 'm1',
        fromMe: false,
        text: 'Oye, ¿viste el video nuevo del retrato UV?',
        time: '12:32',
      },
      {
        id: 'm2',
        fromMe: true,
        text: '¡Sí! El proceso quedó espectacular.',
        time: '12:35',
      },
      {
        id: 'm3',
        fromMe: false,
        text: '',
        sticker: '🎨',
        time: '12:36',
      },
      {
        id: 'm4',
        fromMe: false,
        text: '¡Gracias por el apoyo en el nuevo video!',
        time: '12:40',
      },
    ],
  },
  {
    id: 'ch2',
    name: 'Equipo de Moderación',
    avatar: AV2,
    online: true,
    lastMessage: 'La cola de apelaciones quedó revisada.',
    lastTime: '11:05',
    unread: 0,
    messages: [
      {
        id: 'm1',
        fromMe: false,
        text: 'Recordatorio: revisar la cola de apelaciones antes del viernes.',
        time: '10:50',
      },
      {
        id: 'm2',
        fromMe: true,
        text: 'Listo, la apelación de Sara Flow ya está resuelta.',
        time: '11:00',
      },
      {
        id: 'm3',
        fromMe: false,
        text: 'Perfecto. La cola de apelaciones quedó revisada.',
        time: '11:05',
      },
    ],
  },
  {
    id: 'ch3',
    name: 'Kai Urbano',
    avatar: AV3,
    online: false,
    lastMessage: 'Mañana subo el short del skatepark 🛹',
    lastTime: 'Ayer',
    unread: 1,
    messages: [
      {
        id: 'm1',
        fromMe: false,
        text: 'Mañana subo el short del skatepark 🛹',
        time: 'Ayer',
      },
    ],
  },
  {
    id: 'ch4',
    name: 'RenderLab',
    avatar: AV4,
    online: false,
    lastMessage: '',
    lastSticker: '🚀',
    lastTime: 'Ayer',
    unread: 0,
    messages: [
      {
        id: 'm1',
        fromMe: true,
        text: '¿Ya publicaste la pieza nueva?',
        time: 'Ayer',
      },
      {
        id: 'm2',
        fromMe: false,
        text: '',
        sticker: '🚀',
        time: 'Ayer',
      },
    ],
  },
];

export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'subscribe' | 'moderation' | 'mention';
  title: string;
  body: string;
  time: string;
  read: boolean;
  avatar?: string;
}

export type QueueStatus = 'revision' | 'subido' | 'bloqueado' | 'indefinido';
export type ContentType = 'video' | 'short' | 'image' | 'comment' | 'message';
export type ModVote = 'apropiado' | 'inapropiado';

export const QUEUE_STATUS_LABELS: Record<QueueStatus, string> = {
  revision: 'En Revisión',
  subido: 'Subido',
  bloqueado: 'Bloqueado',
  indefinido: 'Indefinido',
};

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  video: 'Video',
  short: 'Video Corto',
  image: 'Imagen',
  comment: 'Comentario',
  message: 'Mensaje Reportado',
};

export interface ModItem {
  id: string;
  title: string;
  author: string;
  avatar: string;
  reason: string;
  detail: string;
  contentType: ContentType;
  status: QueueStatus;
  expiresAt: number;
  protectedByDownload?: boolean;
  votes: { user: string; vote: ModVote; role: RoleId }[];
  tieRequested?: boolean;
}

export interface MedalCounts {
  contenido: number;
  comentarios: number;
  moderacion: number;
}

export const REPORT_REASONS = [
  'Spam o publicidad',
  'Contenido sensible sin etiqueta',
  'Acoso o comportamiento hostil',
  'Desinformación peligrosa',
];

export const NOTIFICATIONS: Notification[] = [
  {
    id: 'n1',
    type: 'subscribe',
    title: 'Nuevo suscriptor',
    body: 'Sofi se suscribió a tu canal.',
    time: 'hace 10 min',
    read: false,
    avatar: AV3,
  },
  {
    id: 'n2',
    type: 'moderation',
    title: 'Decisión de moderación revisada',
    body: 'Tu apelación fue aprobada. El contenido fue restaurado.',
    time: 'hace 1 h',
    read: false,
  },
  {
    id: 'n3',
    type: 'like',
    title: 'A Tu post le dieron me gusta',
    body: 'A 24 personas les gustó tu último comentario.',
    time: 'hace 3 h',
    read: false,
    avatar: AV5,
  },
  {
    id: 'n4',
    type: 'comment',
    title: 'Nuevo comentario',
    body: 'Dani Studio comentó en tu publicación: "¿Qué pigmentos usaste...?"',
    time: 'hace 5 h',
    read: true,
    avatar: AV4,
  },
  {
    id: 'n5',
    type: 'mention',
    title: 'Te mencionaron',
    body: 'Kai Urbano te mencionó en Calles de Noche.',
    time: 'Ayer',
    read: true,
    avatar: AV2,
  },
];
