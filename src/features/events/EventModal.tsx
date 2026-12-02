import { EVENT_MAP } from '@/data/events/events';
import { useGameStore } from '@/store/useGameStore';
import { Modal } from '@/components/ui';

export function EventModal() {
  const pendingEventId = useGameStore((s) => s.pendingEventId);
  const chooseEvent = useGameStore((s) => s.chooseEvent);

  if (!pendingEventId) return null;
  const ev = EVENT_MAP[pendingEventId];
  if (!ev) return null;

  return (
    <Modal>
      <h2 className="modal__title">
        <span style={{ fontSize: 28 }}>{ev.icon}</span> {ev.title}
      </h2>
      <p className="hint">{ev.text}</p>
      <div className="modal__choices">
        {ev.choices.map((choice, i) => (
          <button
            key={i}
            type="button"
            className="btn btn--blue btn--full"
            onClick={() => chooseEvent(i)}
          >
            <div>{choice.label}</div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: 12, fontWeight: 700, opacity: 0.9 }}>
              {choice.hint}
            </div>
          </button>
        ))}
      </div>
    </Modal>
  );
}

