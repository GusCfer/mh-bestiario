import { ELEMENTS_META, STATUS_META, GAME_LIST, GAMES_META } from './mhConstants';

/**
 * Generates an automatic Hunter's Preparation Loadout (weapons, status, items)
 * tailored to a monster's weaknesses, ailments, species, and habitats.
 */
export function buildHunterPrep(monster) {
  if (!monster) return { bestElements: [], bestStatuses: [], items: [] };

  const bestElements = Object.entries(monster.elementWeaknesses || {})
    .filter(([, stars]) => stars >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key, stars]) => ({
      key,
      stars,
      ...(ELEMENTS_META[key] || { label: key, symbol: '✦', color: '#5b2710' }),
    }));

  const bestStatuses = Object.entries(monster.statusWeaknesses || {})
    .filter(([, stars]) => stars >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key, stars]) => ({
      key,
      stars,
      ...(STATUS_META[key] || { label: key, symbol: '✦', color: '#5b2710' }),
    }));

  const items = [];
  const addItem = (icon, name, reason) => {
    if (!items.some((i) => i.name === name)) {
      items.push({ icon, name, reason });
    }
  };

  const ailments = (monster.ailmentsEn || []).map((a) => a.toLowerCase());
  const habitatsJoined = (monster.habitatsPt || []).join(' ').toLowerCase();
  const species = (monster.speciesEn || '').toLowerCase();
  const nameLower = (monster.name || '').toLowerCase();

  // Blights -> Nulberry
  if (
    ailments.some(
      (a) =>
        a.includes('blight') ||
        a.includes('frenzy') ||
        a.includes('effluvium') ||
        a.includes('frostbite')
    )
  ) {
    addItem('🫐', 'Fruta Nula (Nulberry)', 'Remove pragas elementais, eflúvio e frenesi');
  }

  // Poison
  if (ailments.some((a) => a.includes('poison'))) {
    addItem('🧪', 'Remédio Herbal / Antídoto', 'Cura veneno rapidamente sem demorar');
  }

  // Bleeding
  if (ailments.some((a) => a.includes('bleed'))) {
    addItem('🥩', 'Carne Seca (Astera Jerky)', 'Estanca sangramento instantaneamente');
  }

  // Defense Down
  if (ailments.some((a) => a.includes('defen'))) {
    addItem('🛡️', 'Semente de Armadura', 'Anula penalidade de defesa reduzida');
  }

  // Webbed / Snowman / Muddy / Mucus
  if (
    ailments.some(
      (a) =>
        a.includes('web') ||
        a.includes('snow') ||
        a.includes('mud') ||
        a.includes('mucus')
    )
  ) {
    addItem('🧴', 'Limpador (Cleanser)', 'Liberta de teia, neve, lama ou muco');
  }

  // Stench / Soiled
  if (ailments.some((a) => a.includes('stench') || a.includes('soil'))) {
    addItem('🌿', 'Desodorante', 'Remove fedor para voltar a usar poções');
  }

  // Sleep
  if (ailments.some((a) => a.includes('sleep'))) {
    addItem('⚡', 'Bebida Energética', 'Evita cair no sono durante o combate');
  }

  // Flying monsters -> Flash Pod
  if (
    species === 'flying wyvern' ||
    nameLower.includes('kushala') ||
    nameLower.includes('teostra') ||
    nameLower.includes('lunastra') ||
    nameLower.includes('velkhana') ||
    nameLower.includes('malzeno')
  ) {
    addItem('✨', 'Cápsula de Luz (Flash)', 'Derruba monstros em voo para janela de dano');
  }

  // Burrowers -> Sonic Bomb
  if (
    species === 'piscine wyvern' ||
    nameLower.includes('diablos') ||
    nameLower.includes('balahara') ||
    nameLower.includes('nibelsnarf')
  ) {
    addItem('🔊', 'Cápsula Sônica', 'Força o monstro a sair do subsolo/areia');
  }

  // Non-Elder capture gear
  if (species !== 'elder dragon' && species !== 'construct' && species !== '???') {
    addItem('🕸️', 'Armadilha + Tranquilizante', 'Permite imobilizar ou capturar ao mancar');
  } else {
    addItem('💣', 'Mega Bomba Barril', 'Imune a armadilhas; ótimo dano ao despertar');
  }

  // Climate drinks
  if (
    habitatsJoined.includes('vulc') ||
    habitatsJoined.includes('lava') ||
    habitatsJoined.includes('oleídea') ||
    habitatsJoined.includes('deserto') ||
    habitatsJoined.includes('ermo')
  ) {
    addItem('🧊', 'Bebida Fria', 'Protege contra calor extremo do habitat');
  }
  if (
    habitatsJoined.includes('gelo') ||
    habitatsJoined.includes('frígid') ||
    habitatsJoined.includes('neve') ||
    habitatsJoined.includes('tundra') ||
    habitatsJoined.includes('geada')
  ) {
    addItem('☕', 'Bebida Quente', 'Mantém o vigor em regiões glaciais');
  }

  return {
    bestElements,
    bestStatuses,
    items: items.slice(0, 6),
  };
}

/**
 * Computes overall Hunter Rank, per-game progress, and unlockable Guild Seals.
 */
export function computeGuildProgress(monsters, hunterLog) {
  const total = monsters.length || 1;
  const huntedSet = new Set(hunterLog.hunted || []);
  const favSet = new Set(hunterLog.favorites || []);
  const miniSet = new Set(hunterLog.miniCrowns || []);
  const goldSet = new Set(hunterLog.goldCrowns || []);
  const notesCount = Object.values(hunterLog.notes || {}).filter(
    (t) => typeof t === 'string' && t.trim().length > 0
  ).length;

  const huntedCount = huntedSet.size;
  const percent = Math.round((huntedCount / total) * 100);

  let rankTitle = 'Caçador Recruta';
  let rankEmblem = '🥉';
  if (percent >= 85) {
    rankTitle = 'Lenda da Estrela Safira';
    rankEmblem = '💠';
  } else if (percent >= 55) {
    rankTitle = 'Mestre da Guilda';
    rankEmblem = '👑';
  } else if (percent >= 30) {
    rankTitle = 'Caçador de Rank Mestre';
    rankEmblem = '⚜️';
  } else if (percent >= 12) {
    rankTitle = 'Caçador de Rank Alto';
    rankEmblem = '🛡️';
  } else if (huntedCount >= 1) {
    rankTitle = 'Caçador de Campo';
    rankEmblem = '⚔️';
  }

  // Per-game progress
  const byGame = GAME_LIST.map((game) => {
    const inGame = monsters.filter((m) => (m.games || []).includes(game));
    const done = inGame.filter((m) => huntedSet.has(m.id)).length;
    return {
      game,
      short: GAMES_META[game]?.short || game,
      year: GAMES_META[game]?.year || '',
      color: GAMES_META[game]?.color || '#6b4226',
      total: inGame.length,
      hunted: done,
      percent: inGame.length ? Math.round((done / inGame.length) * 100) : 0,
    };
  });

  // Species counters for badges
  const eldersHunted = monsters.filter(
    (m) => m.speciesEn === 'Elder Dragon' && huntedSet.has(m.id)
  ).length;
  const wyvernsHunted = monsters.filter(
    (m) => m.speciesEn === 'Flying Wyvern' && huntedSet.has(m.id)
  ).length;
  const gamesWithHunt = byGame.filter((g) => g.hunted > 0).length;

  const seals = [
    {
      id: 'first-hunt',
      icon: '⚔️',
      title: 'Batismo de Caça',
      desc: 'Marque seu primeiro monstro como caçado.',
      unlocked: huntedCount >= 1,
    },
    {
      id: 'veteran-15',
      icon: '🛡️',
      title: 'Veterano da Guilda',
      desc: 'Cace pelo menos 15 monstros diferentes.',
      unlocked: huntedCount >= 15,
    },
    {
      id: 'elder-slayer',
      icon: '🐉',
      title: 'Matador de Anciões',
      desc: 'Cace 5 ou mais Dragões Anciões.',
      unlocked: eldersHunted >= 5,
    },
    {
      id: 'sky-lord',
      icon: '🦅',
      title: 'Senhor dos Céus',
      desc: 'Cace 10 ou mais Serpes Aladas.',
      unlocked: wyvernsHunted >= 10,
    },
    {
      id: 'crown-collector',
      icon: '👑',
      title: 'Colecionador de Coroas',
      desc: 'Registre 5 coroas (Mini ou Ouro).',
      unlocked: miniSet.size + goldSet.size >= 5,
    },
    {
      id: 'scholar',
      icon: '✒️',
      title: 'Erudito da Comissão',
      desc: 'Escreva anotações pessoais em 3 monstros.',
      unlocked: notesCount >= 3,
    },
    {
      id: 'all-eras',
      icon: '🌍',
      title: 'Viajante das Gerações',
      desc: 'Cace monstros presentes em todos os 7 títulos.',
      unlocked: gamesWithHunt >= 7,
    },
    {
      id: 'completionist',
      icon: '💠',
      title: 'Mestre do Bestiário',
      desc: 'Cace 100 monstros da franquia.',
      unlocked: huntedCount >= 100,
    },
  ];

  return {
    total,
    huntedCount,
    favoritesCount: favSet.size,
    miniCrownsCount: miniSet.size,
    goldCrownsCount: goldSet.size,
    notesCount,
    percent,
    rankTitle,
    rankEmblem,
    byGame,
    seals,
  };
}
