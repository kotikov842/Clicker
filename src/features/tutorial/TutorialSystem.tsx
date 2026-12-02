import { useEffect, useRef, useState } from 'react';
import { TOTAL_TUTORIAL_STAGES, useShellStore } from '@/store/useShellStore';
import { useGameStore } from '@/store/useGameStore';

interface TutorialStageDef {
  stage: number;
  title: string;
  text: string;
  target: string | null;
  tab?: string;
  doneText?: string;
  condition: 'none' | 'clicks' | 'building' | 'mapSelect' | 'save';
  clicksNeeded?: number;
}

export const TUTORIAL_STAGES: TutorialStageDef[] = [
  {
    stage: 1,
    title: 'Знакомство с государством',
    text: 'Перед вами ваша страна: название, флаг и ключевые ресурсы. Следите за ними в верхней панели — от них зависит всё правление.',
    target: '.topbar',
    tab: 'country',
    condition: 'none',
  },
  {
    stage: 2,
    title: 'Государственный бюджет',
    text: 'Деньги, влияние, материалы и наука поступают в казну каждый день. Дефицит — когда расходы превышают доходы: казна тает, стабильность падает.',
    target: '.resbar',
    condition: 'none',
  },
  {
    stage: 3,
    title: 'Кликер власти',
    text: 'Нажмите кнопку «КЛИК» 5 раз — каждое нажатие приносит государству деньги и влияние.',
    target: '[data-tut="click-btn"]',
    tab: 'clicker',
    condition: 'clicks',
    clicksNeeded: 5,
    doneText: 'Казна пополняется! Отлично.',
  },
  {
    stage: 4,
    title: 'Экономика',
    text: 'Постройте первое предприятие в разделе «Экономика». Оно будет приносить доход автоматически, даже когда вы не кликаете.',
    target: '[data-tut="building-card"]',
    tab: 'economy',
    condition: 'building',
    doneText: 'Предприятие построено — доход идёт сам!',
  },
  {
    stage: 5,
    title: 'Армия',
    text: 'В разделе «Армия» покупайте вооружение и технику. Каждая единица усиливает армию, но требует содержания — следите за расходами.',
    target: '[data-tut="army-panel"]',
    tab: 'military',
    condition: 'none',
  },
  {
    stage: 6,
    title: 'Дипломатия',
    text: 'В разделе «Дипломатия» видно отношение стран к вам. Заключайте соглашения, дарите подарки, но не забывайте о силах соседей.',
    target: '[data-tut="diplomacy-panel"]',
    tab: 'diplomacy',
    condition: 'none',
  },
  {
    stage: 7,
    title: 'Мировая карта',
    text: 'На карте выберите любую страну и изучите её мощь и отношение. Здесь же объявляют войну и заключают мир.',
    target: '[data-tut="map-panel"]',
    tab: 'map',
    condition: 'mapSelect',
    doneText: 'Страна выбрана — так вы изучаете обстановку.',
  },
  {
    stage: 8,
    title: 'Сохранение',
    text: 'Откройте раздел «Настройки» и нажмите «Сохранить сейчас» — прогресс надёжно фиксируется. Автосохранение тоже работает.',
    target: '[data-tut="save-btn"]',
    tab: 'settings',
    condition: 'save',
    doneText: 'Игра сохранена. Вы готовы править государством!',
  },
];

export function TutorialSystem() {
  const stage = useShellStore((s) => s.tutorialStage);
  const advance = useShellStore((s) => s.advanceTutorial);
  const skip = useShellStore((s) => s.skipTutorial);
  const setTab = useGameStore((s) => s.setTab);
  const totalClicks = useGameStore((s) => s.totalClicks);
  const buildings = useGameStore((s) => s.buildings);
  const savesCount = useGameStore((s) => s.savesCount);
  const selectedCountry = useGameStore((s) => s.selectedCountry);
  const tab = useGameStore((s) => s.tab);

  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);
  const startClicks = useRef(0);
  const startSaves = useRef(0);

  const def = TUTORIAL_STAGES.find((d) => d.stage === stage);

  useEffect(() => {
    if (!def) return;
    startClicks.current = useGameStore.getState().totalClicks;
    startSaves.current = useGameStore.getState().savesCount;
    if (def.tab && useGameStore.getState().tab !== def.tab) setTab(def.tab);
  }, [def, setTab]);

  useEffect(() => {
    if (!def?.target) {
      setTargetRect(null);
      return;
    }
    function update() {
      const el = def?.target ? document.querySelector(def.target) : null;
      setTargetRect(el ? el.getBoundingClientRect() : null);
    }
    update();
    const timer = window.setInterval(update, 350);
    window.addEventListener('resize', update);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', update);
    };
  }, [def]);

  if (!def) return null;

  let done = true;
  if (def.condition === 'clicks') {
    done = totalClicks >= startClicks.current + (def.clicksNeeded ?? 1);
  } else if (def.condition === 'building') {
    done = Object.values(buildings).reduce((s, v) => s + (v > 0 ? 1 : 0), 0) >= 1;
  } else if (def.condition === 'mapSelect') {
    done = selectedCountry !== null;
  } else if (def.condition === 'save') {
    done = savesCount > startSaves.current;
  }

  const pad = 6;
  const hole = targetRect
    ? {
        left: targetRect.left - pad,
        top: targetRect.top - pad,
        width: targetRect.width + pad * 2,
        height: targetRect.height + pad * 2,
      }
    : null;

  return (
    <div className="tutorial" data-tut-stage={def.stage}>
      {hole && (
        <div
          className="tutorial__spotlight"
          style={{ left: hole.left, top: hole.top, width: hole.width, height: hole.height }}
        />
      )}

      <div className="tutorial__card">
        <div className="tutorial__step">
          Шаг {def.stage} из {TOTAL_TUTORIAL_STAGES}
        </div>
        <h3 className="tutorial__title">{def.title}</h3>
        <p className="tutorial__text">{done && def.doneText ? def.doneText : def.text}</p>
        {def.condition === 'clicks' && !done && (
          <p className="tutorial__progress">
            Кликов сделано: {Math.max(0, totalClicks - startClicks.current)} / {def.clicksNeeded}
          </p>
        )}
        {def.condition === 'building' && !done && <p className="tutorial__progress">Построено предприятий: 0 / 1</p>}
        {def.condition === 'mapSelect' && !done && <p className="tutorial__progress">Выберите страну на карте мира</p>}
        {def.condition === 'save' && !done && <p className="tutorial__progress">Нажмите «Сохранить сейчас» в настройках</p>}
        <div className="tutorial__actions">
          <button type="button" className="btn btn--sm" onClick={skip}>
            Пропустить обучение
          </button>
          <button
            type="button"
            className={`btn btn--green ${done ? '' : 'btn--disabled'}`}
            disabled={!done}
            onClick={() => {
              if (done) advance();
            }}
          >
            {done ? (def.stage === TOTAL_TUTORIAL_STAGES ? 'Готово ✔' : 'Далее →') : 'Выполните действие…'}
          </button>
        </div>
      </div>

      {tab !== def.tab && def.tab && (
        <div className="tutorial__navhint">
          Откройте раздел «{def.tab === 'clicker' ? 'Главная' : def.tab === 'economy' ? 'Экономика' : def.tab === 'military' ? 'Армия' : def.tab === 'diplomacy' ? 'Дипломатия' : def.tab === 'map' ? 'Карта' : 'Настройки'}»
        </div>
      )}
    </div>
  );
}
