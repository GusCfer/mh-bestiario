import {
  ELEMENTS_META,
  STATUS_META,
  GAME_LIST,
  GAMES_META,
  translateElement,
  translateStatus,
} from './mhConstants';

/**
 * Generates an automatic Hunter's Preparation Loadout (weapons, status, items)
 * tailored to a monster's weaknesses, ailments, species, and habitats.
 * - In PT-BR: item names include the English name in parentheses, e.g. "Fruta Nula (Nulberry)".
 * - In EN: pure English item names and descriptions.
 */
export function buildHunterPrep(monster, lang = 'pt') {
  if (!monster) return { bestElements: [], bestStatuses: [], items: [] };

  const bestElements = Object.entries(monster.elementWeaknesses || {})
    .filter(([, stars]) => stars >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key, stars]) => ({
      key,
      stars,
      label: translateElement(key, lang),
      symbol: ELEMENTS_META[key]?.symbol || '✦',
      color: ELEMENTS_META[key]?.color || '#5b2710',
    }));

  const bestStatuses = Object.entries(monster.statusWeaknesses || {})
    .filter(([, stars]) => stars >= 2)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([key, stars]) => ({
      key,
      stars,
      label: translateStatus(key, lang),
      symbol: STATUS_META[key]?.symbol || '✦',
      color: STATUS_META[key]?.color || '#5b2710',
    }));

  const items = [];
  const addItem = (icon, ptName, enName, ptReason, enReason) => {
    const displayName = lang === 'en' ? enName : `${ptName} (${enName})`;
    if (!items.some((i) => i.name === displayName)) {
      items.push({
        icon,
        name: displayName,
        reason: lang === 'en' ? enReason : ptReason,
      });
    }
  };

  const ailments = (monster.ailmentsEn || []).map((a) => a.toLowerCase());
  const habitatsJoined = [
    ...(monster.habitatsPt || []),
    ...(monster.habitatsEn || []),
  ]
    .join(' ')
    .toLowerCase();
  const species = (monster.speciesEn || '').toLowerCase();
  const nameLower = (monster.name || '').toLowerCase();

  if (
    ailments.some(
      (a) =>
        a.includes('blight') ||
        a.includes('frenzy') ||
        a.includes('effluvium') ||
        a.includes('frostbite')
    )
  ) {
    addItem(
      '🫐',
      'Fruta Nula',
      'Nulberry',
      'Remove pragas elementais, eflúvio e frenesi',
      'Cures elemental blights, effluvium, and frenzy'
    );
  }

  if (ailments.some((a) => a.includes('poison'))) {
    addItem(
      '🧪',
      'Remédio Herbal / Antídoto',
      'Herbal Medicine / Antidote',
      'Cura veneno rapidamente sem perder ritmo',
      'Quickly cures poison and restores minor HP'
    );
  }

  if (ailments.some((a) => a.includes('bleed'))) {
    addItem(
      '🥩',
      'Carne Seca',
      'Astera Jerky',
      'Estanca sangramento instantaneamente',
      'Instantly cures bleeding and recovers red HP'
    );
  }

  if (ailments.some((a) => a.includes('defen'))) {
    addItem(
      '🛡️',
      'Semente de Armadura',
      'Adamant Seed',
      'Anula penalidade de defesa reduzida',
      'Negates Defense Down debuff'
    );
  }

  if (
    ailments.some(
      (a) =>
        a.includes('web') ||
        a.includes('snow') ||
        a.includes('mud') ||
        a.includes('mucus')
    )
  ) {
    addItem(
      '🧴',
      'Limpador',
      'Cleanser',
      'Liberta de teia, neve, lama ou muco',
      'Removes webbed, snowman, muddy, or mucus status'
    );
  }

  if (ailments.some((a) => a.includes('stench') || a.includes('soil'))) {
    addItem(
      '🌿',
      'Desodorante',
      'Deodorant',
      'Remove fedor para voltar a usar poções',
      'Clears stench so healing items can be used'
    );
  }

  if (ailments.some((a) => a.includes('sleep'))) {
    addItem(
      '⚡',
      'Bebida Energética',
      'Energy Drink',
      'Evita cair no sono durante o combate',
      'Prevents falling asleep mid-hunt'
    );
  }

  if (
    species === 'flying wyvern' ||
    nameLower.includes('kushala') ||
    nameLower.includes('teostra') ||
    nameLower.includes('lunastra') ||
    nameLower.includes('velkhana') ||
    nameLower.includes('malzeno')
  ) {
    addItem(
      '✨',
      'Cápsula de Luz',
      'Flash Pod',
      'Derruba monstros em voo para janela de dano',
      'Knocks airborne monsters out of the sky'
    );
  }

  if (
    species === 'piscine wyvern' ||
    nameLower.includes('diablos') ||
    nameLower.includes('balahara') ||
    nameLower.includes('nibelsnarf')
  ) {
    addItem(
      '🔊',
      'Cápsula Sônica',
      'Sonic Pod',
      'Força o monstro a sair do subsolo/areia',
      'Forces burrowing monsters out of the ground'
    );
  }

  if (species !== 'elder dragon' && species !== 'construct' && species !== '???') {
    addItem(
      '🕸️',
      'Armadilha + Tranquilizante',
      'Trap + Tranq Bomb',
      'Permite imobilizar ou capturar ao mancar',
      'Immobilizes or captures when weakened'
    );
  } else {
    addItem(
      '💣',
      'Mega Bomba Barril',
      'Mega Barrel Bomb',
      'Imune a armadilhas; ótimo dano ao despertar',
      'Immune to traps; high wake-up burst damage'
    );
  }

  if (
    habitatsJoined.includes('vulc') ||
    habitatsJoined.includes('lava') ||
    habitatsJoined.includes('oleídea') ||
    habitatsJoined.includes('oilwell') ||
    habitatsJoined.includes('deserto') ||
    habitatsJoined.includes('ermo') ||
    habitatsJoined.includes('recess')
  ) {
    addItem(
      '🧊',
      'Bebida Fria',
      'Cool Drink',
      'Protege contra calor extremo do habitat',
      'Protects against extreme heat environments'
    );
  }
  if (
    habitatsJoined.includes('gelo') ||
    habitatsJoined.includes('frígid') ||
    habitatsJoined.includes('iceshard') ||
    habitatsJoined.includes('hoarfrost') ||
    habitatsJoined.includes('neve') ||
    habitatsJoined.includes('tundra') ||
    habitatsJoined.includes('geada')
  ) {
    addItem(
      '☕',
      'Bebida Quente',
      'Hot Drink',
      'Mantém o vigor em regiões glaciais',
      'Prevents stamina drain in freezing climates'
    );
  }

  return {
    bestElements,
    bestStatuses,
    items: items.slice(0, 6),
  };
}

export function computeGuildProgress(monsters, hunterLog, lang = 'pt') {
  const isEn = lang === 'en';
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

  let rankTitle = isEn ? 'Recruit Hunter' : 'Caçador Recruta';
  let rankEmblem = '🥉';
  if (percent >= 85) {
    rankTitle = isEn ? 'Sapphire Star Legend' : 'Lenda da Estrela Safira';
    rankEmblem = '💠';
  } else if (percent >= 55) {
    rankTitle = isEn ? 'Guild Master' : 'Mestre da Guilda';
    rankEmblem = '👑';
  } else if (percent >= 30) {
    rankTitle = isEn ? 'Master Rank Hunter' : 'Caçador de Rank Mestre';
    rankEmblem = '⚜️';
  } else if (percent >= 12) {
    rankTitle = isEn ? 'High Rank Hunter' : 'Caçador de Rank Alto';
    rankEmblem = '🛡️';
  } else if (huntedCount >= 1) {
    rankTitle = isEn ? 'Field Hunter' : 'Caçador de Campo';
    rankEmblem = '⚔️';
  }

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
      title: isEn ? 'First Hunt' : 'Batismo de Caça',
      desc: isEn
        ? 'Mark your first monster as hunted.'
        : 'Marque seu primeiro monstro como caçado.',
      unlocked: huntedCount >= 1,
    },
    {
      id: 'veteran-15',
      icon: '🛡️',
      title: isEn ? 'Guild Veteran' : 'Veterano da Guilda',
      desc: isEn
        ? 'Hunt at least 15 different monsters.'
        : 'Cace pelo menos 15 monstros diferentes.',
      unlocked: huntedCount >= 15,
    },
    {
      id: 'elder-slayer',
      icon: '🐉',
      title: isEn ? 'Elder Dragon Slayer' : 'Matador de Anciões',
      desc: isEn
        ? 'Hunt 5 or more Elder Dragons.'
        : 'Cace 5 ou mais Dragões Anciões.',
      unlocked: eldersHunted >= 5,
    },
    {
      id: 'sky-lord',
      icon: '🦅',
      title: isEn ? 'King of the Skies' : 'Senhor dos Céus',
      desc: isEn
        ? 'Hunt 10 or more Flying Wyverns.'
        : 'Cace 10 ou mais Serpes Aladas.',
      unlocked: wyvernsHunted >= 10,
    },
    {
      id: 'crown-collector',
      icon: '👑',
      title: isEn ? 'Crown Collector' : 'Colecionador de Coroas',
      desc: isEn
        ? 'Record 5 crowns (Mini or Gold).'
        : 'Registre 5 coroas (Mini ou Ouro).',
      unlocked: miniSet.size + goldSet.size >= 5,
    },
    {
      id: 'scholar',
      icon: '✒️',
      title: isEn ? 'Commission Scholar' : 'Erudito da Comissão',
      desc: isEn
        ? 'Write personal notes on 3 monsters.'
        : 'Escreva anotações pessoais em 3 monstros.',
      unlocked: notesCount >= 3,
    },
    {
      id: 'all-eras',
      icon: '🌍',
      title: isEn ? 'Cross-Gen Hunter' : 'Viajante das Gerações',
      desc: isEn
        ? 'Hunt monsters appearing across all 7 titles.'
        : 'Cace monstros presentes em todos os 7 títulos.',
      unlocked: gamesWithHunt >= 7,
    },
    {
      id: 'completionist',
      icon: '💠',
      title: isEn ? 'Bestiary Master' : 'Mestre do Bestiário',
      desc: isEn
        ? 'Hunt 100 monsters across the franchise.'
        : 'Cace 100 monstros da franquia.',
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
