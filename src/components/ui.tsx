import type { CSSProperties, ReactNode } from 'react';
import { formatNumber } from '@/services/format';
import type { Cost } from '@/types/game';

export function Panel({
  title,
  tag,
  tone,
  children,
}: {
  title?: string;
  tag?: string;
  tone?: 'blue' | 'red' | 'yellow' | 'green';
  children: ReactNode;
}) {
  return (
    <section className={`panel${tone ? ` panel--${tone}` : ''}`}>
      {title && (
        <h2 className="section-title">
          {title}
          {tag && <span className="section-title__tag">{tag}</span>}
        </h2>
      )}
      {children}
    </section>
  );
}

export interface ResourceSnapshot {
  money: number;
  influence: number;
  materiel: number;
  research: number;
}

export function CostRow({ cost, resources }: { cost: Cost; resources: ResourceSnapshot }) {
  const items: Array<{ key: keyof Cost; label: string; value: number; have: number }> = [];
  if (cost.money) items.push({ key: 'money', label: '₽', value: cost.money, have: resources.money });
  if (cost.influence) items.push({ key: 'influence', label: '✦', value: cost.influence, have: resources.influence });
  if (cost.materiel) items.push({ key: 'materiel', label: '⚙', value: cost.materiel, have: resources.materiel });
  if (cost.research) items.push({ key: 'research', label: '🔬', value: cost.research, have: resources.research });
  return (
    <span className="cost">
      {items.map((it) => (
        <span key={it.key} className={`cost__item${it.have < it.value ? ' cost__item--lack' : ''}`}>
          {it.label} {formatNumber(it.value)}
        </span>
      ))}
    </span>
  );
}

export function Bar({
  value,
  max,
  color,
  style,
}: {
  value: number;
  max: number;
  color?: 'blue' | 'red' | 'yellow';
  style?: CSSProperties;
}) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="bar" style={style}>
      <div
        className={`bar__fill${color ? ` bar__fill--${color}` : ''}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function Switch({ on, onToggle, label }: { on: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`switch${on ? ' switch--on' : ''}`}
      onClick={onToggle}
    >
      <span className="switch__knob" />
    </button>
  );
}

export function Modal({ children }: { children: ReactNode }) {
  return (
    <div className="modal-overlay">
      <div className="modal">{children}</div>
    </div>
  );
}
