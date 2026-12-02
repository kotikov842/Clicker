import { useGameStore } from '@/store/useGameStore';
import { Panel } from '@/components/ui';

const KIND_LABEL: Record<string, string> = {
  info: 'ℹ️',
  good: '✅',
  bad: '⚠️',
  war: '⚔️',
  event: '🎬',
};

export function LogPanel() {
  const log = useGameStore((s) => s.log);

  return (
    <Panel title="Журнал событий" tag="хроника">
      {log.length === 0 ? (
        <div className="hint">Пока ничего не произошло. Начните с митингов!</div>
      ) : (
        <div className="log-feed">
          {log.map((entry) => (
            <div key={entry.id} className={`log-entry log-entry--${entry.kind}`}>
              <div className="log-entry__time">
                {KIND_LABEL[entry.kind] ?? 'ℹ️'} {new Date(entry.time).toLocaleTimeString('ru-RU')}
              </div>
              {entry.text}
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
