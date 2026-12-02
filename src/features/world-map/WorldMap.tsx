import { COUNTRIES } from '@/data/countries/countries';
import { BALANCE } from '@/data/balance/gameplay';
import { useGameStore } from '@/store/useGameStore';
import { Panel } from '@/components/ui';

export function attitudeLabel(a: number): { text: string; cls: string } {
  if (a >= BALANCE.allyAttitudeMin) return { text: `Дружелюбно (${Math.round(a)})`, cls: 'attitude-tag--good' };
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
  if (c.treaty) return { fill: 'var(--sky)' };
  if (c.attitude >= 40) return { fill: 'var(--sky)' };
  if (c.attitude <= -10) return { fill: '#ff8c42' };
  return { fill: 'var(--yellow)' };
}

export function WorldMap({ onPick }: { onPick: (id: string) => void }) {
  const countries = useGameStore((s) => s.countries);
  const profile = useGameStore((s) => s.profile);

  const playerX = 370;
  const playerY = 300;

  return (
    <div className="map-wrap" data-tut="map-panel">
      <svg className="map-svg" viewBox="0 0 740 520" role="img" aria-label="Карта мира">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="740" height="520" fill="url(#grid)" />
        <g className="map-country" onClick={() => onPick('player')}>
          <circle cx={playerX} cy={playerY} r={30} fill="var(--blue)" stroke="#10131a" strokeWidth="3" />
          <circle cx={playerX} cy={playerY} r={36} fill="none" stroke="var(--yellow)" strokeWidth="4" strokeDasharray="6 4" />
          <text className="map-country__label" x={playerX} y={playerY + 5} textAnchor="middle" style={{ fontSize: 20 }}>
            {profile.flag}
          </text>
          <text className="map-country__label" x={playerX} y={playerY + 56} textAnchor="middle">
            {profile.name}
          </text>
        </g>
        {COUNTRIES.map((def) => {
          const c = countries[def.id];
          const { fill, ring } = countryStatus(def.id);
          const r = 22 + Math.sqrt(def.baseStrength) * 1.3;
          return (
            <g key={def.id} className="map-country" onClick={() => onPick(def.id)}>
              <circle cx={def.mapX} cy={def.mapY} r={r} fill={fill} stroke="#10131a" strokeWidth="3" />
              {c?.controlled && (
                <text className="map-country__label" x={def.mapX} y={def.mapY + 6} textAnchor="middle" style={{ fontSize: 18 }}>
                  🏳
                </text>
              )}
              {ring === 'war' && (
                <circle cx={def.mapX} cy={def.mapY} r={r + 6} fill="none" stroke="#d81f2a" strokeWidth="4" strokeDasharray="8 5" />
              )}
              {ring === 'controlled' && (
                <circle cx={def.mapX} cy={def.mapY} r={r + 6} fill="none" stroke="#1e56c8" strokeWidth="4" />
              )}
              {c?.warWith && ring !== 'war' && (
                <circle cx={def.mapX} cy={def.mapY} r={r + 10} fill="none" stroke="#d81f2a" strokeWidth="3" strokeDasharray="4 6" />
              )}
              {c?.sanctionedByPlayer && (
                <text className="map-country__label" x={def.mapX + r - 2} y={def.mapY - r} textAnchor="middle">
                  ⛔
                </text>
              )}
              {c?.sanctionsOnPlayer && (
                <text className="map-country__label" x={def.mapX - r + 2} y={def.mapY - r} textAnchor="middle">
                  🛑
                </text>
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
  const selected = useGameStore((s) => s.selectedCountry);
  const selectCountry = useGameStore((s) => s.selectCountry);
  const setTab = useGameStore((s) => s.setTab);
  const countries = useGameStore((s) => s.countries);
  const profile = useGameStore((s) => s.profile);

  const isPlayer = selected === 'player';
  const def = COUNTRIES.find((c) => c.id === selected);
  const c = def ? countries[def.id] : undefined;

  return (
    <Panel title="Карта мира" tag="государства" tone="blue">
      <WorldMap onPick={(id) => selectCountry(id)} />
      {isPlayer && (
        <div className="card" style={{ marginTop: 10 }}>
          <div className="card__head">
            <span className="card__icon">{profile.flag}</span>
            <div>
              <div className="card__name">{profile.name}</div>
              <div className="card__meta">Ваше государство · территория {profile.territory} тыс км²</div>
            </div>
          </div>
          <button type="button" className="btn btn--blue btn--sm btn--full" style={{ marginTop: 8 }} onClick={() => setTab('country')}>
            Открыть профиль страны
          </button>
        </div>
      )}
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
            Население: {def.population} млн · Территория: {def.territory} тыс км²
          </div>
          <div className="card__meta">
            Экономика (дань): {def.tribute} ₽/с · Военная мощь: {Math.round(c.strength)}
          </div>
          <div className="card__row">
            {c.atWar && <span className="badge badge--war">ВОЙНА</span>}
            {c.ally && <span className="badge badge--ally">СОЮЗ</span>}
            {c.treaty && <span className="badge badge--trade">ДОГОВОР</span>}
            {c.controlled && <span className="badge badge--controlled">ДАННИК</span>}
            <span className={`attitude-tag ${attitudeLabel(c.attitude).cls}`}>{attitudeLabel(c.attitude).text}</span>
          </div>
          <button type="button" className="btn btn--sky btn--sm btn--full" style={{ marginTop: 8 }} onClick={() => setTab('diplomacy')}>
            🤝 Открыть дипломатию
          </button>
        </div>
      )}
      <div className="hint" style={{ marginTop: 8 }}>
        Нажмите на государство, чтобы осмотреть его. Цвета: голубой/жёлтый — нейтралитет,
        зелёный — союз, красный — война, синий — под контролем.
      </div>
    </Panel>
  );
}
