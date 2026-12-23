import { useMemo } from 'react';
import {
  Swords,
  ArrowLeftRight,
  Shuffle,
  ArrowLeft,
  Gamepad2,
  Ruler,
  Flame,
  ShieldAlert,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import {
  ELEMENTS_META,
  GAMES_META,
  translateAilment,
  translateElement,
  translateSpecies,
} from '../utils/mhConstants';

const ELEMENT_ORDER = ['fire', 'water', 'thunder', 'ice', 'dragon'];

function renderStars(count) {
  if (!count || count <= 0) return '✕';
  return '★'.repeat(Math.min(3, count)) + '☆'.repeat(Math.max(0, 3 - count));
}

function CompareColumn({
  sideLabel,
  monster,
  otherMonster,
  monsters,
  onSelectMonster,
  onOpenDossier,
  isLeft,
  onSwap,
  onRandomDuel,
  onExitCompare,
}) {
  const sharedGames = useMemo(() => {
    if (!monster || !otherMonster) return new Set();
    const otherSet = new Set(otherMonster.games || []);
    return new Set((monster.games || []).filter((g) => otherSet.has(g)));
  }, [monster, otherMonster]);

  const myDanger = monster?.danger || 0;
  const otherDanger = otherMonster?.danger || 0;
  const dangerHigher = myDanger > 0 && myDanger > otherDanger;

  const mySize = monster?.size?.base || 0;
  const otherSize = otherMonster?.size?.base || 0;
  const sizeHigher = mySize > 0 && otherSize > 0 && mySize > otherSize;

  return (
    <section
      className={`parchment-page ${
        isLeft ? 'parchment-page--left' : 'parchment-page--right'
      }`}
      aria-label={`Comparador - ${sideLabel}`}
    >
      <div className="page-content">
        <div className="page-header">
          <h2 className="page-title">
            <Swords size={16} />
            {sideLabel}
          </h2>
          <div style={{ display: 'flex', gap: 5 }}>
            {isLeft ? (
              <button
                type="button"
                className="page-nav-btn"
                onClick={onExitCompare}
              >
                <ArrowLeft size={13} />
                Sair
              </button>
            ) : (
              <>
                <button
                  type="button"
                  className="page-nav-btn"
                  onClick={onSwap}
                  title="Inverter lados"
                >
                  <ArrowLeftRight size={13} />
                </button>
                <button
                  type="button"
                  className="page-nav-btn"
                  onClick={onRandomDuel}
                  title="Sortear duelo aleatório"
                >
                  <Shuffle size={13} />
                  Sortear
                </button>
              </>
            )}
          </div>
        </div>

        <div className="compare-selector-row">
          <select
            className="parchment-select"
            value={monster?.id || ''}
            onChange={(e) => onSelectMonster(e.target.value)}
            aria-label={`Escolher monstro do ${sideLabel}`}
          >
            {monsters.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.speciesPt || translateSpecies(m.speciesEn)})
              </option>
            ))}
          </select>
        </div>

        {monster && (
          <div className="notes-scroll-area" style={{ marginTop: 10 }}>
            <div className="compare-portrait-card">
              {monster.iconUrl && (
                <MonsterImage
                  src={monster.iconUrl}
                  alt={monster.name}
                  className="portrait-corner-icon"
                  loading="eager"
                />
              )}
              <MonsterImage
                src={monster.renderUrl}
                fallbackSrc={monster.iconUrl}
                alt={monster.name}
                className="monster-render-img"
                loading="eager"
              />
            </div>

            <div style={{ textAlign: 'center', margin: '8px 0 10px' }}>
              <span className="species-tag">
                {monster.speciesPt || translateSpecies(monster.speciesEn)}
              </span>
              <h3 className="compare-monster-name">{monster.name}</h3>
              {monster.titlePt && (
                <p className="monster-epithet" style={{ fontSize: '0.96rem' }}>
                  “{monster.titlePt}”
                </p>
              )}
            </div>

            <div className="compare-metrics-grid">
              <div className={`compare-metric ${dangerHigher ? 'winner' : ''}`}>
                <span className="compare-metric-label">Ameaça</span>
                <strong className="compare-metric-val">
                  {myDanger ? `${myDanger} / 10` : 'N/D'}
                </strong>
              </div>
              <div className={`compare-metric ${sizeHigher ? 'winner' : ''}`}>
                <span className="compare-metric-label">
                  <Ruler size={11} /> Comprimento
                </span>
                <strong className="compare-metric-val">
                  {mySize ? `${(mySize / 100).toFixed(1)} m` : 'N/D'}
                </strong>
              </div>
              <div
                className={`compare-metric ${
                  (monster.games?.length || 0) > (otherMonster?.games?.length || 0)
                    ? 'winner'
                    : ''
                }`}
              >
                <span className="compare-metric-label">
                  <Gamepad2 size={11} /> Aparições
                </span>
                <strong className="compare-metric-val">
                  {monster.games?.length || 0} títulos
                </strong>
              </div>
            </div>

            <div className="journal-section" style={{ marginTop: 10 }}>
              <h4 className="journal-section-title">
                <Flame size={13} />
                Fraquezas Elementais
              </h4>
              <div className="weakness-grid">
                {ELEMENT_ORDER.map((elKey) => {
                  const meta = ELEMENTS_META[elKey];
                  const stars = monster.elementWeaknesses?.[elKey] || 0;
                  return (
                    <div
                      key={elKey}
                      className={`weakness-card ${stars >= 3 ? 'strong' : ''}`}
                      style={
                        stars >= 2
                          ? { background: meta.bg, borderColor: meta.border }
                          : undefined
                      }
                    >
                      <span className="weakness-symbol">{meta.symbol}</span>
                      <span className="weakness-name" style={{ color: meta.color }}>
                        {meta.label}
                      </span>
                      <span
                        className={`weakness-stars ${stars === 0 ? 'immune' : ''}`}
                        style={stars > 0 ? { color: meta.color } : undefined}
                      >
                        {renderStars(stars)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="journal-section">
              <h4 className="journal-section-title">
                <ShieldAlert size={13} />
                Elementos & Aflições
              </h4>
              <div className="tag-cloud">
                {(monster.elementsEn || []).length === 0 &&
                (monster.ailmentsEn || []).length === 0 ? (
                  <span className="parchment-tag">Ataques físicos</span>
                ) : (
                  <>
                    {(monster.elementsEn || []).map((el) => (
                      <span key={el} className="parchment-tag">
                        {ELEMENTS_META[el.toLowerCase()]?.symbol || '✦'}{' '}
                        {translateElement(el)}
                      </span>
                    ))}
                    {(monster.ailmentsEn || []).map((ail) => (
                      <span key={ail} className="parchment-tag">
                        ⚠️ {translateAilment(ail)}
                      </span>
                    ))}
                  </>
                )}
              </div>
            </div>

            <div className="journal-section">
              <h4 className="journal-section-title">
                <Gamepad2 size={13} />
                Jogos ({sharedGames.size} em comum)
              </h4>
              <div className="tag-cloud">
                {(monster.games || []).map((g) => (
                  <span
                    key={g}
                    className={`parchment-tag ${
                      sharedGames.has(g) ? 'parchment-tag--shared' : ''
                    }`}
                  >
                    {sharedGames.has(g) ? '★ ' : ''}
                    {GAMES_META[g]?.short || g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="page-footer">
          <button
            type="button"
            className="page-nav-btn"
            onClick={() => monster && onOpenDossier(monster.id)}
          >
            Abrir Ficha Completa
          </button>
          <span>{isLeft ? 'Desafiante A' : 'Desafiante B'}</span>
        </div>
      </div>
    </section>
  );
}

export default function MonsterCompareSpread({
  monsters,
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
  onSwap,
  onRandomDuel,
  onExitCompare,
  onOpenDossier,
  isMobile,
}) {
  const leftMonster = monsters.find((m) => m.id === leftId) || monsters[0];
  const rightMonster =
    monsters.find((m) => m.id === rightId) || monsters[1] || monsters[0];

  if (isMobile) {
    return (
      <section
        className="parchment-page parchment-page--right page-turn-forward"
        aria-label="Comparador de Monstros"
      >
        <div className="page-content">
          <div className="page-header">
            <button
              type="button"
              className="page-nav-btn page-nav-btn--primary"
              onClick={onExitCompare}
            >
              <ArrowLeft size={13} />
              Voltar
            </button>
            <h2 className="page-title" style={{ fontSize: '0.92rem' }}>
              <Swords size={15} />
              Duelo
            </h2>
            <button
              type="button"
              className="page-nav-btn"
              onClick={onRandomDuel}
            >
              <Shuffle size={13} />
            </button>
          </div>

          <div className="compare-mobile-selectors">
            <select
              className="parchment-select"
              value={leftMonster?.id || ''}
              onChange={(e) => onChangeLeft(e.target.value)}
            >
              {monsters.map((m) => (
                <option key={m.id} value={m.id}>
                  A: {m.name}
                </option>
              ))}
            </select>
            <select
              className="parchment-select"
              value={rightMonster?.id || ''}
              onChange={(e) => onChangeRight(e.target.value)}
            >
              {monsters.map((m) => (
                <option key={m.id} value={m.id}>
                  B: {m.name}
                </option>
              ))}
            </select>
          </div>

          {leftMonster && rightMonster && (
            <div className="notes-scroll-area" style={{ marginTop: 8 }}>
              <div className="compare-mobile-duel-grid">
                {[leftMonster, rightMonster].map((m, idx) => (
                  <div key={`${m.id}-${idx}`} className="compare-mobile-card">
                    <div className="compare-mobile-img-box">
                      <MonsterImage
                        src={m.renderUrl}
                        fallbackSrc={m.iconUrl}
                        alt={m.name}
                        className="monster-render-img"
                        loading="eager"
                      />
                    </div>
                    <strong className="compare-mobile-name">{m.name}</strong>
                    <span className="compare-mobile-species">
                      {m.speciesPt || translateSpecies(m.speciesEn)}
                    </span>
                    <div className="compare-mobile-stat">
                      Ameaça: <strong>{m.danger ? `${m.danger}/10` : 'N/D'}</strong>
                    </div>
                    <div className="compare-mobile-stat">
                      Jogos: <strong>{m.games?.length || 0}</strong>
                    </div>
                    <div className="compare-mobile-weak">
                      {ELEMENT_ORDER.map((el) => {
                        const s = m.elementWeaknesses?.[el] || 0;
                        if (s < 2) return null;
                        return (
                          <span key={el} title={ELEMENTS_META[el].label}>
                            {ELEMENTS_META[el].symbol}
                            {'★'.repeat(s)}
                          </span>
                        );
                      })}
                    </div>
                    <button
                      type="button"
                      className="wax-btn"
                      style={{ marginTop: 6, width: '100%', justifyContent: 'center' }}
                      onClick={() => onOpenDossier(m.id)}
                    >
                      Ver Ficha
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  return (
    <>
      <CompareColumn
        sideLabel="Monstro A"
        monster={leftMonster}
        otherMonster={rightMonster}
        monsters={monsters}
        onSelectMonster={onChangeLeft}
        onOpenDossier={onOpenDossier}
        isLeft
        onSwap={onSwap}
        onRandomDuel={onRandomDuel}
        onExitCompare={onExitCompare}
      />
      <CompareColumn
        sideLabel="Monstro B"
        monster={rightMonster}
        otherMonster={leftMonster}
        monsters={monsters}
        onSelectMonster={onChangeRight}
        onOpenDossier={onOpenDossier}
        isLeft={false}
        onSwap={onSwap}
        onRandomDuel={onRandomDuel}
        onExitCompare={onExitCompare}
      />
    </>
  );
}
