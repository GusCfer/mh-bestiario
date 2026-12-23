import { useState, useMemo, useRef, useEffect } from 'react';
import {
  Map as MapIcon,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Compass,
  Layers,
  Tent,
  Footprints,
  Package,
  Info,
  X,
  Loader2,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import ItemIcon from './ItemIcon';
import { GAME_LIST, GAMES_META } from '../utils/mhConstants';
import {
  hasGameDatabase,
  loadGameData,
  formatItemLabel,
} from '../services/gameDataService';

const MIN_SCALE = 1;
const MAX_SCALE = 5;

function extractAreaNumber(areaStr) {
  const m = String(areaStr || '').match(/\d+/);
  return m ? parseInt(m[0], 10) : -1;
}

function InteractiveMapSurface({
  imageUrl,
  alt,
  scale,
  setScale,
  pos,
  setPos,
}) {
  const dragRef = useRef(null);
  const pinchRef = useRef(null);

  const zoomBy = (delta) => {
    setScale((prev) => {
      const next = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, +(prev + delta).toFixed(2))
      );
      if (next <= 1) setPos({ x: 0, y: 0 });
      return next;
    });
  };

  const handleWheel = (e) => {
    e.preventDefault();
    zoomBy(e.deltaY < 0 ? 0.4 : -0.4);
  };

  const handleDoubleClick = () => {
    if (scale > 1.2) {
      setScale(1);
      setPos({ x: 0, y: 0 });
    } else {
      setScale(2.4);
    }
  };

  const handleMouseDown = (e) => {
    if (scale <= 1) return;
    e.preventDefault();
    dragRef.current = {
      startX: e.clientX - pos.x,
      startY: e.clientY - pos.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!dragRef.current) return;
    setPos({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
    });
  };

  const handleMouseUp = () => {
    dragRef.current = null;
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchRef.current = {
        dist: Math.hypot(dx, dy),
        startScale: scale,
      };
      dragRef.current = null;
    } else if (e.touches.length === 1 && scale > 1) {
      dragRef.current = {
        startX: e.touches[0].clientX - pos.x,
        startY: e.touches[0].clientY - pos.y,
      };
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchRef.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const ratio = dist / (pinchRef.current.dist || 1);
      const next = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, +(pinchRef.current.startScale * ratio).toFixed(2))
      );
      setScale(next);
      if (next <= 1) setPos({ x: 0, y: 0 });
    } else if (e.touches.length === 1 && dragRef.current && scale > 1) {
      setPos({
        x: e.touches[0].clientX - dragRef.current.startX,
        y: e.touches[0].clientY - dragRef.current.startY,
      });
    }
  };

  const handleTouchEnd = () => {
    dragRef.current = null;
    pinchRef.current = null;
  };

  return (
    <div
      className={`interactive-map-canvas ${scale > 1 ? 'is-zoomed' : ''}`}
      onWheel={handleWheel}
      onDoubleClick={handleDoubleClick}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="interactive-map-transform"
        style={{
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale})`,
        }}
      >
        <MonsterImage
          src={imageUrl}
          alt={alt}
          className="interactive-map-img"
          loading="eager"
        />
      </div>
    </div>
  );
}

export default function MapsModule({
  maps,
  monsters,
  lang = 'pt',
  isMobile,
  onTriggerFlip,
  flipKey,
  flipDirection,
  onOpenMonster,
  onOpenItem,
}) {
  const isEn = lang === 'en';
  const [gameFilter, setGameFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(
    maps.find((m) => m.id === 'world-ancient-forest')?.id || maps[0]?.id || ''
  );
  const [layerIdx, setLayerIdx] = useState(0);
  const [detailTab, setDetailTab] = useState('items'); // 'items' | 'monsters' | 'info'
  const [selectedArea, setSelectedArea] = useState('all');
  const [rankFilter, setRankFilter] = useState('all');
  const [mobileView, setMobileView] = useState('index');
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  // Interactive zoom & pan state
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  // Cached per-game databases for gatherable items integration
  const [loadedGameDbs, setLoadedGameDbs] = useState({});

  const monsterById = useMemo(
    () => new Map(monsters.map((m) => [m.id, m])),
    [monsters]
  );

  const filteredMaps = useMemo(() => {
    if (gameFilter === 'all') return maps;
    return maps.filter((m) => m.game === gameFilter);
  }, [maps, gameFilter]);

  const currentIdx = Math.max(
    0,
    filteredMaps.findIndex((m) => m.id === selectedId)
  );
  const activeMap =
    filteredMaps[currentIdx] ||
    maps.find((m) => m.id === selectedId) ||
    filteredMaps[0] ||
    null;

  const activeGame = activeMap?.game || '';
  const hasDb = hasGameDatabase(activeGame);
  const gameDb = loadedGameDbs[activeGame] || null;

  useEffect(() => {
    if (!hasDb || !activeGame || loadedGameDbs[activeGame]) return;
    let alive = true;
    loadGameData(activeGame).then((data) => {
      if (!alive || !data) return;
      setLoadedGameDbs((prev) => ({ ...prev, [activeGame]: data }));
    });
    return () => {
      alive = false;
    };
  }, [activeGame, hasDb, loadedGameDbs]);

  const resetView = () => {
    setScale(1);
    setPos({ x: 0, y: 0 });
  };

  const switchMap = (id, dir = 'next') => {
    setSelectedId(id);
    setLayerIdx(0);
    setSelectedArea('all');
    setRankFilter('all');
    resetView();
    onTriggerFlip(dir);
  };

  const handleSelectMap = (id) => {
    switchMap(id, 'next');
    if (isMobile) setMobileView('detail');
  };

  const handlePrev = () => {
    if (filteredMaps.length <= 1) return;
    const prevIdx = (currentIdx - 1 + filteredMaps.length) % filteredMaps.length;
    switchMap(filteredMaps[prevIdx].id, 'prev');
  };

  const handleNext = () => {
    if (filteredMaps.length <= 1) return;
    const nextIdx = (currentIdx + 1) % filteredMaps.length;
    switchMap(filteredMaps[nextIdx].id, 'next');
  };

  const zoomBy = (delta) => {
    setScale((prev) => {
      const next = Math.min(
        MAX_SCALE,
        Math.max(MIN_SCALE, +(prev + delta).toFixed(2))
      );
      if (next <= 1) setPos({ x: 0, y: 0 });
      return next;
    });
  };

  // Extract all gatherable items for this map grouped by Area
  const mapGatherEntries = useMemo(() => {
    if (!activeMap || !gameDb?.items) return [];
    const matchKeys = (activeMap.gatherMapMatch || [activeMap.nameEn.toLowerCase()]).map(
      (s) => s.toLowerCase()
    );
    const rows = [];
    for (const item of gameDb.items) {
      for (const loc of item.locations || []) {
        const mapNameLow = (loc.map || '').toLowerCase();
        if (matchKeys.some((k) => mapNameLow.includes(k))) {
          const areaLabel = String(loc.area || '-').trim();
          const areaKey = areaLabel.replace(/\s*\([^)]*\)\s*/g, '').trim() || areaLabel;
          rows.push({
            itemId: item.id,
            itemName: item.name,
            itemNamePt: item.namePt || item.name,
            icon: item.icon || null,
            rank: loc.rank || 'LR',
            areaKey,
            areaFull: areaLabel,
            chance: loc.chance || 0,
          });
        }
      }
    }
    return rows.sort(
      (a, b) =>
        extractAreaNumber(a.areaKey) - extractAreaNumber(b.areaKey) ||
        b.chance - a.chance
    );
  }, [activeMap, gameDb]);

  const areaOptions = useMemo(() => {
    const map = new Map();
    for (const r of mapGatherEntries) {
      map.set(r.areaKey, (map.get(r.areaKey) || 0) + 1);
    }
    return Array.from(map.entries()).sort(
      (a, b) => extractAreaNumber(a[0]) - extractAreaNumber(b[0])
    );
  }, [mapGatherEntries]);

  const rankOptions = useMemo(
    () => Array.from(new Set(mapGatherEntries.map((r) => r.rank).filter(Boolean))),
    [mapGatherEntries]
  );

  const effectiveArea =
    selectedArea === 'all' || areaOptions.some(([k]) => k === selectedArea)
      ? selectedArea
      : 'all';
  const effectiveRank =
    rankFilter === 'all' || rankOptions.includes(rankFilter)
      ? rankFilter
      : 'all';

  const filteredGatherRows = useMemo(
    () =>
      mapGatherEntries.filter(
        (r) =>
          (effectiveArea === 'all' || r.areaKey === effectiveArea) &&
          (effectiveRank === 'all' || r.rank === effectiveRank)
      ),
    [mapGatherEntries, effectiveArea, effectiveRank]
  );

  const residentMonsters = useMemo(() => {
    if (!activeMap?.monsterIds?.length) return [];
    return activeMap.monsterIds
      .map((id) => monsterById.get(id))
      .filter(Boolean);
  }, [activeMap, monsterById]);

  const layers = activeMap?.layers?.length
    ? activeMap.layers
    : activeMap?.imageUrl
      ? [{ labelPt: 'Mapa', labelEn: 'Map', url: activeMap.imageUrl }]
      : [];
  const activeLayer = layers[layerIdx] || layers[0] || null;
  const currentMapImage = activeLayer?.url || activeMap?.imageUrl || '';

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const showIndex = isMobile ? mobileView === 'index' : true;
  const showDetail = isMobile ? mobileView === 'detail' : true;

  const formatMapName = (m) =>
    isEn ? m.nameEn : m.namePt === m.nameEn ? m.namePt : `${m.namePt} (${m.nameEn})`;

  const renderMapToolbar = (inFullscreen = false) => (
    <div className="map-toolbar">
      <button
        type="button"
        className="map-tool-btn"
        onClick={() => zoomBy(0.6)}
        disabled={scale >= MAX_SCALE}
        title="Zoom +"
      >
        <ZoomIn size={14} />
      </button>
      <span className="map-zoom-readout">{Math.round(scale * 100)}%</span>
      <button
        type="button"
        className="map-tool-btn"
        onClick={() => zoomBy(-0.6)}
        disabled={scale <= MIN_SCALE}
        title="Zoom −"
      >
        <ZoomOut size={14} />
      </button>
      <button
        type="button"
        className="map-tool-btn"
        onClick={resetView}
        title={isEn ? 'Reset zoom' : 'Resetar zoom'}
      >
        <RotateCcw size={13} />
      </button>
      {!inFullscreen ? (
        <button
          type="button"
          className="map-tool-btn"
          onClick={() => setFullscreenOpen(true)}
          title={isEn ? 'Inspect map fullscreen' : 'Analisar mapa em tela cheia'}
        >
          <Maximize2 size={13} />
        </button>
      ) : (
        <button
          type="button"
          className="map-tool-btn map-tool-btn--layer active"
          onClick={() => setFullscreenOpen(false)}
          title={isEn ? 'Close fullscreen' : 'Fechar tela cheia'}
        >
          <X size={14} />
        </button>
      )}
    </div>
  );

  const renderLayerPills = () =>
    layers.length > 1 ? (
      <div className="map-layer-bar">
        <Layers size={12} color="#f3dc9b" />
        {layers.map((l, idx) => (
          <button
            key={l.url}
            type="button"
            className={`map-tool-btn map-tool-btn--layer ${
              idx === layerIdx ? 'active' : ''
            }`}
            onClick={() => {
              setLayerIdx(idx);
              resetView();
            }}
          >
            {isEn ? l.labelEn : l.labelPt}
          </button>
        ))}
      </div>
    ) : null;

  return (
    <div className="tome-pages-stack">
      {showIndex && (
        <section
          key={isMobile ? `map-idx-${flipKey}` : 'map-idx-desktop'}
          className={`parchment-page parchment-page--left ${isMobile ? animClass : ''}`}
          aria-label={isEn ? 'Hunting Grounds Atlas' : 'Atlas de Mapas'}
        >
          <div className="page-content">
            <div className="page-header">
              <h2 className="page-title">
                <MapIcon size={17} />
                {isEn ? 'Hunting Atlas' : 'Atlas de Caçada'}
              </h2>
              <span className="page-counter">
                {filteredMaps.length} / {maps.length}
              </span>
            </div>

            <div className="index-controls">
              <select
                className="parchment-select"
                value={gameFilter}
                onChange={(e) => setGameFilter(e.target.value)}
                aria-label={isEn ? 'Filter maps by game' : 'Filtrar mapas por jogo'}
              >
                <option value="all">
                  {isEn
                    ? `All 8 Mainline Games (${maps.length} maps)`
                    : `Todos os 8 Jogos (${maps.length} mapas)`}
                </option>
                {GAME_LIST.map((g) => (
                  <option key={g} value={g}>
                    {GAMES_META[g]?.short || g}
                  </option>
                ))}
              </select>
            </div>

            <div className="monster-index-list" role="listbox">
              {filteredMaps.map((m) => {
                const isSelected = !isMobile && m.id === activeMap?.id;
                const gameMeta = GAMES_META[m.game];
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`monster-row map-index-row ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectMap(m.id)}
                  >
                    <div className="monster-row-icon-box map-thumb-box">
                      <MonsterImage
                        src={m.imageUrl}
                        alt={m.nameEn}
                        className="map-thumb-img"
                      />
                    </div>

                    <div>
                      <div className="monster-row-name">
                        {isEn ? m.nameEn : m.namePt}
                      </div>
                      <div className="monster-row-meta">
                        <span
                          className="map-game-dot"
                          style={{ background: gameMeta?.color || '#6b4226' }}
                        />
                        <span>{gameMeta?.short || m.game}</span>
                        <span>
                          • {m.zones} {isEn ? 'zones' : 'áreas'}
                        </span>
                      </div>
                    </div>

                    <div className="monster-row-badges">
                      {m.layers?.length > 1 && (
                        <span className="hz-tag">{m.layers.length}F</span>
                      )}
                      {isMobile && <ChevronRight size={14} color="#6e553b" />}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="page-footer">
              <span>
                {isEn
                  ? 'Real overhead zone maps with zoom & gather items'
                  : 'Mapas reais numerados com zoom e coleta por área'}
              </span>
              <span>Tomo III</span>
            </div>
          </div>
        </section>
      )}

      {showDetail && activeMap && (
        <section
          key={`map-detail-${activeMap.id}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={activeMap.nameEn}
        >
          {flipKey > 0 && (
            <div
              className={`page-turn-overlay ${
                flipDirection === 'prev' ? 'reverse' : ''
              }`}
              aria-hidden="true"
            />
          )}

          <div className="page-content">
            <div className="page-header">
              {isMobile ? (
                <button
                  type="button"
                  className="page-nav-btn page-nav-btn--primary"
                  onClick={() => {
                    onTriggerFlip('prev');
                    setMobileView('index');
                  }}
                >
                  <ArrowLeft size={13} />
                  {isEn ? 'All Maps' : 'Voltar aos Mapas'}
                </button>
              ) : (
                <h2 className="page-title">
                  <Compass size={17} />
                  {formatMapName(activeMap)}
                </h2>
              )}
              <span
                className="game-year-seal"
                style={{
                  background: GAMES_META[activeMap.game]?.color || '#6b4226',
                }}
              >
                {GAMES_META[activeMap.game]?.short || activeMap.game}
              </span>
            </div>

            {isMobile && (
              <div style={{ marginBottom: 4 }}>
                <strong
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '0.88rem',
                    color: '#24140a',
                  }}
                >
                  {formatMapName(activeMap)}
                </strong>
              </div>
            )}

            {/* REAL INTERACTIVE ZOOM & PAN OVERHEAD MAP */}
            <div className="interactive-map-frame">
              {renderMapToolbar(false)}
              {renderLayerPills()}

              <InteractiveMapSurface
                imageUrl={currentMapImage}
                alt={activeMap.nameEn}
                scale={scale}
                setScale={setScale}
                pos={pos}
                setPos={setPos}
              />

              <span className="map-hint-badge">
                {scale > 1
                  ? isEn
                    ? 'Drag to pan • Double-click to reset'
                    : 'Arraste para mover • Duplo clique para resetar'
                  : isEn
                    ? 'Double-click, scroll, pinch or + / − to inspect areas'
                    : 'Duplo clique, pinça, scroll ou + / − para analisar áreas'}
              </span>
            </div>

            {/* SUB-TABS: GATHER ITEMS BY AREA | RESIDENT MONSTERS | INFO & CAMPS */}
            <div className="notes-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={detailTab === 'items'}
                className={`notes-tab-btn ${detailTab === 'items' ? 'active' : ''}`}
                onClick={() => setDetailTab('items')}
              >
                <Package size={12} />
                {isEn
                  ? `Area Items (${mapGatherEntries.length})`
                  : `Itens por Área (${mapGatherEntries.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailTab === 'monsters'}
                className={`notes-tab-btn ${detailTab === 'monsters' ? 'active' : ''}`}
                onClick={() => setDetailTab('monsters')}
              >
                <Footprints size={12} />
                {isEn
                  ? `Monsters (${residentMonsters.length})`
                  : `Monstros (${residentMonsters.length})`}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={detailTab === 'info'}
                className={`notes-tab-btn ${detailTab === 'info' ? 'active' : ''}`}
                onClick={() => setDetailTab('info')}
              >
                <Info size={12} />
                {isEn ? 'Info & Camps' : 'Info & Acamp.'}
              </button>
            </div>

            <div className="notes-scroll-area">
              {detailTab === 'items' && (
                <div>
                  {hasDb && !gameDb ? (
                    <div className="empty-parchment" style={{ padding: '16px 8px' }}>
                      <Loader2 size={16} className="spin-icon" />{' '}
                      {isEn
                        ? 'Loading gathering spots...'
                        : 'Carregando pontos de coleta...'}
                    </div>
                  ) : mapGatherEntries.length === 0 ? (
                    <div className="hunter-tip-box">
                      {isEn
                        ? `Area gathering tables are available for MH World/Iceborne, MHGU, MH4U, and MHP3rd maps. Use the Monsters tab to inspect local drops in ${GAMES_META[activeMap.game]?.short}.`
                        : `As tabelas detalhadas de coleta por área estão disponíveis nos mapas de MH World/Iceborne, MHGU, MH4U e MHP3rd. Na aba Monstros você acessa os drops locais de ${GAMES_META[activeMap.game]?.short}.`}
                    </div>
                  ) : (
                    <div>
                      <div className="area-filter-strip">
                        <button
                          type="button"
                          className={`ink-chip ${effectiveArea === 'all' ? 'active' : ''}`}
                          onClick={() => setSelectedArea('all')}
                        >
                          {isEn ? 'All Areas' : 'Todas'} ({mapGatherEntries.length})
                        </button>
                        {areaOptions.map(([areaName, cnt]) => (
                          <button
                            key={areaName}
                            type="button"
                            className={`ink-chip ${effectiveArea === areaName ? 'active' : ''}`}
                            onClick={() => setSelectedArea(areaName)}
                          >
                            {areaName.match(/^\d+$/)
                              ? `${isEn ? 'Area' : 'Área'} ${areaName}`
                              : areaName}{' '}
                            ({cnt})
                          </button>
                        ))}
                      </div>

                      {rankOptions.length > 1 && (
                        <div className="quick-filter-row" style={{ marginBottom: 6 }}>
                          <button
                            type="button"
                            className={`ink-chip ${effectiveRank === 'all' ? 'active' : ''}`}
                            onClick={() => setRankFilter('all')}
                          >
                            {isEn ? 'All Ranks' : 'Todos Ranks'}
                          </button>
                          {rankOptions.map((rk) => (
                            <button
                              key={rk}
                              type="button"
                              className={`ink-chip ${effectiveRank === rk ? 'active' : ''}`}
                              onClick={() => setRankFilter(rk)}
                            >
                              {rk}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="hitzone-table-wrap">
                        <table className="hitzone-table">
                          <thead>
                            <tr>
                              <th>Item</th>
                              <th>{isEn ? 'Area / Spot' : 'Área / Ponto'}</th>
                              <th>Rank</th>
                              <th>%</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredGatherRows.slice(0, 80).map((r, idx) => (
                              <tr key={`${r.itemId}-${r.areaFull}-${r.rank}-${idx}`}>
                                <td>
                                  <button
                                    type="button"
                                    className="table-link-btn table-link-btn--with-icon"
                                    onClick={() =>
                                      onOpenItem && onOpenItem(activeMap.game, r.itemId)
                                    }
                                    title={
                                      isEn
                                        ? 'Open item in Compendium'
                                        : 'Abrir item no Tomo IV'
                                    }
                                  >
                                    <ItemIcon icon={r.icon} size={20} />
                                    <span>
                                      {formatItemLabel(r.itemName, r.itemNamePt, lang)}
                                    </span>
                                  </button>
                                </td>
                                <td>
                                  {r.areaFull.match(/^\d+$/)
                                    ? `${isEn ? 'Area' : 'Área'} ${r.areaFull}`
                                    : r.areaFull}
                                </td>
                                <td>
                                  <span className="hz-tag">{r.rank}</span>
                                </td>
                                <td className="hz-high">
                                  {r.chance > 0 ? `${r.chance}%` : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'monsters' && (
                <div>
                  {residentMonsters.length === 0 ? (
                    <p className="journal-paragraph" style={{ fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                      {isEn
                        ? 'No specific habitat links recorded yet for this map.'
                        : 'Nenhum vínculo específico de habitat registrado para este mapa.'}
                    </p>
                  ) : (
                    <div className="related-monsters-grid">
                      {residentMonsters.map((mon) => (
                        <button
                          key={mon.id}
                          type="button"
                          className="related-monster-chip"
                          onClick={() => onOpenMonster(mon.id)}
                          title={mon.name}
                        >
                          <span className="related-chip-icon-wrap">
                            <MonsterImage
                              src={mon.iconUrl}
                              fallbackSrc={mon.renderUrl}
                              alt={mon.name}
                              className="related-chip-icon"
                            />
                          </span>
                          <span className="related-chip-name">{mon.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'info' && (
                <div>
                  <div className="map-meta-strip">
                    <span className="stat-seal">
                      🗺️ {activeMap.zones} {isEn ? 'Zones' : 'Áreas'}
                    </span>
                    <span className="stat-seal">
                      🌤️ {isEn ? activeMap.climateEn : activeMap.climatePt}
                    </span>
                  </div>

                  <p className="journal-paragraph" style={{ marginTop: 8 }}>
                    {isEn ? activeMap.descEn : activeMap.descPt}
                  </p>

                  {activeMap.camps?.length > 0 && (
                    <div className="journal-section" style={{ marginTop: 10, marginBottom: 0 }}>
                      <h3 className="journal-section-title">
                        <Tent size={13} />
                        {isEn ? 'Pop-up Camps' : 'Acampamentos Temporários'}
                      </h3>
                      <div className="tag-cloud">
                        {activeMap.camps.map((c, idx) => (
                          <span key={idx} className="parchment-tag">
                            ⛺ {isEn ? c.nameEn : c.namePt}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="page-footer">
              <button
                type="button"
                className="page-nav-btn"
                onClick={handlePrev}
                disabled={filteredMaps.length <= 1}
              >
                <ChevronLeft size={13} />
                {isEn ? 'Prev' : 'Anterior'}
              </button>
              <span>
                {currentIdx + 1} / {filteredMaps.length}
              </span>
              <button
                type="button"
                className="page-nav-btn"
                onClick={handleNext}
                disabled={filteredMaps.length <= 1}
              >
                {isEn ? 'Next' : 'Próximo'}
                <ChevronRight size={13} />
              </button>
            </div>
          </div>

          {/* FULLSCREEN INTERACTIVE MAP INSPECTOR MODAL */}
          {fullscreenOpen && (
            <div
              className="lightbox-backdrop"
              onClick={() => setFullscreenOpen(false)}
              role="dialog"
              aria-modal="true"
              aria-label={formatMapName(activeMap)}
            >
              <div
                className="fullscreen-map-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="fullscreen-map-header">
                  <strong>{formatMapName(activeMap)}</strong>
                  <span>{GAMES_META[activeMap.game]?.short}</span>
                </div>
                <div className="fullscreen-map-body">
                  {renderMapToolbar(true)}
                  {renderLayerPills()}
                  <InteractiveMapSurface
                    imageUrl={currentMapImage}
                    alt={activeMap.nameEn}
                    scale={scale}
                    setScale={setScale}
                    pos={pos}
                    setPos={setPos}
                  />
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
