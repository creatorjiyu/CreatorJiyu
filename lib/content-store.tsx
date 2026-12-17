'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  POSTS,
  NOTIFICATIONS,
  type Post,
  type Notification,
  type QueueStatus,
} from '@/lib/types';

interface ContentStore {
  posts: Post[];
  getStatus: (postId: string) => QueueStatus;
  getReports: (postId: string) => number;
  addPost: (post: Post) => void;
  reportPost: (postId: string, reason: string) => number;
  setPostStatus: (postId: string, status: QueueStatus) => void;
  notifications: Notification[];
  notify: (n: { type: Notification['type']; title: string; body: string }) => void;
  markAllRead: () => void;
  markRead: (id: string) => void;
}

const ContentContext = createContext<ContentStore | null>(null);

export function ContentProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [statuses, setStatuses] = useState<Record<string, QueueStatus>>({});
  const [reports, setReports] = useState<Record<string, number>>({});
  const [notifications, setNotifications] = useState<Notification[]>(NOTIFICATIONS);

  const getStatus = useCallback(
    (postId: string) => statuses[postId] ?? 'subido',
    [statuses]
  );

  const addPost = useCallback((post: Post) => {
    setPosts((prev) => [post, ...prev]);
    setStatuses((prev) => ({ ...prev, [post.id]: 'revision' }));
    setReports((prev) => ({ ...prev, [post.id]: 0 }));
  }, []);

  const setPostStatus = useCallback((postId: string, status: QueueStatus) => {
    setStatuses((prev) => ({ ...prev, [postId]: status }));
  }, []);

  const notify = useCallback(
    (n: { type: Notification['type']; title: string; body: string }) => {
      setNotifications((prev) => [
        {
          id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          time: 'ahora',
          read: false,
          ...n,
        },
        ...prev,
      ]);
    },
    []
  );

  const reportPost = useCallback(
    (postId: string, reason: string) => {
      const next = (reports[postId] ?? 0) + 1;
      setReports((prev) => ({ ...prev, [postId]: next }));
      if (next >= 3 && (statuses[postId] ?? 'subido') === 'subido') {
        setStatuses((prev) => ({ ...prev, [postId]: 'revision' }));
        notify({
          type: 'moderation',
          title: 'Contenido devuelto a En Revisión',
          body: `Una publicación acumuló 3 reportes (último motivo: ${reason}). Volvió a la cola con 24 h nuevas.`,
        });
      }
      return next;
    },
    [reports, statuses, notify]
  );

  const markAllRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const markRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const value = useMemo(
    () => ({
      posts,
      getStatus,
      getReports: (postId: string) => reports[postId] ?? 0,
      addPost,
      reportPost,
      setPostStatus,
      notifications,
      notify,
      markAllRead,
      markRead,
    }),
    [posts, statuses, reports, notifications, getStatus, addPost, reportPost, setPostStatus, notify, markAllRead, markRead]
  );

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used within ContentProvider');
  return ctx;
}
