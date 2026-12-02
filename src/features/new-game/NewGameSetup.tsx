import { useState } from 'react';
import { useShellStore } from '@/store/useShellStore';
import { useGameStore } from '@/store/useGameStore';
import { sfx } from '@/services/sound';
import { COUNTRY_MAP } from '@/data/countries/countries';
import {
  DEFAULT_DIFFICULTY_ID,
  DEFAULT_SCENARIO_ID,
  DEFAULT_SPEED_ID,
  DIFFICULTIES,
  SCENARIOS,
  SPEEDS,
} from '@/data/balance/newGame';
import { getMapRegions } from '@/data/countries/rpMap';

export function NewGameSetup() {
  const setPhase = useShellStore((s) => s.setPhase);
  const selectedId = useShellStore((s) => s.selectedMapCountry);
  const tutorialDone = useShellStore((s) => s.tutorialDone);
  const startTutorial = useShellStore((s) => s.startTutorial);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const region = getMapRegions().find((r) => r.id === selectedId);
  const def = selectedId ? COUNTRY_MAP[selectedId] : undefined;

  const [stateName, setStateName] = useState(def?.name ?? '');
  const [scenarioId, setScenarioId] = useState(DEFAULT_SCENARIO_ID);
  const [difficultyId, setDifficultyId] = useState(DEFAULT_DIFFICULTY_ID);
  const [speedId, setSpeedId] = useState(DEFAULT_SPEED_ID);

  if (!def) {
    return (
      <div className="new-game">
        <div className="new-game__panel">
          <h2>Государство не выбрано</h2>
          <p className="hint">Вернитесь к карте и выберите государство.</p>
          <button type="button" className="btn btn--blue" onClick={() => setPhase('selection')}>
            ← К выбору страны
          </button>
        </div>
      </div>
    );
  }

  function begin() {
    startNewGame({
      countryId: def!.id,
      stateName,
      scenarioId,
      difficultyId,
      speedId,
    });
    if (!tutorialDone) {
      startTutorial();
    }
    setPhase('game');
  }

  return (
    <div className="new-game">
      <header className="country-select__topbar">
        <button type="button" className="btn btn--sm" onClick={() => { sfx('open'); setPhase('selection'); }}>
          ← К карте
        </button>
        <h2 className="country-select__title">⚙ НАСТРОЙКА НОВОЙ ИГРЫ</h2>
        <span />
      </header>

      <div className="new-game__panel">
        <section className="new-game__section">
          <h3 className="new-game__heading">{def.flagEmoji ?? '🏳'} Государство: {def.name}</h3>
          <label className="new-game__label" htmlFor="state-name">Название вашего государства</label>
          <input
            id="state-name"
            className="new-game__input"
            value={stateName}
            maxLength={40}
            placeholder={def.name}
            onChange={(e) => setStateName(e.target.value)}
          />
          <p className="hint">
            Территория {def.territory} тыс. км² · население {def.population} млн.
            Это данные государства с карты РПДПГ.
          </p>
        </section>

        <section className="new-game__section">
          <h3 className="new-game__heading">📜 Сценарий</h3>
          <div className="new-game__cards">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                className={`ng-card${scenarioId === sc.id ? ' ng-card--sel' : ''}`}
                onClick={() => { setScenarioId(sc.id); sfx('click'); }}
              >
                <span className="ng-card__icon">{sc.icon}</span>
                <span className="ng-card__name">{sc.name}</span>
                <span className="ng-card__desc">{sc.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="new-game__section">
          <h3 className="new-game__heading">🎖 Сложность</h3>
          <div className="new-game__cards new-game__cards--row">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                className={`ng-card${difficultyId === d.id ? ' ng-card--sel' : ''}`}
                onClick={() => { setDifficultyId(d.id); sfx('click'); }}
              >
                <span className="ng-card__icon">{d.icon}</span>
                <span className="ng-card__name">{d.name}</span>
                <span className="ng-card__desc">{d.description}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="new-game__section">
          <h3 className="new-game__heading">⏱ Скорость игрового времени</h3>
          <div className="new-game__cards new-game__cards--row">
            {SPEEDS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                className={`ng-card${speedId === sp.id ? ' ng-card--sel' : ''}`}
                onClick={() => { setSpeedId(sp.id); sfx('click'); }}
              >
                <span className="ng-card__icon">{sp.icon}</span>
                <span className="ng-card__name">{sp.name}</span>
                <span className="ng-card__desc">{sp.description}</span>
              </button>
            ))}
          </div>
        </section>

        <div className="new-game__actions">
          <button type="button" className="btn btn--green new-game__start" onClick={begin}>
            🚀 НАЧАТЬ ИГРУ
          </button>
          <p className="hint">
            Все параметры влияют на начальное состояние партии и скорость развития ИИ государств.
          </p>
        </div>
      </div>
    </div>
  );
}
