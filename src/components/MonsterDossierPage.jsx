import { useRef, useMemo, useState, useEffect } from 'react';
import {
  ScrollText,
  Flame,
  Gamepad2,
  MapPin,
  Star,
  CheckCircle2,
  Maximize2,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Ruler,
  ArrowLeft,
  Share2,
  Feather,
  Crown,
  Backpack,
  Crosshair,
  Swords,
  Check,
  GitBranch,
  Package,
  Scroll,
  Loader2,
} from 'lucide-react';
import MonsterImage from './MonsterImage';
import {
  ELEMENTS_META,
  STATUS_META,
  GAMES_META,
  translateAilment,
  translateElement,
  translateStatus,
  formatSpecies,
} from '../utils/mhConstants';
import { buildHunterPrep } from '../utils/hunterPrep';
import { getRelatedMonsters } from '../utils/monsterRelations';
import {
  hasGameDatabase,
  loadGameData,
  loadPhysiologyData,
  formatItemLabel,
} from '../services/gameDataService';
import ItemIcon from './ItemIcon';
import MonsterWeaknessDiagram from './MonsterWeaknessDiagram';
import { UI } from '../utils/i18n';

const ELEMENT_ORDER = ['fire', 'water', 'thunder', 'ice', 'dragon'];
const STATUS_ORDER = ['poison', 'sleep', 'paralysis', 'blast', 'stun'];

function renderRatingValue(count) {
  if (!count || count <= 0) return '0';
  return `${Math.min(3, count)}★`;
}

function getStatusRating(statusMap, key) {
  if (!statusMap) return null;
  if (key === 'blast') return statusMap.blast || statusMap.blastblight || null;
  return statusMap[key] || null;
}

const EXTRACT_LABELS = {
  red: { pt: 'Vermelho', en: 'Red', bg: '#b83227' },
  white: { pt: 'Branco', en: 'White', bg: '#9e9585' },
  orange: { pt: 'Laranja', en: 'Orange', bg: '#c97122' },
  green: { pt: 'Verde', en: 'Green', bg: '#3b8c47' },
};

const PHYS_GAME_ORDER = [
  'Monster Hunter Wilds',
  'Monster Hunter World',
  'Monster Hunter Generations Ultimate',
  'Monster Hunter 4 Ultimate',
];

function KiranicoPhysiologySection({ monster, lang, t }) {
  const isEn = lang === 'en';
  const [physAll, setPhysAll] = useState(null);
  const [selectedPhysGame, setSelectedPhysGame] = useState('');

  useEffect(() => {
    let alive = true;
    loadPhysiologyData().then((data) => {
      if (alive) setPhysAll(data || {});
    });
    return () => {
      alive = false;
    };
  }, []);

  const monsterPhys = physAll?.[monster.id]?.byGame || null;
  const availableGames = monsterPhys
    ? PHYS_GAME_ORDER.filter((g) => Boolean(monsterPhys[g])).concat(
        Object.keys(monsterPhys).filter((g) => !PHYS_GAME_ORDER.includes(g))
      )
    : [];

  if (availableGames.length === 0) {
    return (
      <>
        <MonsterWeaknessDiagram monster={monster} lang={lang} />
        <HitzonesTable monster={monster} lang={lang} t={t} />
      </>
    );
  }

  const activeGame = availableGames.includes(selectedPhysGame)
    ? selectedPhysGame
    : availableGames[0];
  const data = monsterPhys[activeGame];

  const statuses =
    data.statuses?.length > 0
      ? data.statuses
      : availableGames
          .map((g) => monsterPhys[g]?.statuses)
          .find((s) => s && s.length > 0) || [];

  return (
    <div>
      <MonsterWeaknessDiagram
        monster={monster}
        hitzones={data.hitzones || []}
        breaks={data.breaks || []}
        lang={lang}
      />

      {data.traits && (data.traits.roar || data.traits.wind || data.traits.tremor) && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <ShieldAlert size={14} />
            {isEn ? 'Combat Traits (Roar / Wind / Tremor)' : 'Características de Combate'}
          </h3>
          <div className="tag-cloud">
            {data.traits.roar && (
              <span className="parchment-tag">
                🗣️ {isEn ? 'Roar:' : 'Rugido:'} <strong>{data.traits.roar}</strong>
              </span>
            )}
            {data.traits.wind && (
              <span className="parchment-tag">
                💨 {isEn ? 'Wind:' : 'Vento:'} <strong>{data.traits.wind}</strong>
              </span>
            )}
            {data.traits.tremor && (
              <span className="parchment-tag">
                🌋 {isEn ? 'Tremor:' : 'Tremor:'} <strong>{data.traits.tremor}</strong>
              </span>
            )}
          </div>
        </div>
      )}

      {data.hitzones?.length > 0 && (
        <div className="journal-section">
          <h3
            className="journal-section-title"
            style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Crosshair size={14} />
              {isEn
                ? 'Detailed Damage by Body Part (Hitzones)'
                : 'Dano Detalhado por Parte (Corte / Contusão / Distância / Elementos)'}
            </span>
            <span className="hitzone-source-badge">
              {GAMES_META[activeGame]?.short || activeGame}
            </span>
          </h3>

          {availableGames.length > 1 && (
            <div className="combo-game-pills" style={{ marginBottom: 6 }}>
              {availableGames.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`ink-chip ${g === activeGame ? 'active' : ''}`}
                  onClick={() => setSelectedPhysGame(g)}
                >
                  {GAMES_META[g]?.short || g}
                </button>
              ))}
            </div>
          )}

          <p className="kiranico-legend">
            {isEn
              ? 'Highlighted values indicate Weak Spots (Physical ≥ 45 • Elemental ≥ 20 • KO ≥ 100).'
              : 'Valores destacados indicam Pontos Fracos (Físico ≥ 45 • Elemental ≥ 20 • KO ≥ 100).'}
          </p>

          <div className="hitzone-table-wrap">
            <table className="hitzone-table kiranico-table">
              <thead>
                <tr>
                  <th>{isEn ? 'Body Part' : 'Parte'}</th>
                  <th title={isEn ? 'Sever / Cut' : 'Corte'}>⚔ {isEn ? 'Cut' : 'Cort.'}</th>
                  <th title={isEn ? 'Blunt / Impact' : 'Contusão'}>🔨 {isEn ? 'Blunt' : 'Cont.'}</th>
                  <th title={isEn ? 'Shot / Ranged' : 'Distância'}>🏹 {isEn ? 'Shot' : 'Dist.'}</th>
                  <th title={isEn ? 'Fire' : 'Fogo'}>🔥</th>
                  <th title={isEn ? 'Water' : 'Água'}>💧</th>
                  <th title={isEn ? 'Thunder' : 'Raio'}>⚡</th>
                  <th title={isEn ? 'Ice' : 'Gelo'}>❄️</th>
                  <th title={isEn ? 'Dragon' : 'Dragão'}>🐉</th>
                  <th title="Stun / KO">💫</th>
                </tr>
              </thead>
              <tbody>
                {data.hitzones.map((row, idx) => (
                  <tr key={`${row.partEn}-${idx}`}>
                    <td className="hitzone-part-name">
                      {isEn ? row.partEn : row.partPt}
                    </td>
                    <td className={row.cut >= 45 ? 'hz-weak-phys' : ''}>{row.cut}</td>
                    <td className={row.blunt >= 45 ? 'hz-weak-phys' : ''}>{row.blunt}</td>
                    <td className={row.shot >= 45 ? 'hz-weak-phys' : ''}>{row.shot}</td>
                    <td className={row.fire >= 20 ? 'hz-weak-elem' : row.fire === 0 ? 'hz-zero' : ''}>
                      {row.fire}
                    </td>
                    <td className={row.water >= 20 ? 'hz-weak-elem' : row.water === 0 ? 'hz-zero' : ''}>
                      {row.water}
                    </td>
                    <td className={row.thunder >= 20 ? 'hz-weak-elem' : row.thunder === 0 ? 'hz-zero' : ''}>
                      {row.thunder}
                    </td>
                    <td className={row.ice >= 20 ? 'hz-weak-elem' : row.ice === 0 ? 'hz-zero' : ''}>
                      {row.ice}
                    </td>
                    <td className={row.dragon >= 20 ? 'hz-weak-elem' : row.dragon === 0 ? 'hz-zero' : ''}>
                      {row.dragon}
                    </td>
                    <td className={row.ko >= 100 ? 'hz-weak-elem' : row.ko === 0 ? 'hz-zero' : ''}>
                      {row.ko}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data.breaks?.length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <Sparkles size={14} />
            {isEn
              ? 'Part Breaks, Flinch Thresholds & Kinsect Extract'
              : 'Quebra de Partes, Vacilo (Flinch) & Extrato de Kinseto'}
          </h3>
          <div className="hitzone-table-wrap">
            <table className="hitzone-table">
              <thead>
                <tr>
                  <th>{isEn ? 'Part' : 'Parte'}</th>
                  <th>{isEn ? 'Flinch' : 'Vacilo'}</th>
                  <th>{isEn ? 'Break' : 'Quebra'}</th>
                  <th>{isEn ? 'Sever' : 'Corte'}</th>
                  <th>{isEn ? 'Kinsect' : 'Extrato'}</th>
                </tr>
              </thead>
              <tbody>
                {data.breaks.map((b, idx) => {
                  const ext = EXTRACT_LABELS[b.extract];
                  return (
                    <tr key={`${b.partEn}-${idx}`}>
                      <td className="hitzone-part-name">
                        {isEn ? b.partEn : b.partPt}
                      </td>
                      <td>{b.flinch || '—'}</td>
                      <td>{b.wound || '—'}</td>
                      <td className={b.sever ? 'hz-weak-phys' : ''}>
                        {b.sever || '—'}
                      </td>
                      <td>
                        {ext ? (
                          <span
                            className="extract-pill"
                            style={{ background: ext.bg }}
                          >
                            {isEn ? ext.en : ext.pt}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {statuses.length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <Flame size={14} />
            {isEn
              ? 'Status Tolerances (Initial / +Build / Max / Duration / Damage)'
              : 'Tolerâncias de Status (Inicial / +Aumento / Máx / Duração / Dano)'}
          </h3>
          <div className="hitzone-table-wrap">
            <table className="hitzone-table">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>{isEn ? 'Init' : 'Inic.'}</th>
                  <th>+{isEn ? 'Inc' : 'Aum.'}</th>
                  <th>{isEn ? 'Max' : 'Máx.'}</th>
                  <th>{isEn ? 'Dur.' : 'Dur.'}</th>
                  <th>{isEn ? 'Dmg' : 'Dano'}</th>
                </tr>
              </thead>
              <tbody>
                {statuses.map((st, idx) => (
                  <tr key={`${st.statusEn}-${idx}`}>
                    <td className="hitzone-part-name">
                      {isEn ? st.statusEn : st.statusPt}
                    </td>
                    <td>{st.initial}</td>
                    <td>+{st.increase}</td>
                    <td>{st.max}</td>
                    <td>{st.duration ? `${st.duration}s` : '—'}</td>
                    <td className={st.damage > 0 ? 'hz-weak-phys' : ''}>
                      {st.damage || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function HitzonesTable({ monster, lang, t }) {
  const hz = monster.hitzones;
  if (!hz?.parts?.length) return null;

  return (
    <div className="journal-section">
      <h3
        className="journal-section-title"
        style={{ justifyContent: 'space-between' }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Crosshair size={14} />
          {t.hitzonesHeading}
        </span>
        <span className="hitzone-source-badge">
          {hz.exact ? t.hzExact : t.hzSpecies}
        </span>
      </h3>

      <div className="hitzone-table-wrap">
        <table className="hitzone-table">
          <thead>
            <tr>
              <th>{t.hzPart}</th>
              <th>{t.hzCut}</th>
              <th>{t.hzBlunt}</th>
              <th>{t.hzShot}</th>
              <th>{t.hzEffect}</th>
            </tr>
          </thead>
          <tbody>
            {hz.parts.map((p) => (
              <tr key={p.part}>
                <td className="hitzone-part-name">
                  {lang === 'en' ? p.partEn || p.part : p.part}
                </td>
                <td className={p.slash >= 3 ? 'hz-high' : ''}>
                  {renderRatingValue(p.slash)}
                </td>
                <td className={p.blunt >= 3 ? 'hz-high' : ''}>
                  {renderRatingValue(p.blunt)}
                </td>
                <td className={p.pierce >= 3 ? 'hz-high' : ''}>
                  {renderRatingValue(p.pierce)}
                </td>
                <td>
                  <div className="hz-badges">
                    {p.severable && (
                      <span className="hz-tag hz-tag--sever">
                        {t.severable}
                      </span>
                    )}
                    {p.breakable && !p.severable && (
                      <span className="hz-tag">{t.breakable}</span>
                    )}
                    {!p.breakable && !p.severable && (
                      <span className="hz-tag hz-tag--muted">—</span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HunterPrepSection({ monster, lang, t }) {
  const prep = useMemo(() => buildHunterPrep(monster, lang), [monster, lang]);

  return (
    <div className="journal-section">
      <h3 className="journal-section-title">
        <Backpack size={14} />
        {t.prepHeading}
      </h3>

      <div className="prep-loadout-box">
        {(prep.bestElements.length > 0 || prep.bestStatuses.length > 0) && (
          <div className="prep-weapons-row">
            {prep.bestElements.length > 0 && (
              <div className="prep-weapon-chip">
                <span className="prep-label">{t.bestElement}</span>
                <strong>
                  {prep.bestElements
                    .map((e) => `${e.symbol} ${e.label}`)
                    .join(' / ')}
                </strong>
              </div>
            )}
            {prep.bestStatuses.length > 0 && (
              <div className="prep-weapon-chip">
                <span className="prep-label">{t.bestStatus}</span>
                <strong>
                  {prep.bestStatuses
                    .map((s) => `${s.symbol} ${s.label}`)
                    .join(' / ')}
                </strong>
              </div>
            )}
          </div>
        )}

        <div className="prep-items-grid">
          {prep.items.map((item) => (
            <div key={item.name} className="prep-item-card">
              <span className="prep-item-icon">{item.icon}</span>
              <div>
                <div className="prep-item-name">{item.name}</div>
                <div className="prep-item-reason">{item.reason}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WeaknessSection({ monster, lang, t }) {
  const resistancesSet = new Set(
    (monster.resistances || []).map((r) => r.toLowerCase())
  );
  const hasAnyStatus = STATUS_ORDER.some(
    (k) => getStatusRating(monster.statusWeaknesses, k) !== null
  );

  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <Flame size={14} />
          {t.elemWeakHeading}
        </h3>
        <div className="weakness-grid">
          {ELEMENT_ORDER.map((elKey) => {
            const meta = ELEMENTS_META[elKey];
            const stars = monster.elementWeaknesses?.[elKey] || 0;
            const isImmune = resistancesSet.has(elKey) && stars === 0;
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
                  {translateElement(elKey, lang)}
                </span>
                <span
                  className={`weakness-stars ${stars === 0 ? 'immune' : ''}`}
                  style={stars > 0 ? { color: meta.color } : undefined}
                >
                  {isImmune ? t.immune : renderRatingValue(stars)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {hasAnyStatus && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <Sparkles size={14} />
            {t.statusHeading}
          </h3>
          <div className="status-grid">
            {STATUS_ORDER.map((stKey) => {
              const rating = getStatusRating(monster.statusWeaknesses, stKey);
              if (rating === null) return null;
              const meta = STATUS_META[stKey];
              return (
                <div key={stKey} className="status-pill-card">
                  <span>
                    {meta.symbol} {translateStatus(stKey, lang)}
                  </span>
                  <span style={{ color: meta.color, fontWeight: 700 }}>
                    {renderRatingValue(rating)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <KiranicoPhysiologySection monster={monster} lang={lang} t={t} />
      <HunterPrepSection monster={monster} lang={lang} t={t} />

      <div className="journal-section">
        <h3 className="journal-section-title">
          <ShieldAlert size={14} />
          {t.elementsAilmentsHeading}
        </h3>
        <div className="tag-cloud">
          {(monster.elementsEn || []).length === 0 &&
          (monster.ailmentsEn || []).length === 0 ? (
            <span className="parchment-tag">{t.physicalAttacks}</span>
          ) : (
            <>
              {(monster.elementsEn || []).map((el) => {
                const k = el.toLowerCase();
                const meta = ELEMENTS_META[k];
                return (
                  <span
                    key={`el-${el}`}
                    className="parchment-tag"
                    style={
                      meta
                        ? {
                            background: meta.bg,
                            borderColor: meta.border,
                            color: meta.color,
                          }
                        : undefined
                    }
                  >
                    {meta?.symbol || '✦'} {t.elementPrefix}{' '}
                    {translateElement(el, lang)}
                  </span>
                );
              })}
              {(monster.ailmentsEn || []).map((ail) => (
                <span key={`ail-${ail}`} className="parchment-tag">
                  ⚠️ {translateAilment(ail, lang)}
                </span>
              ))}
            </>
          )}
        </div>
      </div>

      {(monster.resistances || []).length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">{t.resistancesHeading}</h3>
          <div className="tag-cloud">
            {monster.resistances.map((r) => (
              <span key={r} className="parchment-tag">
                🛡️ {translateElement(r, lang)}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EcologySection({
  monster,
  relatedMonsters,
  onSelectMonster,
  lang,
  t,
}) {
  const isEn = lang === 'en';
  const summaryText = isEn
    ? monster.summaryEn || monster.summaryPt
    : monster.summaryPt;
  const loreText = isEn
    ? monster.loreEn || monster.summaryEn || monster.lorePt
    : monster.lorePt;
  const tipText = isEn ? monster.tipsEn || '' : monster.tipsPt;
  const habitats =
    isEn && monster.habitatsEn?.length > 0
      ? monster.habitatsEn
      : monster.habitatsPt || [];

  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <ScrollText size={14} />
          {t.summaryHeading}
        </h3>
        <p className="journal-lead">{summaryText}</p>
      </div>

      <div className="ornamental-divider">❖</div>

      <div className="journal-section">
        <h3 className="journal-section-title">{t.loreHeading}</h3>
        <p className="journal-paragraph">{loreText}</p>
      </div>

      {tipText && (
        <div className="journal-section">
          <h3 className="journal-section-title">{t.tipsHeading}</h3>
          <div className="hunter-tip-box">{tipText}</div>
        </div>
      )}

      {habitats.length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <MapPin size={14} />
            {t.habitatsHeading}
          </h3>
          <div className="tag-cloud">
            {habitats.map((hab) => (
              <span key={hab} className="parchment-tag">
                🗺️ {hab}
              </span>
            ))}
          </div>
        </div>
      )}

      {relatedMonsters.length > 0 && (
        <div className="journal-section">
          <h3 className="journal-section-title">
            <GitBranch size={14} />
            {t.relatedHeading(relatedMonsters.length)}
          </h3>
          <div className="related-monsters-grid">
            {relatedMonsters.map((rel) => (
              <button
                key={rel.id}
                type="button"
                className="related-monster-chip"
                onClick={() => onSelectMonster(rel.id)}
                title={rel.name}
              >
                <span className="related-chip-icon-wrap">
                  <MonsterImage
                    src={rel.iconUrl}
                    fallbackSrc={rel.renderUrl}
                    alt={rel.name}
                    className="related-chip-icon"
                  />
                </span>
                <span className="related-chip-name">{rel.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function GamesSection({ monster, lang, t, onOpenItem, compact = false }) {
  const isEn = lang === 'en';
  const games = useMemo(() => monster.games || [], [monster.games]);
  const defaultGame = useMemo(
    () => games.find((g) => hasGameDatabase(g)) || games[0] || '',
    [games]
  );

  const [selectedGame, setSelectedGame] = useState(defaultGame);
  const [subTab, setSubTab] = useState('drops'); // 'drops' | 'quests'
  const [rankFilter, setRankFilter] = useState('all');
  const [loadedMap, setLoadedMap] = useState({});

  const activeGame = games.includes(selectedGame) ? selectedGame : defaultGame;
  const supported = hasGameDatabase(activeGame);
  const gameData = loadedMap[activeGame] || null;

  useEffect(() => {
    if (compact || !supported || !activeGame || loadedMap[activeGame]) return;
    let alive = true;
    loadGameData(activeGame).then((data) => {
      if (!alive || !data) return;
      setLoadedMap((prev) => ({ ...prev, [activeGame]: data }));
    });
    return () => {
      alive = false;
    };
  }, [activeGame, supported, compact, loadedMap]);

  if (compact) {
    return (
      <div className="journal-section" style={{ marginBottom: 0 }}>
        <h3 className="journal-section-title">
          <Gamepad2 size={14} />
          {t.gamesHeading(games.length)}
        </h3>
        <div className="games-list">
          {games.map((game) => {
            const meta = GAMES_META[game];
            const genLabel = isEn ? meta?.genEn : meta?.gen;
            const gStars = monster.starsByGame?.[game];
            return (
              <div key={game} className="game-entry-card">
                <div>
                  <div className="game-entry-title">
                    {meta?.short || game}
                    {gStars ? (
                      <span className="game-star-inline"> • {gStars}★</span>
                    ) : null}
                  </div>
                  <div className="game-entry-sub">
                    {game} {genLabel ? `• ${genLabel}` : ''}
                  </div>
                </div>
                {meta?.year && (
                  <span
                    className="game-year-seal"
                    style={{ background: meta.color }}
                  >
                    {meta.year}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  const monsterGameData = gameData?.monsters?.[monster.id] || null;
  const drops = monsterGameData?.drops || [];
  const quests = monsterGameData?.quests || [];

  const ranks = Array.from(new Set(drops.map((d) => d.rank).filter(Boolean)));

  const effectiveRank = ranks.includes(rankFilter) ? rankFilter : 'all';
  const filteredDrops =
    effectiveRank === 'all'
      ? drops
      : drops.filter((d) => d.rank === effectiveRank);

  const isLoading = supported && !gameData;

  return (
    <div className="journal-section" style={{ marginBottom: 0 }}>
      <h3 className="journal-section-title">
        <Gamepad2 size={14} />
        {t.gamesHeading(games.length)}
      </h3>

      <div className="combo-game-pills" style={{ marginBottom: 8 }}>
        {games.map((game) => {
          const meta = GAMES_META[game];
          const isSelected = game === activeGame;
          const gStars = monster.starsByGame?.[game];
          return (
            <button
              key={game}
              type="button"
              className={`ink-chip ${isSelected ? 'active' : ''}`}
              onClick={() => {
                setSelectedGame(game);
                setRankFilter('all');
              }}
            >
              <span>{meta?.short || game}</span>
              {gStars ? (
                <strong style={{ marginLeft: 2 }}>• {gStars}★</strong>
              ) : null}
            </button>
          );
        })}
      </div>

      {monster.starsByGame?.[activeGame] && (
        <div className="game-star-banner">
          <span>
            {isEn
              ? `Threat Rating in ${GAMES_META[activeGame]?.short || activeGame}:`
              : `Nível em ${GAMES_META[activeGame]?.short || activeGame}:`}
          </span>
          <strong className="game-star-banner-val">
            {monster.starsByGame[activeGame]}★
          </strong>
        </div>
      )}

      {!supported ? (
        <div className="hunter-tip-box">
          {isEn
            ? `${GAMES_META[activeGame]?.short || activeGame}: detailed drop tables & quests are available for MH Wilds, MH World/Iceborne, MH Rise, MHGU, and MH4U.`
            : `${GAMES_META[activeGame]?.short || activeGame}: tabelas detalhadas de drops (%) e quests estão disponíveis para MH Wilds, MH World/Iceborne, MH Rise, MHGU e MH4U.`}
        </div>
      ) : isLoading ? (
        <div className="empty-parchment" style={{ padding: '18px 8px' }}>
          <Loader2 size={18} className="spin-icon" />{' '}
          {isEn
            ? `Loading ${GAMES_META[activeGame]?.short} drops & quests...`
            : `Carregando drops e quests de ${GAMES_META[activeGame]?.short}...`}
        </div>
      ) : (
        <div>
          <div className="game-subtabs-row">
            <button
              type="button"
              className={`wax-btn ${subTab === 'drops' ? 'active' : ''}`}
              onClick={() => setSubTab('drops')}
            >
              <Package size={12} />
              {isEn ? `Drops & % (${drops.length})` : `Drops & % (${drops.length})`}
            </button>
            <button
              type="button"
              className={`wax-btn ${subTab === 'quests' ? 'active' : ''}`}
              onClick={() => setSubTab('quests')}
            >
              <Scroll size={12} />
              Quests ({quests.length})
            </button>
          </div>

          {subTab === 'drops' ? (
            drops.length === 0 ? (
              <p className="journal-paragraph" style={{ fontStyle: 'italic', color: 'var(--ink-muted)' }}>
                {isEn
                  ? 'No detailed drop percentages recorded for this monster in this title.'
                  : 'Sem tabela de porcentagem de drop registrada para este monstro neste título.'}
              </p>
            ) : (
              <div>
                {ranks.length > 1 && (
                  <div className="quick-filter-row" style={{ marginBottom: 7 }}>
                    <button
                      type="button"
                      className={`ink-chip ${effectiveRank === 'all' ? 'active' : ''}`}
                      onClick={() => setRankFilter('all')}
                    >
                      {isEn ? 'All Ranks' : 'Todos'}
                    </button>
                    {ranks.map((rk) => (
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
                        <th>Rank</th>
                        <th>{isEn ? 'Method' : 'Método'}</th>
                        <th>{isEn ? 'Qty' : 'Qtd'}</th>
                        <th>%</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredDrops.slice(0, 60).map((d, idx) => {
                        const itemMeta = gameData?.items?.find(
                          (it) => it.id === d.itemId
                        );
                        return (
                          <tr key={`${d.itemId}-${d.rank}-${d.method}-${idx}`}>
                            <td>
                              <button
                                type="button"
                                className="table-link-btn table-link-btn--with-icon"
                                onClick={() =>
                                  onOpenItem && onOpenItem(activeGame, d.itemId)
                                }
                                title={
                                  isEn
                                    ? 'Open item in Compendium'
                                    : 'Abrir item no Compêndio'
                                }
                              >
                                <ItemIcon icon={itemMeta?.icon} size={20} />
                                <span>
                                  {formatItemLabel(d.item, d.itemPt, lang)}
                                </span>
                              </button>
                            </td>
                            <td>
                              <span className="hz-tag">{d.rank}</span>
                            </td>
                            <td>{isEn ? d.method : d.methodPt || d.method}</td>
                            <td>×{d.qty || 1}</td>
                            <td className="hz-high">{d.chance}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          ) : quests.length === 0 ? (
            <p className="journal-paragraph" style={{ fontStyle: 'italic', color: 'var(--ink-muted)' }}>
              {isEn
                ? 'No quests listed for this monster in this title.'
                : 'Nenhuma quest listada para este monstro neste título.'}
            </p>
          ) : (
            <div className="games-list">
              {quests.slice(0, 40).map((q, idx) => (
                <div key={`${q.name}-${idx}`} className="game-entry-card">
                  <div>
                    <div className="game-entry-title">
                      {isEn ? q.name : q.namePt || q.name}
                    </div>
                    <div className="game-entry-sub">
                      {q.rank}
                      {q.stars ? ` • ${q.stars}` : ''}
                      {q.location
                        ? ` • ${isEn ? q.location : q.locationPt || q.location}`
                        : ''}
                    </div>
                  </div>
                  <span className="hz-tag">{q.type || 'Hunt'}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PersonalNotesSection({
  monster,
  noteText,
  onChangeNote,
  hasMiniCrown,
  hasGoldCrown,
  onToggleMiniCrown,
  onToggleGoldCrown,
  t,
}) {
  return (
    <div>
      <div className="journal-section">
        <h3 className="journal-section-title">
          <Crown size={14} />
          {t.crownsHeading}
        </h3>
        <div className="crown-toggle-grid">
          <button
            type="button"
            className={`crown-card-btn ${hasMiniCrown ? 'active-mini' : ''}`}
            onClick={() => onToggleMiniCrown(monster.id)}
          >
            <Crown size={16} />
            <div>
              <strong>{t.miniCrown}</strong>
              <span>
                {monster.size?.mini
                  ? `≤ ${(monster.size.mini / 100).toFixed(2)} m`
                  : hasMiniCrown
                    ? t.recorded
                    : t.markObtained}
              </span>
            </div>
          </button>

          <button
            type="button"
            className={`crown-card-btn ${hasGoldCrown ? 'active-gold' : ''}`}
            onClick={() => onToggleGoldCrown(monster.id)}
          >
            <Crown size={16} />
            <div>
              <strong>{t.goldCrown}</strong>
              <span>
                {monster.size?.gold
                  ? `≥ ${(monster.size.gold / 100).toFixed(2)} m`
                  : hasGoldCrown
                    ? t.recorded
                    : t.markObtained}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="journal-section">
        <h3 className="journal-section-title">
          <Feather size={14} />
          {t.notesHeading}
        </h3>
        <textarea
          className="ink-notebook-textarea"
          rows={7}
          placeholder={t.notesPlaceholder(monster.name)}
          value={noteText || ''}
          onChange={(e) => onChangeNote(monster.id, e.target.value)}
        />
        <p className="ink-notebook-hint">{t.notesHint}</p>
      </div>
    </div>
  );
}

export default function MonsterDossierPage({
  monster,
  allMonsters,
  onSelectMonster,
  onOpenItem,
  activeTab,
  onTabChange,
  isSpreadMode,
  onToggleSpread,
  isMobile,
  onMobileBack,
  flipKey,
  flipDirection,
  isFavorite,
  isHunted,
  hasMiniCrown,
  hasGoldCrown,
  personalNote,
  onToggleFavorite,
  onToggleHunted,
  onToggleMiniCrown,
  onToggleGoldCrown,
  onChangeNote,
  onShareMonster,
  shareCopied,
  onStartCompareWith,
  onOpenLightbox,
  onPrev,
  onNext,
  currentIndex,
  totalFiltered,
  lang = 'pt',
}) {
  const t = UI[lang] || UI.pt;
  const touchStartRef = useRef(null);
  const relatedMonsters = useMemo(
    () => getRelatedMonsters(monster, allMonsters),
    [monster, allMonsters]
  );

  const handleTouchStart = (e) => {
    if (!isMobile || e.touches.length !== 1) return;
    const target = e.target;
    if (
      target?.closest?.(
        '.notes-tabs, .hitzone-table-wrap, button, a, input, textarea, select'
      )
    ) {
      touchStartRef.current = null;
      return;
    }
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      time: Date.now(),
    };
  };

  const handleTouchEnd = (e) => {
    if (!isMobile || !touchStartRef.current || e.changedTouches.length !== 1) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    const dt = Date.now() - touchStartRef.current.time;
    touchStartRef.current = null;

    if (
      dt < 550 &&
      Math.abs(dx) > 88 &&
      Math.abs(dy) < 48 &&
      Math.abs(dx) > Math.abs(dy) * 2.2
    ) {
      if (dx < 0) {
        onNext();
      } else {
        onPrev();
      }
    }
  };

  if (!monster) {
    return (
      <section className="parchment-page parchment-page--right">
        <div className="empty-parchment">{t.emptyIndex}</div>
      </section>
    );
  }

  const dangerCount = monster.danger
    ? Math.max(1, Math.min(10, Math.round(monster.danger)))
    : null;

  const animClass =
    flipKey > 0
      ? flipDirection === 'prev'
        ? 'page-turn-backward'
        : 'page-turn-forward'
      : '';

  const hasPersonalContent =
    Boolean(personalNote && personalNote.trim()) || hasMiniCrown || hasGoldCrown;

  const renderPortrait = (fullPlate = false) => (
    <div
      className="portrait-frame"
      onClick={() => onOpenLightbox(monster)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpenLightbox(monster);
      }}
      title={t.expand}
    >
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
      <span className="portrait-zoom-hint">
        <Maximize2 size={10} />
        {fullPlate ? t.expand : t.zoom}
      </span>
    </div>
  );

  const renderTitleBlock = () => (
    <div className="monster-title-block">
      <span className="species-tag">
        {formatSpecies(monster.speciesEn, lang)}
      </span>
      <h1 className="monster-name-heading">{monster.name}</h1>
      {lang === 'pt' && monster.titlePt && (
        <p className="monster-epithet">“{monster.titlePt}”</p>
      )}

      <div className="dossier-quick-stats">
        {dangerCount && (
          <span className="stat-seal">
            {t.threat}
            <strong className="danger-stars">{dangerCount}/10</strong>
          </span>
        )}
        <span className="stat-seal">
          <Gamepad2 size={12} />
          {monster.games?.length || 1}{' '}
          {(monster.games?.length || 1) === 1 ? t.titleSingular : t.titlePlural}
        </span>
        {monster.size?.base && (
          <span className="stat-seal">
            <Ruler size={12} />
            {(monster.size.base / 100).toFixed(1)} m
          </span>
        )}
      </div>

      <div className="dossier-action-row">
        <button
          type="button"
          className={`wax-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => onToggleFavorite(monster.id)}
        >
          <Star size={11} fill={isFavorite ? 'currentColor' : 'none'} />
          {isFavorite ? t.favorited : t.favorite}
        </button>
        <button
          type="button"
          className={`wax-btn ${isHunted ? 'active' : ''}`}
          onClick={() => onToggleHunted(monster.id)}
        >
          <CheckCircle2 size={11} />
          {isHunted ? t.huntedDone : t.huntedMark}
        </button>
        <button
          type="button"
          className={`wax-btn ${shareCopied ? 'active' : ''}`}
          onClick={() => onShareMonster(monster)}
        >
          {shareCopied ? <Check size={11} /> : <Share2 size={11} />}
          {shareCopied ? t.copied : t.share}
        </button>
        <button
          type="button"
          className="wax-btn"
          onClick={() => onStartCompareWith(monster.id)}
        >
          <Swords size={11} />
          {t.duel}
        </button>
        {!isMobile && (
          <button
            type="button"
            className="wax-btn"
            onClick={onToggleSpread}
          >
            {isSpreadMode ? <ArrowLeft size={11} /> : <BookOpen size={11} />}
            {isSpreadMode ? t.indexShort : t.twoPagesShort}
          </button>
        )}
      </div>
    </div>
  );

  // ====== TWO-PAGE ILLUMINATED SPREAD MODE (DESKTOP ONLY) ======
  if (!isMobile && isSpreadMode) {
    return (
      <>
        <section
          key={`spread-left-${monster.id}-${flipKey}`}
          className={`parchment-page parchment-page--left ${animClass}`}
          aria-label={monster.name}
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
              <h2 className="page-title">
                <BookOpen size={17} />
                {t.ecologicalPlate}
              </h2>
              <button
                type="button"
                className="page-nav-btn"
                onClick={onToggleSpread}
              >
                <ArrowLeft size={13} />
                {t.indexShort}
              </button>
            </div>

            <div className="dossier-hero full-plate">
              {renderPortrait(true)}
              {renderTitleBlock()}
            </div>

            <div className="spread-games-strip" style={{ marginTop: 10 }}>
              <GamesSection monster={monster} lang={lang} t={t} compact />
            </div>

            <div className="page-footer">
              <button
                type="button"
                className="page-nav-btn"
                onClick={onPrev}
                disabled={totalFiltered <= 1}
              >
                <ChevronLeft size={14} />
                {t.prev}
              </button>
              <span>{t.recordOf(currentIndex + 1, totalFiltered)}</span>
            </div>
          </div>
        </section>

        <section
          key={`spread-right-${monster.id}-${flipKey}`}
          className={`parchment-page parchment-page--right ${animClass}`}
          aria-label={t.huntersNotes}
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
              <h2 className="page-title">
                <ScrollText size={17} />
                {t.huntersNotes}
              </h2>
              <span className="page-counter">Fólio II</span>
            </div>

            <div className="notes-scroll-area">
              <EcologySection
                monster={monster}
                relatedMonsters={relatedMonsters}
                onSelectMonster={onSelectMonster}
                lang={lang}
                t={t}
              />
              <div className="ornamental-divider">⚔</div>
              <WeaknessSection monster={monster} lang={lang} t={t} />
              <div className="ornamental-divider">✒</div>
              <PersonalNotesSection
                monster={monster}
                noteText={personalNote}
                onChangeNote={onChangeNote}
                hasMiniCrown={hasMiniCrown}
                hasGoldCrown={hasGoldCrown}
                onToggleMiniCrown={onToggleMiniCrown}
                onToggleGoldCrown={onToggleGoldCrown}
                t={t}
              />
            </div>

            <div className="page-footer">
              <span>{t.huntersGuild}</span>
              <button
                type="button"
                className="page-nav-btn"
                onClick={onNext}
                disabled={totalFiltered <= 1}
              >
                {t.next}
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </section>
      </>
    );
  }

  // ====== RIGHT-PAGE (DESKTOP) OR FULL-PAGE (MOBILE WITH SWIPE) ======
  return (
    <section
      key={`dossier-${monster.id}-${flipKey}`}
      className={`parchment-page parchment-page--right ${animClass}`}
      aria-label={monster.name}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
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
              onClick={onMobileBack}
            >
              <ArrowLeft size={13} />
              {t.backToIndex}
            </button>
          ) : (
            <h2 className="page-title">
              <ScrollText size={17} />
              {t.huntersNotes}
            </h2>
          )}
          <span className="page-counter">
            #{String(currentIndex + 1).padStart(3, '0')} / {totalFiltered}
          </span>
        </div>

        <div className="dossier-hero">
          {renderPortrait(false)}
          {renderTitleBlock()}
        </div>

        <div className="notes-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ecology'}
            className={`notes-tab-btn ${activeTab === 'ecology' ? 'active' : ''}`}
            onClick={() => onTabChange('ecology')}
          >
            <ScrollText size={12} />
            {t.tabHistory}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'weaknesses'}
            className={`notes-tab-btn ${
              activeTab === 'weaknesses' ? 'active' : ''
            }`}
            onClick={() => onTabChange('weaknesses')}
          >
            <Flame size={12} />
            {t.tabWeaknesses}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'games'}
            className={`notes-tab-btn ${activeTab === 'games' ? 'active' : ''}`}
            onClick={() => onTabChange('games')}
          >
            <Gamepad2 size={12} />
            {t.tabGames} ({monster.games?.length || 0})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'notes'}
            className={`notes-tab-btn ${activeTab === 'notes' ? 'active' : ''}`}
            onClick={() => onTabChange('notes')}
          >
            <Feather size={12} />
            {t.tabNotes}
            {hasPersonalContent && <span className="tab-ink-dot" />}
          </button>
        </div>

        <div className="notes-scroll-area">
          {activeTab === 'ecology' && (
            <EcologySection
              monster={monster}
              relatedMonsters={relatedMonsters}
              onSelectMonster={onSelectMonster}
              lang={lang}
              t={t}
            />
          )}
          {activeTab === 'weaknesses' && (
            <WeaknessSection monster={monster} lang={lang} t={t} />
          )}
          {activeTab === 'games' && (
            <GamesSection
              monster={monster}
              lang={lang}
              t={t}
              onOpenItem={onOpenItem}
            />
          )}
          {activeTab === 'notes' && (
            <PersonalNotesSection
              monster={monster}
              noteText={personalNote}
              onChangeNote={onChangeNote}
              hasMiniCrown={hasMiniCrown}
              hasGoldCrown={hasGoldCrown}
              onToggleMiniCrown={onToggleMiniCrown}
              onToggleGoldCrown={onToggleGoldCrown}
              t={t}
            />
          )}
        </div>

        <div className="page-footer">
          <button
            type="button"
            className="page-nav-btn"
            onClick={onPrev}
            disabled={totalFiltered <= 1}
          >
            <ChevronLeft size={13} />
            {t.prev}
          </button>
          <span>{isMobile ? t.swipeHint : t.keysHint}</span>
          <button
            type="button"
            className="page-nav-btn"
            onClick={onNext}
            disabled={totalFiltered <= 1}
          >
            {t.next}
            <ChevronRight size={13} />
          </button>
        </div>
      </div>
    </section>
  );
}
