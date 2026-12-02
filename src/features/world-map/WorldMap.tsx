import { useState } from 'react';
import { COUNTRIES } from '@/data/countries/countries';
import { BALANCE } from '@/data/balance/gameplay';
import { useGameStore } from '@/store/useGameStore';
import { Panel } from '@/components/ui';

export function attitudeLabel(a: number): { text: string; cls: string } {
  if (a >= BALANCE.allyAttitudeMin) return { text: `Дружелюбны (${Math.round(a)})`, cls: 'attitude-tag--good' };
  if (a >= 25) return { text: `Нейтрально (${Math.round(a)})`, cls: 'attitude-tag--mid' };
  if (a <= -10) return { text: `Враждебно (${Math.round(a)})`, cls: 'attitude-tag--bad' };
  return { text: `Прохладно (${Math.round(a)})`, cls: 'attitude-tag--mid' };
}

function countryStatus(id: string): { fill: string; ring?: 'war' | 'controlled' } {
  const c = useGameStore.getState().countries[id];
  if (!c) return { fill: '#cccccc' };
  if (c.controlled) return { fill: 'var(--blue)', ring: 'controlled' };
  if (c.atWar) return { fill: 'var(--red)', ring: 'war' };
  if (c.ally) return { fill: 'var(--green)' };
  if (c.attitude >= 40) return { fill: 'var(--sky)' };
  if (c.attitude <= -10) return { fill: '#ff8c42' };
  return { fill: 'var(--yellow)' };
}

export function WorldMap({ onPick }: { onPick: (id: string) => void }) {
  const countries = useGameStore((s) => s.countries);

  return (
    <div className="map-wrap">
      <svg className="map-svg" viewBox="0 0 740 520" role="img" aria-label="Карта мира">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="740" height="520" fill="url(#grid)" />
        {COUNTRIES.map((def) => {
          const c = countries[def.id];
          const { fill, ring } = countryStatus(def.id);
          const r = 26 + Math.sqrt(def.baseStrength) * 1.4;
          return (
            <g key={def.id} className="map-country" onClick={() => onPick(def.id)}>
              <circle cx={def.mapX} cy={def.mapY} r={r} fill={fill} stroke="#10131a" strokeWidth="3" />
              {ring === 'war' && (
                <circle cx={def.mapX} cy={def.mapY} r={r + 6} fill="none" stroke="#d81f2a" strokeWidth="4" strokeDasharray="8 5" />
              )}
              {ring === 'controlled' && (
                <circle cx={def.mapX} cy={def.mapY} r={r + 6} fill="none" stroke="#1e56c8" strokeWidth="4" />
              )}
              <text className="map-country__label" x={def.mapX} y={def.mapY + r + 20} textAnchor="middle">
                {def.name}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function MapPanel() {
  const [selected, setSelected] = useState<string | null>(null);
  const countries = useGameStore((s) => s.countries);
  const def = COUNTRIES.find((c) => c.id === selected);
  const c = def ? countries[def.id] : undefined;

  return (
    <Panel title="Карта мира" tag="страны" tone="blue">
      <WorldMap onPick={(id) => setSelected(id)} />
      {def && c && (
        <div className="card" style={{ marginTop: 10 }}>
          <div className="card__head">
            <span className="card__icon" style={{ background: def.color }} />
            <div>
              <div className="card__name">{def.name}</div>
              <div className="card__meta">{def.description}</div>
            </div>
          </div>
          <div className="card__meta">
            Сила: {Math.round(c.strength)} · Личность:{' '}
            {def.personality === 'aggressive'
              ? 'агрессивная'
              : def.personality === 'friendly'
                ? 'дружелюбная'
                : 'нейтральная'}
          </div>
          <button type="button" className="btn btn--sky btn--sm btn--full" onClick={() => setSelected(null)}>
            Скрыть
          </button>
        </div>
      )}
      <div className="hint" style={{ marginTop: 8 }}>
        Нажмите на страну, чтобы увидеть её данные. Цвета: голубой/жёлтый — нейтралитет,
        зелёный — союз, красный — война, синий — под контролем.
      </div>
    </Panel>
  );
}
