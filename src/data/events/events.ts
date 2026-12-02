import type { EventDef } from '@/types/game';

export const EVENTS: EventDef[] = [
  {
    id: 'protests',
    title: 'Уличные протесты',
    icon: '🔥',
    text: 'В столице начались протесты. Толпа требует перемен.',
    choices: [
      {
        label: 'Ввести полицию',
        hint: 'Стабильность +8, поддержка −10',
        effects: { stability: 8, support: -10 },
      },
      {
        label: 'Пойти на уступки',
        hint: 'Деньги −300, поддержка +12',
        effects: { money: -300, support: 12 },
      },
      {
        label: 'Игнорировать',
        hint: 'Стабильность −6, поддержка −4',
        effects: { stability: -6, support: -4 },
      },
    ],
  },
  {
    id: 'aidRequest',
    title: 'Просьба о помощи',
    icon: '🤲',
    text: 'Соседи просят гуманитарную помощь после стихии.',
    choices: [
      {
        label: 'Отправить помощь',
        hint: 'Деньги −250, отношение со всеми +8',
        effects: { money: -250, attitudeAll: 8 },
      },
      {
        label: 'Отказать',
        hint: 'Отношение со всеми −6, влияние +40',
        effects: { attitudeAll: -6, influence: 40 },
      },
    ],
  },
  {
    id: 'armsDeal',
    title: 'Военная сделка',
    icon: '🚚',
    text: 'Иностранный посредник предлагает партию вооружений.',
    choices: [
      {
        label: 'Купить партию',
        hint: 'Деньги −500, материалы +120',
        effects: { money: -500, materiel: 120 },
      },
      {
        label: 'Продать со складов',
        hint: 'Материалы −60, деньги +800',
        effects: { materiel: -60, money: 800 },
      },
      {
        label: 'Отказаться',
        hint: 'Без последствий',
        effects: {},
      },
    ],
  },
  {
    id: 'corruption',
    title: 'Коррупционный скандал',
    icon: '🕵️',
    text: 'Журналисты вскрыли хищения в министерстве.',
    choices: [
      {
        label: 'Публичные чистки',
        hint: 'Поддержка +10, влияние −80',
        effects: { support: 10, influence: -80 },
      },
      {
        label: 'Замять дело',
        hint: 'Стабильность −5, деньги +200',
        effects: { stability: -5, money: 200 },
      },
    ],
  },
  {
    id: 'borderIncident',
    title: 'Инцидент на границе',
    icon: '🚧',
    text: 'Пограничный конфликт с одной из соседних стран.',
    choices: [
      {
        label: 'Ответить силой',
        hint: 'Потеря 2 юнитов, сила всех стран −5%, поддержка +5',
        effects: { loseUnits: 2, strengthAll: -5, support: 5 },
      },
      {
        label: 'Дипломатическая нота',
        hint: 'Влияние −60, отношение со всеми +4',
        effects: { influence: -60, attitudeAll: 4 },
      },
    ],
  },
  {
    id: 'economicBoom',
    title: 'Экономический подъём',
    icon: '📈',
    text: 'Неожиданный рост торговли наполняет казну.',
    choices: [
      {
        label: 'Взять в казну',
        hint: 'Деньги +600',
        effects: { money: 600 },
      },
      {
        label: 'Раздать населению',
        hint: 'Деньги +200, поддержка +14',
        effects: { money: 200, support: 14 },
      },
    ],
  },
  {
    id: 'electionRumor',
    title: 'Слухи о фальсификациях',
    icon: '🗳️',
    text: 'Оппозиция обвиняет вас в манипуляциях с выборами.',
    choices: [
      {
        label: 'Прозрачный пересчёт',
        hint: 'Поддержка +8, стабильность +5',
        effects: { support: 8, stability: 5 },
      },
      {
        label: 'Давление на СМИ',
        hint: 'Поддержка −8, стабильность +10',
        effects: { support: -8, stability: 10 },
      },
    ],
  },
  {
    id: 'summit',
    title: 'Международный саммит',
    icon: '🌍',
    text: 'Страны приглашают вас на саммит по безопасности.',
    choices: [
      {
        label: 'Участвовать',
        hint: 'Влияние −100, отношение со всеми +10',
        effects: { influence: -100, attitudeAll: 10 },
      },
      {
        label: 'Бойкотировать',
        hint: 'Отношение со всеми −5, поддержка +5',
        effects: { attitudeAll: -5, support: 5 },
      },
    ],
  },
  {
    id: 'tradeMission',
    title: 'Торговая миссия',
    icon: '🛳️',
    text: 'Иностранные партнёры предлагают крупный контракт.',
    choices: [
      {
        label: 'Подписать контракт',
        hint: 'Деньги +700, материалы −30',
        effects: { money: 700, materiel: -30 },
      },
      {
        label: 'Отказаться',
        hint: 'Влияние +50',
        effects: { influence: 50 },
      },
    ],
  },
  {
    id: 'spyScandal',
    title: 'Шпионский скандал',
    icon: '🕵️',
    text: 'Пойманы иностранные агенты на военных объектах.',
    choices: [
      {
        label: 'Выслать дипломатов',
        hint: 'Отношение со всеми −8, стабильность +6',
        effects: { attitudeAll: -8, stability: 6 },
      },
      {
        label: 'Замять тихо',
        hint: 'Стабильность −8, влияние +60',
        effects: { stability: -8, influence: 60 },
      },
    ],
  },
  {
    id: 'materielSurplus',
    title: 'Излишки производства',
    icon: '📦',
    text: 'Заводы перевыполнили план по материалам.',
    choices: [
      {
        label: 'На склады армии',
        hint: 'Материалы +100',
        effects: { materiel: 100 },
      },
      {
        label: 'Продать на экспорт',
        hint: 'Материалы −40, деньги +450, отношение −3',
        effects: { materiel: -40, money: 450, attitudeAll: -3 },
      },
    ],
  },
  {
    id: 'economicCrisis',
    title: 'Экономический кризис',
    icon: '📉',
    text: 'Мировой рынок обвалился. Экспорт падает, бюджет теряет деньги.',
    choices: [
      {
        label: 'Влить резервы в экономику',
        hint: 'Деньги −800, поддержка +6',
        effects: { money: -800, support: 6 },
      },
      {
        label: 'Жёсткая экономия',
        hint: 'Деньги −100, поддержка −10, стабильность −6',
        effects: { money: -100, support: -10, stability: -6 },
      },
    ],
  },
  {
    id: 'industryBoom',
    title: 'Рост промышленности',
    icon: '📈',
    text: 'Новые заказы загружают заводы: промышленность наращивает выпуск.',
    choices: [
      {
        label: 'Расширять производство',
        hint: 'Материалы +150, прогресс промышленности +2',
        effects: { materiel: 150, industryProgress: 2 },
      },
      {
        label: 'Продавать излишки',
        hint: 'Деньги +700, материалы −50',
        effects: { money: 700, materiel: -50 },
      },
    ],
  },
  {
    id: 'diplomaticVisit',
    title: 'Дипломатический визит',
    icon: '✈️',
    text: 'Иностранные делегации приезжают с официальным визитом.',
    choices: [
      {
        label: 'Пышный приём',
        hint: 'Деньги −300, отношение со всеми +10',
        effects: { money: -300, attitudeAll: 10 },
      },
      {
        label: 'Рабочие переговоры',
        hint: 'Влияние +60, отношение со всеми +4',
        effects: { influence: 60, attitudeAll: 4 },
      },
    ],
  },
  {
    id: 'treatySigning',
    title: 'Подписание договора',
    icon: '📜',
    text: 'Партнёры предлагают широкий пакет соглашений о сотрудничестве.',
    choices: [
      {
        label: 'Подписать пакет',
        hint: 'Отношение со всеми +8, деньги +300',
        effects: { attitudeAll: 8, money: 300 },
      },
      {
        label: 'Требовать уступки',
        hint: 'Деньги +600, отношение со всеми −8',
        effects: { money: 600, attitudeAll: -8 },
      },
    ],
  },
  {
    id: 'generalStrike',
    title: 'Всеобщая забастовка',
    icon: '🪧',
    text: 'Профсоюзы остановили заводы и транспорт. Экономика теряет деньги каждый час.',
    choices: [
      {
        label: 'Повысить зарплаты',
        hint: 'Деньги −500, поддержка +12, стабильность +6',
        effects: { money: -500, support: 12, stability: 6 },
      },
      {
        label: 'Дождаться конца забастовки',
        hint: 'Деньги −200, поддержка −8, мораль −6',
        effects: { money: -200, support: -8, morale: -6 },
      },
    ],
  },
  {
    id: 'techDiscovery',
    title: 'Технологическое открытие',
    icon: '💡',
    text: 'Учёные лабораторий совершили прорыв, полезный для всей страны.',
    choices: [
      {
        label: 'Внедрить в промышленность',
        hint: 'Деньги +500, материалы +80',
        effects: { money: 500, materiel: 80 },
      },
      {
        label: 'Опубликовать открыто',
        hint: 'Очки науки +60, отношение со всеми +5',
        effects: { research: 60, attitudeAll: 5 },
      },
    ],
  },
  {
    id: 'borderConflict',
    title: 'Пограничный конфликт',
    icon: '🚨',
    text: 'Соседи провоцируют стычки на границе. Пограничники просят подкрепления.',
    choices: [
      {
        label: 'Усилить границу',
        hint: 'Материалы −80, стабильность +6',
        effects: { materiel: -80, stability: 6 },
      },
      {
        label: 'Смириться с провокациями',
        hint: 'Потеря техники, стабильность −8',
        effects: { loseUnits: 1, stability: -8 },
      },
    ],
  },
];

export const EVENT_MAP: Record<string, EventDef> = Object.fromEntries(
  EVENTS.map((e) => [e.id, e]),
);
