import { useState, useMemo } from 'react';
import { Crosshair, Flame, Shield, Scissors, Sparkles } from 'lucide-react';

const ELEM_META = [
  { key: 'fire', symbol: '🔥', pt: 'Fogo', en: 'Fire', color: '#c84b31' },
  { key: 'water', symbol: '💧', pt: 'Água', en: 'Water', color: '#2b7bb9' },
  { key: 'thunder', symbol: '⚡', pt: 'Raio', en: 'Thunder', color: '#b78900' },
  { key: 'ice', symbol: '❄️', pt: 'Gelo', en: 'Ice', color: '#2e8fa5' },
  { key: 'dragon', symbol: '🐉', pt: 'Dragão', en: 'Dragon', color: '#6b3fa0' },
];

function getBodyPlan(speciesEn = '') {
  const s = String(speciesEn || '').toLowerCase();
  if (
    s.includes('flying') ||
    s.includes('bird') ||
    s.includes('piscine')
  ) {
    return 'wyvern';
  }
  if (
    s.includes('elder') ||
    s.includes('construct') ||
    s.includes('???')
  ) {
    return 'dragon';
  }
  if (
    s.includes('leviathan') ||
    s.includes('snake') ||
    s.includes('carapaceon') ||
    s.includes('temnoceran') ||
    s.includes('neopteron') ||
    s.includes('cephalopod')
  ) {
    return 'serpent';
  }
  return 'beast';
}

// Hotspot anchor coordinates on a 360x190 SVG canvas per body plan
const PLAN_ANCHORS = {
  wyvern: {
    head: { x: 64, y: 66 },
    neck: { x: 102, y: 84 },
    wings: { x: 174, y: 42 },
    back: { x: 176, y: 92 },
    chest: { x: 142, y: 118 },
    forelegs: { x: 122, y: 138 },
    hindlegs: { x: 186, y: 144 },
    tail: { x: 300, y: 126 },
  },
  dragon: {
    head: { x: 58, y: 62 },
    neck: { x: 96, y: 82 },
    wings: { x: 184, y: 38 },
    back: { x: 180, y: 88 },
    chest: { x: 138, y: 112 },
    forelegs: { x: 112, y: 144 },
    hindlegs: { x: 204, y: 144 },
    tail: { x: 308, y: 118 },
  },
  beast: {
    head: { x: 66, y: 68 },
    neck: { x: 104, y: 82 },
    wings: { x: 164, y: 54 },
    back: { x: 178, y: 74 },
    chest: { x: 138, y: 118 },
    forelegs: { x: 112, y: 144 },
    hindlegs: { x: 204, y: 144 },
    tail: { x: 304, y: 114 },
  },
  serpent: {
    head: { x: 56, y: 80 },
    neck: { x: 98, y: 90 },
    wings: { x: 158, y: 62 },
    back: { x: 168, y: 86 },
    chest: { x: 136, y: 122 },
    forelegs: { x: 108, y: 142 },
    hindlegs: { x: 206, y: 140 },
    tail: { x: 306, y: 112 },
  },
};

function classifyZoneRegion(partEn = '', partPt = '') {
  const s = `${partEn} ${partPt}`.toLowerCase();
  if (/\b(tail|cauda|tip|ponta da cauda|stinger)\b/.test(s)) return 'tail';
  if (/\b(head|cabe[cç]a|horn|chifre|face|rosto|snout|focinho|jaw|mand[ií]bula|beak|bico|crest|crista|crown|ear|orelha|mouth|boca|mane|juba|nose)\b/.test(s)) {
    return 'head';
  }
  if (/\b(neck|pesco[cç]o|throat|garganta|gullet|saco vocal)\b/.test(s)) {
    return 'neck';
  }
  if (/\b(wing|asa|mantle|webbing|feather|plume|fin|barbatana)\b/.test(s)) {
    return 'wings';
  }
  if (/\b(back|costas|dorsal|shell|casco|carapace|carapa[cç]a|spine|espinha|hump|shell)\b/.test(s)) {
    return 'back';
  }
  if (/\b(foreleg|front leg|arm|bra[cç]o|pata dianteira|claw|garra|hand|m[aã]o|fist|punho|pincer|pin[cç]a)\b/.test(s)) {
    return 'forelegs';
  }
  if (/\b(hindleg|back leg|hind leg|leg|perna|pata traseira|foot|p[eé]|thigh)\b/.test(s)) {
    return 'hindlegs';
  }
  if (/\b(chest|peito|belly|barriga|abdomen|abd[oô]men|torso|body|corpo|stomach|est[oô]mago|underside)\b/.test(s)) {
    return 'chest';
  }
  return 'chest';
}

function getBestElement(hz) {
  let best = ELEM_META[0];
  let bestVal = -1;
  for (const el of ELEM_META) {
    const v = Number(hz[el.key] || 0);
    if (v > bestVal) {
      bestVal = v;
      best = el;
    }
  }
  return { ...best, value: Math.max(0, bestVal) };
}

function getTier(val, isElementMode) {
  if (isElementMode) {
    if (val >= 20) return 'weak';
    if (val >= 12) return 'mid';
    return 'hard';
  }
  if (val >= 45) return 'weak';
  if (val >= 30) return 'mid';
  return 'hard';
}

function MonsterSilhouetteSvg({ plan }) {
  if (plan === 'wyvern') {
    return (
      <g className="anatomy-silhouette">
        {/* Back wing */}
        <path
          d="M158 88 C164 42, 214 14, 266 20 C246 40, 238 56, 224 70 C208 66, 194 74, 182 88 Z"
          className="anatomy-wing-back"
        />
        {/* Main body, neck, head, tail */}
        <path
          d="M42 66 C48 52, 68 48, 84 56 C96 62, 108 72, 126 78 C150 82, 186 80, 214 96 C236 108, 268 118, 316 116 C328 116, 336 122, 342 128 C328 134, 310 134, 290 132 C258 130, 230 124, 206 126 C188 128, 166 132, 140 126 C116 120, 100 104, 86 92 C74 84, 58 86, 44 80 C38 76, 38 70, 42 66 Z"
          className="anatomy-body"
        />
        {/* Horns/crest */}
        <path d="M58 54 L46 40 L68 50 Z M72 52 L66 36 L82 52 Z" className="anatomy-accent" />
        {/* Front wing */}
        <path
          d="M138 88 C126 48, 152 18, 218 14 C202 36, 198 52, 210 68 C192 64, 178 72, 170 86 C158 82, 148 84, 138 88 Z"
          className="anatomy-wing-front"
        />
        {/* Wing ribs */}
        <path
          d="M152 80 L176 28 M164 80 L204 28 M174 82 L204 54"
          className="anatomy-rib"
        />
        {/* Legs */}
        <path
          d="M168 122 L156 146 L170 162 L154 166 L142 150 L150 124 Z"
          className="anatomy-limb-back"
        />
        <path
          d="M192 122 L182 148 L198 164 L182 168 L170 150 L178 122 Z"
          className="anatomy-limb"
        />
        {/* Tail spikes */}
        <path d="M312 117 L324 106 L326 118 Z M294 118 L302 108 L306 119 Z" className="anatomy-accent" />
      </g>
    );
  }

  if (plan === 'dragon') {
    return (
      <g className="anatomy-silhouette">
        {/* Back wing */}
        <path
          d="M164 84 C178 38, 224 12, 276 18 C258 40, 248 56, 232 72 C214 68, 198 74, 184 86 Z"
          className="anatomy-wing-back"
        />
        {/* Main quadruped dragon body */}
        <path
          d="M36 62 C44 48, 66 44, 82 54 C96 62, 110 74, 130 78 C160 80, 196 80, 224 94 C248 106, 282 116, 326 108 C336 106, 344 112, 346 118 C332 126, 308 130, 280 126 C250 122, 228 122, 206 124 C178 126, 148 126, 122 122 C104 114, 92 98, 80 86 C66 78, 52 80, 40 74 C34 70, 33 66, 36 62 Z"
          className="anatomy-body"
        />
        {/* Elder Dragon Crown Horns */}
        <path d="M54 50 L36 32 L64 46 Z M68 48 L58 28 L78 48 Z" className="anatomy-accent" />
        {/* Front wing */}
        <path
          d="M144 84 C138 40, 168 14, 232 12 C214 34, 208 50, 218 68 C198 64, 184 72, 174 84 Z"
          className="anatomy-wing-front"
        />
        <path d="M158 76 L186 24 M170 76 L216 24" className="anatomy-rib" />
        {/* Forelegs */}
        <path
          d="M126 116 L108 144 L98 164 L112 166 L124 146 L138 120 Z"
          className="anatomy-limb"
        />
        {/* Hindlegs */}
        <path
          d="M208 118 L218 144 L204 164 L220 166 L232 146 L222 118 Z"
          className="anatomy-limb"
        />
      </g>
    );
  }

  if (plan === 'serpent') {
    return (
      <g className="anatomy-silhouette">
        {/* Dorsal fin / shell crest */}
        <path
          d="M118 76 C140 50, 186 48, 218 76 C192 78, 152 78, 118 76 Z"
          className="anatomy-wing-front"
        />
        {/* Sleek serpentine / armored body */}
        <path
          d="M34 80 C44 64, 68 62, 86 72 C108 82, 140 74, 174 78 C206 82, 232 98, 260 104 C284 110, 314 102, 342 96 C334 114, 312 126, 282 126 C248 126, 224 120, 198 126 C168 132, 134 134, 108 122 C88 112, 74 100, 56 96 C44 94, 34 88, 34 80 Z"
          className="anatomy-body"
        />
        {/* Forelimbs / claws */}
        <path d="M116 118 L96 144 L108 158 L122 144 L132 122 Z" className="anatomy-limb" />
        {/* Hindlimbs */}
        <path d="M204 120 L214 146 L200 158 L224 156 L222 120 Z" className="anatomy-limb" />
        {/* Tail fin */}
        <path d="M322 102 L348 88 L344 116 L320 116 Z" className="anatomy-accent" />
      </g>
    );
  }

  // Default: 'beast' (Brute Wyvern, Fanged Wyvern, Fanged Beast, Amphibian)
  return (
    <g className="anatomy-silhouette">
      {/* Dorsal ridge / mane */}
      <path
        d="M84 62 C110 46, 156 44, 198 64 L188 78 L92 78 Z"
        className="anatomy-wing-front"
      />
      {/* Heavy muscular body, jaw, tail */}
      <path
        d="M38 66 C46 50, 72 48, 92 58 C114 66, 150 62, 188 68 C218 74, 244 94, 276 102 C300 108, 326 104, 344 98 C336 118, 312 128, 282 126 C252 124, 228 124, 206 128 C178 132, 144 134, 116 124 C96 116, 84 102, 70 92 C56 88, 42 84, 38 74 Z"
        className="anatomy-body"
      />
      {/* Heavy jaw / tusk */}
      <path d="M46 80 L38 92 L58 88 Z" className="anatomy-accent" />
      {/* Muscular foreleg */}
      <path
        d="M122 118 L102 146 L94 166 L112 166 L124 146 L138 122 Z"
        className="anatomy-limb"
      />
      {/* Muscular hindleg */}
      <path
        d="M204 120 L216 144 L200 166 L222 166 L234 144 L222 120 Z"
        className="anatomy-limb"
      />
    </g>
  );
}

export default function MonsterWeaknessDiagram({
  monster,
  hitzones = [],
  breaks = [],
  lang = 'pt',
}) {
  const isEn = lang === 'en';
  const [dmgMode, setDmgMode] = useState('cut'); // 'cut' | 'blunt' | 'shot' | 'elem'
  const [selectedRegion, setSelectedRegion] = useState(null);

  const plan = getBodyPlan(monster?.speciesEn || monster?.speciesPt);
  const anchors = PLAN_ANCHORS[plan] || PLAN_ANCHORS.beast;

  // Normalize rows from either Kiranico physiology (numeric 0..100) or species fallback (0..3 stars -> scaled)
  const regionNodes = useMemo(() => {
    const rawRows =
      hitzones.length > 0
        ? hitzones
        : (monster?.hitzones?.parts || []).map((p) => ({
            partEn: p.partEn || p.part,
            partPt: p.partPt || p.partEn || p.part,
            cut: (p.sever || 0) * 20,
            blunt: (p.blunt || 0) * 20,
            shot: (p.shot || 0) * 20,
            fire: (monster.elementWeaknesses?.fire || 0) * 8,
            water: (monster.elementWeaknesses?.water || 0) * 8,
            thunder: (monster.elementWeaknesses?.thunder || 0) * 8,
            ice: (monster.elementWeaknesses?.ice || 0) * 8,
            dragon: (monster.elementWeaknesses?.dragon || 0) * 8,
            ko: /head|cabe/i.test(p.partEn || '') ? 100 : 0,
            breakable: p.breakable,
            severable: p.severable,
          }));

    const byRegion = new Map();
    for (const row of rawRows) {
      const region = classifyZoneRegion(row.partEn, row.partPt);
      const bestEl = getBestElement(row);
      const score =
        dmgMode === 'elem'
          ? bestEl.value
          : Number(row[dmgMode] || 0);

      const prev = byRegion.get(region);
      // Keep the highest-value hitzone row for each anatomical region
      if (!prev || score > prev.score) {
        byRegion.set(region, {
          region,
          row,
          score,
          bestEl,
          breakable: Boolean(row.breakable),
          severable: Boolean(row.severable),
          breakInfo: null,
        });
      }
    }

    // Attach break/sever thresholds from physiology.breaks
    for (const b of breaks || []) {
      const region = classifyZoneRegion(b.partEn, b.partPt);
      const node = byRegion.get(region);
      if (node) {
        if (b.wound || b.flinch) node.breakable = true;
        if (b.sever) node.severable = true;
        if (!node.breakInfo) node.breakInfo = b;
      }
    }

    return Array.from(byRegion.values())
      .filter((n) => anchors[n.region])
      .sort((a, b) => b.score - a.score);
  }, [hitzones, breaks, monster, dmgMode, anchors]);

  const activeNode = useMemo(() => {
    if (!regionNodes.length) return null;
    if (selectedRegion) {
      const match = regionNodes.find((n) => n.region === selectedRegion);
      if (match) return match;
    }
    return regionNodes[0];
  }, [regionNodes, selectedRegion]);

  if (!regionNodes.length) return null;

  const isElemMode = dmgMode === 'elem';

  return (
    <div className="journal-section anatomy-diagram-section">
      <div className="anatomy-header">
        <h3 className="journal-section-title" style={{ marginBottom: 0 }}>
          <Crosshair size={14} />
          {isEn
            ? 'Anatomical Weakspot Diagram'
            : 'Diagrama Anatômico de Pontos Fracos'}
        </h3>
        <div className="anatomy-mode-pills">
          {[
            { key: 'cut', label: isEn ? '⚔️ Cut' : '⚔️ Corte' },
            { key: 'blunt', label: isEn ? '🔨 Blunt' : '🔨 Contusão' },
            { key: 'shot', label: isEn ? '🏹 Shot' : '🏹 Distância' },
            { key: 'elem', label: isEn ? '🔥 Elem.' : '🔥 Elem.' },
          ].map((m) => (
            <button
              key={m.key}
              type="button"
              className={`anatomy-mode-btn ${dmgMode === m.key ? 'active' : ''}`}
              onClick={() => setDmgMode(m.key)}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="anatomy-canvas-card">
        <svg
          viewBox="0 0 360 190"
          className="anatomy-svg"
          role="img"
          aria-label={
            isEn
              ? `Anatomical weakness diagram for ${monster.name}`
              : `Diagrama anatômico de fraquezas de ${monster.name}`
          }
        >
          {/* Subtle parchment grid lines like a Guild field sketch */}
          <g className="anatomy-grid" aria-hidden="true">
            <line x1="20" y1="95" x2="340" y2="95" strokeDasharray="3 4" />
            <line x1="180" y1="14" x2="180" y2="176" strokeDasharray="3 4" />
            <ellipse cx="180" cy="166" rx="132" ry="8" className="anatomy-ground" />
          </g>

          <MonsterSilhouetteSvg plan={plan} />

          {/* Interactive anatomical weakspot markers */}
          {regionNodes.map((node) => {
            const pt = anchors[node.region];
            const tier = getTier(node.score, isElemMode);
            const isSelected = activeNode?.region === node.region;
            const displayVal = isElemMode
              ? `${node.bestEl.value}`
              : `${node.score}`;
            const partShort = (isEn ? node.row.partEn : node.row.partPt)
              .replace(/\s*\([^)]*\)/g, '')
              .slice(0, 14);

            return (
              <g
                key={node.region}
                className={`anatomy-hotspot anatomy-hotspot--${tier} ${
                  isSelected ? 'selected' : ''
                }`}
                transform={`translate(${pt.x}, ${pt.y})`}
                onClick={() => setSelectedRegion(node.region)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedRegion(node.region);
                  }
                }}
              >
                {tier === 'weak' && (
                  <circle r="19" className="anatomy-hotspot-pulse" />
                )}
                <circle r={isSelected ? 15.5 : 13.5} className="anatomy-hotspot-circle" />
                <text y="3.5" textAnchor="middle" className="anatomy-hotspot-val">
                  {displayVal}
                </text>
                {node.severable && (
                  <text x="12" y="-10" className="anatomy-mini-icon">
                    ✂️
                  </text>
                )}
                {!node.severable && node.breakable && (
                  <text x="12" y="-10" className="anatomy-mini-icon">
                    💥
                  </text>
                )}
                <rect
                  x="-34"
                  y="16"
                  width="68"
                  height="13"
                  rx="3"
                  className="anatomy-label-bg"
                />
                <text y="25.5" textAnchor="middle" className="anatomy-label-text">
                  {isElemMode ? `${node.bestEl.symbol} ${partShort.slice(0, 10)}` : partShort}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="anatomy-legend">
          <span className="anatomy-legend-item">
            <i className="anatomy-dot anatomy-dot--weak" />
            {isEn
              ? isElemMode
                ? 'Weak (≥20)'
                : 'Weakspot (≥45 WEX)'
              : isElemMode
                ? 'Fraco (≥20)'
                : 'Ponto Fraco (≥45)'}
          </span>
          <span className="anatomy-legend-item">
            <i className="anatomy-dot anatomy-dot--mid" />
            {isEn
              ? isElemMode
                ? 'Moderate (12–19)'
                : 'Moderate (30–44)'
              : isElemMode
                ? 'Moderado (12–19)'
                : 'Moderado (30–44)'}
          </span>
          <span className="anatomy-legend-item">
            <i className="anatomy-dot anatomy-dot--hard" />
            {isEn ? 'Resistant' : 'Resistente'}
          </span>
          <span className="anatomy-legend-item">💥 {isEn ? 'Break' : 'Quebra'}</span>
          <span className="anatomy-legend-item">✂️ {isEn ? 'Sever' : 'Corte'}</span>
        </div>

        {activeNode && (
          <div className="anatomy-inspector">
            <div className="anatomy-inspector-head">
              <strong>
                🎯 {isEn ? activeNode.row.partEn : activeNode.row.partPt}
              </strong>
              <div className="anatomy-inspector-tags">
                {Math.max(
                  activeNode.row.cut || 0,
                  activeNode.row.blunt || 0,
                  activeNode.row.shot || 0
                ) >= 45 && (
                  <span className="anatomy-badge anatomy-badge--wex">
                    <Sparkles size={10} />
                    {isEn ? 'Weakness Exploit!' : 'Ponto Fraco!'}
                  </span>
                )}
                {activeNode.severable && (
                  <span className="anatomy-badge anatomy-badge--sever">
                    <Scissors size={10} />
                    {isEn ? 'Severable' : 'Cortável'}
                  </span>
                )}
                {activeNode.breakable && (
                  <span className="anatomy-badge anatomy-badge--break">
                    <Shield size={10} />
                    {isEn ? 'Breakable' : 'Quebrável'}
                  </span>
                )}
              </div>
            </div>

            <div className="anatomy-inspector-stats">
              <span className={activeNode.row.cut >= 45 ? 'stat-hot' : ''}>
                ⚔️ {isEn ? 'Cut' : 'Corte'}: <strong>{activeNode.row.cut}</strong>
              </span>
              <span className={activeNode.row.blunt >= 45 ? 'stat-hot' : ''}>
                🔨 {isEn ? 'Blunt' : 'Contusão'}: <strong>{activeNode.row.blunt}</strong>
              </span>
              <span className={activeNode.row.shot >= 45 ? 'stat-hot' : ''}>
                🏹 {isEn ? 'Shot' : 'Dist.'}: <strong>{activeNode.row.shot}</strong>
              </span>
              <span className={activeNode.bestEl.value >= 20 ? 'stat-elem' : ''}>
                <Flame size={11} style={{ verticalAlign: '-1px' }} />{' '}
                {activeNode.bestEl.symbol}{' '}
                {isEn ? activeNode.bestEl.en : activeNode.bestEl.pt}:{' '}
                <strong>{activeNode.bestEl.value}</strong>
              </span>
              {activeNode.row.ko > 0 && (
                <span>
                  💫 KO: <strong>{activeNode.row.ko}</strong>
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
