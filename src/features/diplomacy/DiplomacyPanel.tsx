import { COUNTRIES, COUNTRY_MAP } from '@/data/countries/countries';
import { BALANCE } from '@/data/balance/gameplay';
import { canForcePeace, peaceCost } from '@/services/war';
import { formatNumber } from '@/services/format';
import { useGameStore } from '@/store/useGameStore';
import { attitudeLabel } from '@/features/world-map/WorldMap';
import { Bar, Panel } from '@/components/ui';

export function DiplomacyPanel() {
  const countries = useGameStore((s) => s.countries);
  const resources = useGameStore((s) => s.resources);
  const selectedCountry = useGameStore((s) => s.selectedCountry);
  const giftCountry = useGameStore((s) => s.giftCountry);
  const makeTradeDeal = useGameStore((s) => s.makeTradeDeal);
  const makeTreaty = useGameStore((s) => s.makeTreaty);
  const makeAlliance = useGameStore((s) => s.makeAlliance);
  const breakRelations = useGameStore((s) => s.breakRelations);
  const threatenCountry = useGameStore((s) => s.threatenCountry);
  const releaseCountry = useGameStore((s) => s.releaseCountry);
  const offerPeace = useGameStore((s) => s.offerPeace);
  const imposeSanctions = useGameStore((s) => s.imposeSanctions);
  const liftOwnSanctions = useGameStore((s) => s.liftOwnSanctions);

  const openId = selectedCountry;

  return (
    <div data-tut="diplomacy-panel">
    <Panel title="Дипломатия" tag="отношения" tone="yellow">
      <div className="hint" style={{ marginBottom: 10 }}>
        Отношение (−100…100) открывает сделки ({BALANCE.tradeDealAttitudeMin}), договоры о
        сотрудничестве ({BALANCE.treatyAttitudeMin}) и союзы ({BALANCE.allyAttitudeMin}).
        Договор даёт постоянный доход. Разрыв отношений сбрасывает все договорённости.
      </div>
      <div className="card-grid">
        {COUNTRIES.map((def) => {
          const c = countries[def.id];
          if (!c) return null;
          const att = attitudeLabel(c.attitude);
          const open = openId === def.id;
          const cooldown = (action: string) => Math.ceil(c.cooldowns[action] ?? 0);
          const peace = peaceCost(c.strength, c.baseStrength);
          const forced = canForcePeace(c.strength, c.baseStrength);
          const hasRelations = c.ally || c.tradeDeal || c.treaty;
          return (
            <div key={def.id} className="card">
              <div className="card__head" style={{ cursor: 'pointer' }}>
                <span className="card__icon" style={{ background: def.color }} />
                <div style={{ flex: 1 }}>
                  <div className="card__name">{def.name}</div>
                  <span className={`attitude-tag ${att.cls}`}>{att.text}</span>
                </div>
              </div>
              <div className="card__row">
                {c.atWar && <span className="badge badge--war">ВОЙНА</span>}
                {c.ally && <span className="badge badge--ally">СОЮЗ</span>}
                {c.treaty && <span className="badge badge--trade">ДОГОВОР</span>}
                {c.tradeDeal && !c.treaty && <span className="badge badge--trade">ТОРГОВЛЯ</span>}
                {c.controlled && <span className="badge badge--controlled">ДАННИК</span>}
                {c.sanctionedByPlayer && <span className="badge badge--sanctions">САНКЦИИ ОТ ВАС</span>}
                {c.sanctionsOnPlayer && <span className="badge badge--sanctions">САНКЦИИ ПРОТИВ ВАС</span>}
                {c.warWith && <span className="badge badge--war">ВОЙНА С {COUNTRY_MAP[c.warWith]?.name ?? '—'}</span>}
                <span className="card__meta">Сила: {formatNumber(c.strength)}</span>
              </div>
              {c.atWar && (
                <div>
                  <div className="card__meta">Захват: {Math.round(c.captureProgress)}%</div>
                  <Bar value={c.captureProgress} max={100} color="red" />
                </div>
              )}
              {open && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button type="button" className="btn btn--green btn--sm" disabled={c.controlled || cooldown('gift') > 0 || resources.money < BALANCE.giftCostMoney} onClick={() => giftCountry(def.id)}>
                    🎁 Помощь деньгами ({formatNumber(BALANCE.giftCostMoney)} ₽){cooldown('gift') > 0 ? ` — ${cooldown('gift')} с` : ''}
                  </button>
                  <button type="button" className="btn btn--sky btn--sm" disabled={c.controlled || c.tradeDeal || c.treaty || c.atWar || c.attitude < BALANCE.tradeDealAttitudeMin || cooldown('trade') > 0 || resources.influence < BALANCE.tradeDealCostInfluence} onClick={() => makeTradeDeal(def.id)}>
                    📦 Торговая сделка ({BALANCE.tradeDealCostInfluence} ✦){cooldown('trade') > 0 ? ` — ${cooldown('trade')} с` : ''}
                  </button>
                  <button type="button" className="btn btn--blue btn--sm" disabled={c.controlled || c.treaty || c.atWar || c.attitude < BALANCE.treatyAttitudeMin || cooldown('treaty') > 0 || resources.influence < BALANCE.treatyCostInfluence} onClick={() => makeTreaty(def.id)}>
                    🤝 Договор о сотрудничестве ({BALANCE.treatyCostInfluence} ✦){cooldown('treaty') > 0 ? ` — ${cooldown('treaty')} с` : ''}
                  </button>
                  <button type="button" className="btn btn--sm" disabled={c.controlled || c.ally || c.atWar || c.attitude < BALANCE.allyAttitudeMin || cooldown('ally') > 0 || resources.influence < BALANCE.allianceCostInfluence} onClick={() => makeAlliance(def.id)}>
                    🛡 Военный союз ({BALANCE.allianceCostInfluence} ✦){cooldown('ally') > 0 ? ` — ${cooldown('ally')} с` : ''}
                  </button>
                  <button type="button" className="btn btn--yellow btn--sm" disabled={c.controlled || cooldown('threat') > 0 || resources.influence < BALANCE.threatenCostInfluence} onClick={() => threatenCountry(def.id)}>
                    😠 Угрожать ({BALANCE.threatenCostInfluence} ✦){cooldown('threat') > 0 ? ` — ${cooldown('threat')} с` : ''}
                  </button>
                  {c.atWar && (
                    <button
                      type="button"
                      className="btn btn--sm"
                      disabled={!forced && resources.money < peace}
                      onClick={() => offerPeace(def.id)}
                    >
                      ⚲ Предложить мир ({formatNumber(peace)} ₽)
                    </button>
                  )}
                  {hasRelations && !c.atWar && (
                    <button type="button" className="btn btn--red btn--sm" onClick={() => breakRelations(def.id)}>
                      ✂ Разорвать отношения
                    </button>
                  )}
                  {!c.controlled && !c.sanctionedByPlayer && (
                    <button
                      type="button"
                      className="btn btn--red btn--sm"
                      disabled={resources.influence < BALANCE.playerSanctionCostInfluence}
                      onClick={() => imposeSanctions(def.id)}
                    >
                      ⛔ Ввести санкции ({BALANCE.playerSanctionCostInfluence} ✦)
                    </button>
                  )}
                  {c.sanctionedByPlayer && (
                    <button type="button" className="btn btn--sm" onClick={() => liftOwnSanctions(def.id)}>
                      🕊 Отменить санкции
                    </button>
                  )}
                  {c.controlled && (
                    <button type="button" className="btn btn--sm" onClick={() => releaseCountry(def.id)}>
                      🏳 Отпустить страну
                    </button>
                  )}
                </div>
              )}
              <button type="button" className="btn btn--ghost btn--sm btn--full" onClick={() => useGameStore.getState().selectCountry(open ? null : def.id)}>
                {open ? 'Свернуть' : 'Действия'}
              </button>
            </div>
          );
        })}
      </div>
    </Panel>
    </div>
  );
}
