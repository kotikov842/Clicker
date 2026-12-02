import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useShellStore } from '@/store/useShellStore';
import { sfx } from '@/services/sound';
import {
  MAP_VERSIONS,
  MAP_VIEW_H,
  MAP_VIEW_W,
  getMapRegions,
  regionsConfigJson,
  saveRegionOverride,
} from '@/data/countries/rpMap';
import { COUNTRY_MAP } from '@/data/countries/countries';
import { CountryInfoPanel } from './CountryInfoPanel';

const MIN_SCALE = 1;
const MAX_SCALE = 4;

interface Point {
  x: number;
  y: number;
}

export function CountrySelection() {
  const setPhase = useShellStore((s) => s.setPhase);
  const selectedId = useShellStore((s) => s.selectedMapCountry);
  const selectMapCountry = useShellStore((s) => s.selectMapCountry);
  const mapVersion = useShellStore((s) => s.menuSettings.mapVersion);
  const updateMenuSettings = useShellStore((s) => s.updateMenuSettings);

  const regions = useMemo(() => getMapRegions(), []);
  const viewportRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [editorMode, setEditorMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const dragState = useRef<{ id: number; last: Point } | null>(null);
  const pinchState = useRef<{ dist: number; scale: number } | null>(null);
  const pointers = useRef(new Map<number, Point>());
  const dragVertex = useRef<{ region: string; index: number } | null>(null);

  const selectedRegion = regions.find((r) => r.id === selectedId) ?? null;
  const selectedDef = selectedId ? COUNTRY_MAP[selectedId] : undefined;

  const mapSrc = (MAP_VERSIONS.find((m) => m.id === mapVersion) ?? MAP_VERSIONS[0]!).src;

  const clampOffset = useCallback((p: Point, s: number): Point => {
    const el = viewportRef.current;
    if (!el) return p;
    const maxX = (el.clientWidth * (s - 1)) / 2 + 40;
    const maxY = (el.clientHeight * (s - 1)) / 2 + 40;
    return {
      x: Math.max(-maxX, Math.min(maxX, p.x)),
      y: Math.max(-maxY, Math.min(maxY, p.y)),
    };
  }, []);

  const zoomAt = useCallback(
    (factor: number, center?: Point) => {
      setScale((prev) => {
        const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, prev * factor));
        if (next === prev) return prev;
        setOffset((o) => {
          if (!center) return clampOffset(o, next);
          const k = next / prev - 1;
          return clampOffset({ x: o.x - center.x * k, y: o.y - center.y * k }, next);
        });
        return next;
      });
    },
    [clampOffset],
  );

  const svgPoint = useCallback((clientX: number, clientY: number): Point | null => {
    const svg = innerRef.current?.querySelector('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * MAP_VIEW_W,
      y: ((clientY - rect.top) / rect.height) * MAP_VIEW_H,
    };
  }, []);

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      const rect = el!.getBoundingClientRect();
      const center = { x: e.clientX - rect.left - rect.width / 2, y: e.clientY - rect.top - rect.height / 2 };
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      zoomAt(factor, factor > 1 ? center : center);
    }
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  function onPointerDown(e: React.PointerEvent) {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinchState.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale };
      dragState.current = null;
      return;
    }
    dragState.current = { id: e.pointerId, last: { x: e.clientX, y: e.clientY } };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (pointers.current.has(e.pointerId)) {
      pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }
    if (pointers.current.size === 2 && pinchState.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinchState.current.dist > 0) {
        zoomAt(dist / pinchState.current.dist);
      }
      pinchState.current = { dist, scale };
      return;
    }
    const drag = dragState.current;
    if (!drag || drag.id !== e.pointerId) return;
    if (editorMode && dragVertex.current) {
      const p = svgPoint(e.clientX, e.clientY);
      if (p && selectedRegion) {
        const poly = selectedRegion.poly.map((v) => [...v] as number[]);
        const vi = dragVertex.current.index;
        const target = poly[vi];
        if (target) {
          target[0] = Math.max(0, Math.min(MAP_VIEW_W, Math.round(p.x * 10) / 10));
          target[1] = Math.max(0, Math.min(MAP_VIEW_H, Math.round(p.y * 10) / 10));
          saveRegionOverride(selectedRegion.id, { poly });
          selectedRegion.poly = poly;
        }
      }
      return;
    }
    const dx = e.clientX - drag.last.x;
    const dy = e.clientY - drag.last.y;
    drag.last = { x: e.clientX, y: e.clientY };
    setOffset((o) => clampOffset({ x: o.x + dx, y: o.y + dy }, scale));
  }

  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinchState.current = null;
    if (dragState.current?.id === e.pointerId) dragState.current = null;
    dragVertex.current = null;
  }

  function selectRegion(id: string) {
    if (dragState.current) return;
    sfx('click');
    selectMapCountry(id);
  }

  function copyConfig() {
    const json = regionsConfigJson();
    const done = () => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json).then(done).catch(() => done());
    } else {
      done();
    }
  }

  return (
    <div className="country-select">
      <header className="country-select__topbar">
        <button type="button" className="btn btn--sm" onClick={() => { sfx('open'); setPhase('menu'); }}>
          ← В меню
        </button>
        <h2 className="country-select__title">🗺 ВЫБОР ГОСУДАРСТВА</h2>
        <div className="country-select__mapversion">
          {MAP_VERSIONS.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`btn btn--sm ${mapVersion === m.id ? 'btn--blue' : ''}`}
              aria-pressed={mapVersion === m.id}
              onClick={() => { updateMenuSettings({ mapVersion: m.id }); sfx('click'); }}
            >
              {m.historical ? 'Старая' : 'Новая'}
            </button>
          ))}
        </div>
      </header>

      <div
        className="country-select__viewport"
        ref={viewportRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerLeave={onPointerUp}
      >
        <div
          ref={innerRef}
          className="country-select__world"
          style={{ transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
        >
          <img src={mapSrc} alt="Карта мира РПДПГ" className="country-select__mapimg" draggable={false} />
          <svg
            className="country-select__svg"
            viewBox={`0 0 ${MAP_VIEW_W} ${MAP_VIEW_H}`}
            preserveAspectRatio="none"
          >
            {regions.map((r) => {
              const def = COUNTRY_MAP[r.id];
              const color = def?.color ?? '#2f7de1';
              const isSel = r.id === selectedId;
              return (
                <polygon
                  key={r.id}
                  className={`cs-region${isSel ? ' cs-region--sel' : ''}`}
                  points={r.poly.map((p) => p.join(',')).join(' ')}
                  style={{ fill: color }}
                  onPointerDown={(e) => {
                    if (editorMode) {
                      selectRegion(r.id);
                      e.stopPropagation();
                    }
                  }}
                  onClick={() => !editorMode && selectRegion(r.id)}
                />
              );
            })}
            {regions.map((r) => (
              <text
                key={`label-${r.id}`}
                className="cs-region__label"
                x={r.labelX}
                y={r.labelY}
                textAnchor="middle"
                fontSize={2.1 / scale}
              >
                {r.flag} {r.name}
              </text>
            ))}
            {editorMode && selectedRegion && selectedRegion.poly.map((v, i) => (
              <circle
                key={`v-${i}`}
                className="cs-region__vertex"
                cx={v[0]}
                cy={v[1]}
                r={0.9}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  dragVertex.current = { region: selectedRegion.id, index: i };
                  selectRegion(selectedRegion.id);
                }}
              />
            ))}
          </svg>
        </div>

        <div className="country-select__controls">
          <button type="button" className="cs-zoom" onClick={() => zoomAt(1.3)}>＋</button>
          <button type="button" className="cs-zoom" onClick={() => zoomAt(1 / 1.3)}>－</button>
          <button
            type="button"
            className="cs-zoom"
            onClick={() => { setScale(1); setOffset({ x: 0, y: 0 }); }}
          >
            ⌂
          </button>
        </div>
      </div>

      <div className="country-select__bottom">
        <button
          type="button"
          className={`btn btn--sm ${editorMode ? 'btn--red' : ''}`}
          onClick={() => { setEditorMode(!editorMode); sfx('click'); }}
        >
          {editorMode ? '✎ Редактор областей: ВКЛ' : '✎ Редактор областей'}
        </button>
        {editorMode && (
          <>
            <button type="button" className="btn btn--sm btn--blue" onClick={copyConfig}>
              {copied ? '✔ Скопировано' : '⧉ Скопировать конфиг JSON'}
            </button>
            <p className="hint">
              Выберите государство, тяните его узлы для уточнения границ. Правки сохраняются
              локально и применяются к карте. Конфиг можно вставить в src/data/countries/rpMap.ts.
            </p>
          </>
        )}
        {!editorMode && (
          <p className="hint">
            Приближайте, перемещайте карту пальцем или мышью и нажмите на государство.
            Границы областей — приблизительные тестовые данные, их можно уточнить в редакторе.
          </p>
        )}
      </div>

      {selectedRegion && selectedDef && (
        <CountryInfoPanel
          region={selectedRegion}
          country={selectedDef}
          onClose={() => selectMapCountry(null)}
          onChoose={() => { sfx('open'); setPhase('setup'); }}
        />
      )}
    </div>
  );
}
