import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '@/store/useGameStore';
import type { LogEntry } from '@/types/game';

export function ToastStack() {
  const log = useGameStore((s) => s.log);
  const [toasts, setToasts] = useState<LogEntry[]>([]);
  const seenId = useRef<number | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    const latest = log[0];
    if (!latest) return;
    if (!initialized.current) {
      initialized.current = true;
      seenId.current = latest.id;
      return;
    }
    if (latest.id === seenId.current) return;
    seenId.current = latest.id;
    const entry = latest;
    setToasts((prev) => [...prev.slice(-2), entry]);
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== entry.id));
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [log]);

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.kind}`}>
          {t.text}
        </div>
      ))}
    </div>
  );
}
