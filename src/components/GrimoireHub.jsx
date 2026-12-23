import {
  BookOpen,
  Swords,
  Map as MapIcon,
  Package,
  ChevronRight,
} from 'lucide-react';

export default function GrimoireHub({
  lang = 'pt',
  monsterCount,
  weaponCount,
  mapCount,
  huntedCount,
  onSelectModule,
}) {
  const isEn = lang === 'en';

  const volumes = [
    {
      id: 'monsters',
      num: 'I',
      title: isEn ? 'Monster Bestiary' : 'Monstros',
      stat: isEn
        ? `${monsterCount} monsters • ${huntedCount} hunted`
        : `${monsterCount} monstros • ${huntedCount} caçados`,
      desc: isEn
        ? 'Weaknesses, hitzones, drops (%), quests & lore'
        : 'Fraquezas, hitzones, drops (%), quests e lore',
      accent: 'crimson',
      Icon: BookOpen,
    },
    {
      id: 'weapons',
      num: 'II',
      title: isEn ? 'Weapons & Combos' : 'Armas & Combos',
      stat: isEn
        ? `${weaponCount} weapons • 8 games`
        : `${weaponCount} armas • 8 jogos`,
      desc: isEn
        ? 'Official renders, stats & combo guides per game'
        : 'Renders oficiais, atributos e combos por jogo',
      accent: 'bronze',
      Icon: Swords,
    },
    {
      id: 'maps',
      num: 'III',
      title: isEn ? 'Hunting Maps' : 'Atlas de Mapas',
      stat: isEn
        ? `${mapCount} real maps • 8 games`
        : `${mapCount} mapas reais • 8 jogos`,
      desc: isEn
        ? 'Interactive zoom, floors, area items & monsters'
        : 'Zoom interativo, andares, itens por área e fauna',
      accent: 'emerald',
      Icon: MapIcon,
    },
    {
      id: 'items',
      num: 'IV',
      title: isEn ? 'Items & Craft' : 'Itens & Craft',
      stat: isEn ? '7,600+ items • 6 DBs' : '7.600+ itens • 6 jogos',
      desc: isEn
        ? 'Crafting recipes, gathering spots & monster drops'
        : 'Receitas de craft, coleta nos mapas e drops (%)',
      accent: 'indigo',
      Icon: Package,
    },
  ];

  return (
    <main
      className="hub-stage"
      aria-label={isEn ? 'Select Grimoire Tome' : 'Seleção de Tomo do Grimório'}
    >
      <div className="hub-hero-header">
        <h2 className="hub-heading">
          {isEn ? 'Guild Grimoire' : 'Grimório da Guilda'}
        </h2>
        <p className="hub-subtext">
          {isEn
            ? 'Choose a tome to begin'
            : 'Selecione um tomo para consultar'}
        </p>
      </div>

      <div className="hub-compact-grid">
        {volumes.map(({ id, num, title, stat, desc, accent, Icon }) => (
          <button
            key={id}
            type="button"
            className={`hub-tome-tile hub-tome-tile--${accent}`}
            onClick={() => onSelectModule(id)}
          >
            <div className="hub-tile-icon" aria-hidden="true">
              <Icon size={24} />
            </div>

            <div className="hub-tile-content">
              <div className="hub-tile-toprow">
                <span className="hub-tile-num">
                  {isEn ? `Vol. ${num}` : `Tomo ${num}`}
                </span>
                <span className="hub-tile-stat">{stat}</span>
              </div>
              <h3 className="hub-tile-title">{title}</h3>
              <p className="hub-tile-desc">{desc}</p>
            </div>

            <ChevronRight size={18} className="hub-tile-arrow" />
          </button>
        ))}
      </div>
    </main>
  );
}
