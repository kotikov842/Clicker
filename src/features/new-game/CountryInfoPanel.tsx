import type { CountryDef } from '@/types/game';
import type { MapRegionDef } from '@/data/countries/rpMap';
import { formatNumber } from '@/services/format';

interface Props {
  region: MapRegionDef;
  country: CountryDef;
  onClose: () => void;
  onChoose: () => void;
}

function unknown(v: string | number | undefined): string {
  if (v === undefined || v === null || v === '') return 'не указано';
  return String(v);
}

export function CountryInfoPanel({ region, country, onClose, onChoose }: Props) {
  return (
    <aside className="country-panel" role="dialog" aria-label={`Государство ${region.name}`}>
      <div className="country-panel__head">
        <div
          className="country-panel__flag"
          style={{ background: `linear-gradient(180deg, ${region.flagColors[0]}, ${region.flagColors[1] ?? region.flagColors[0]})` }}
        >
          {region.flag}
        </div>
        <div>
          <h3 className="country-panel__name">{region.name}</h3>
          <span className="country-panel__desc">{country.description}</span>
        </div>
        <button type="button" className="country-panel__close" onClick={onClose} aria-label="Закрыть">
          ✕
        </button>
      </div>

      <div className="country-panel__grid">
        <div className="cp-field"><span>Территория</span><b>{formatNumber(country.territory)} тыс. км²</b></div>
        <div className="cp-field"><span>Население</span><b>{formatNumber(country.population)} млн</b></div>
        <div className="cp-field"><span>Столица</span><b>{unknown(country.capital)}</b></div>
        <div className="cp-field"><span>Государственное устройство</span><b>{unknown(country.governmentForm)}</b></div>
        <div className="cp-field"><span>Экономика</span><b>{unknown(country.economyType)}</b></div>
        <div className="cp-field"><span>ВВП</span><b>{country.gdp !== undefined ? formatNumber(country.gdp) : 'не указано'}</b></div>
        <div className="cp-field"><span>Бюджет</span><b>{country.budget !== undefined ? formatNumber(country.budget) : 'не указано'}</b></div>
        <div className="cp-field"><span>Промышленность</span><b>не указано</b></div>
        <div className="cp-field"><span>Военная мощь (тест.)</span><b>{country.baseStrength}</b></div>
        <div className="cp-field cp-field--wide">
          <span>Политическая ситуация</span>
          <b>{country.personality === 'aggressive' ? 'Напряжённая: руководство склонно к силовым решениям (тестовая оценка).' : country.personality === 'friendly' ? 'Доброжелательная: открыто к сотрудничеству (тестовая оценка).' : 'Сдержанная: нейтральный курс (тестовая оценка).'}</b>
        </div>
      </div>

      <div className="country-panel__actions">
        <button type="button" className="btn country-panel__choose" onClick={onChoose}>
          ✔ ВЫБРАТЬ ЭТО ГОСУДАРСТВО
        </button>
        <button type="button" className="btn country-panel__back" onClick={onClose}>
          ← Вернуться к карте
        </button>
      </div>
    </aside>
  );
}
