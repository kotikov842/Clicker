import { COUNTRIES } from '@/data/countries/countries';
import { formatNumber, formatTime } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { attitudeLabel } from '@/features/world-map/WorldMap';
import { Panel } from '@/components/ui';

const KIND_LABEL: Record<string, string> = {
  war: 'ВОЙНА',
  alliance: 'СОЮЗ',
  politics: 'ПОЛИТИКА',
  economy: 'ЭКОНОМИКА',
  territory: 'ТЕРРИТОРИЯ',
  discovery: 'ОТКРЫТИЕ',
  sanctions: 'САНКЦИИ',
};

export function WorldPanel() {
  const news = useGameStore((s) => s.news);
  const countries = useGameStore((s) => s.countries);
  const profile = useGameStore((s) => s.profile);
  const selectCountry = useGameStore((s) => s.selectCountry);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <Panel title="Лента мировых новостей" tag="весь мир" tone="red">
        {news.length === 0 ? (
          <div className="hint">
            Пока тихо. Мир проснётся: государства развиваются, заключают союзы и затевают конфликты.
          </div>
        ) : (
          <div className="news-feed">
            {news.map((n) => (
              <div key={n.id} className={`news-item news-item--${n.kind}`}>
                <span className="news-item__kind">{KIND_LABEL[n.kind] ?? n.kind}</span>
                <span className="news-item__text">{n.text}</span>
                <span className="news-item__time">{formatTime((Date.now() - n.time) / 1000)} назад</span>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Состояние мира" tag="ИИ государств" tone="blue">
        <div className="hint" style={{ marginBottom: 10 }}>
          Другие государства развиваются самостоятельно: растёт их уровень развития, армия и отношение к вам.
        </div>
        <div className="card-grid">
          {COUNTRIES.map((def) => {
            const c = countries[def.id];
            if (!c || c.controlled) return null;
            const att = attitudeLabel(c.attitude);
            return (
              <div key={def.id} className="card">
                <div
                  className="card__head"
                  style={{ cursor: 'pointer' }}
                  onClick={() => selectCountry(def.id)}
                >
                  <span className="card__icon" style={{ background: def.color }} />
                  <div style={{ flex: 1 }}>
                    <div className="card__name">{def.name}</div>
                    <span className={`attitude-tag ${att.cls}`}>{att.text}</span>
                  </div>
                </div>
                <div className="card__row">
                  {c.warWith && <span className="badge badge--war">ВОЙНА С {COUNTRIES.find((x) => x.id === c.warWith)?.name ?? '—'}</span>}
                  {c.atWar && <span className="badge badge--war">ВОЙНА С ВАМИ</span>}
                  {c.sanctionsOnPlayer && <span className="badge badge--sanctions">САНКЦИИ ПРОТИВ ВАС</span>}
                  {c.sanctionedByPlayer && <span className="badge badge--sanctions">ПОД САНКЦИЯМИ {profile.flag}</span>}
                </div>
                <div className="card__meta">Развитие: {Math.round(c.aiLevel)} · Сила: {formatNumber(c.strength)}</div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
