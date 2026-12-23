import {
  BookOpen,
  Swords,
  Map as MapIcon,
  Package,
  ChevronRight,
  Sparkles,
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
      badge: isEn ? 'Volume I' : 'Tomo I',
      title: isEn ? 'Monster Bestiary' : 'Bestiário de Monstros',
      subtitle: isEn
        ? `${monsterCount} Large Monsters • ${huntedCount} Hunted`
        : `${monsterCount} Monstros Grandes • ${huntedCount} Caçados`,
      desc: isEn
        ? 'Weaknesses, hitzones, ecology, drop rates (%) & quests per game, crowns, variants, and duels.'
        : 'Fraquezas, hitzones, ecologia, drops (%) e quests por jogo, coroas, variantes e duelos.',
      cta: isEn ? 'Open Bestiary' : 'Abrir Bestiário',
      accent: 'crimson',
      Icon: BookOpen,
    },
    {
      id: 'weapons',
      badge: isEn ? 'Volume II' : 'Tomo II',
      title: isEn ? 'Guild Armory & Combos' : 'Arsenal de Armas & Combos',
      subtitle: isEn
        ? `${weaponCount} Weapon Classes • 7 Games`
        : `${weaponCount} Classes de Armas • 7 Jogos`,
      desc: isEn
        ? 'Official renders, combat stats, core mechanics, and combo guides from MHFU to MH Wilds.'
        : 'Renders oficiais, atributos, mecânicas e guias de combos de MHFU até MH Wilds.',
      cta: isEn ? 'Open Armory' : 'Abrir Arsenal',
      accent: 'bronze',
      Icon: Swords,
    },
    {
      id: 'maps',
      badge: isEn ? 'Volume III' : 'Tomo III',
      title: isEn ? 'Hunting Grounds Atlas' : 'Atlas de Mapas de Caça',
      subtitle: isEn
        ? `${mapCount} Official Maps • Zoom & Pan`
        : `${mapCount} Mapas Oficiais • Zoom & Pan`,
      desc: isEn
        ? 'Interactive zoomable maps by game, underground layers, camps, and local monsters.'
        : 'Mapas interativos com zoom por jogo, camadas subterrâneas, acampamentos e fauna local.',
      cta: isEn ? 'Open Atlas' : 'Abrir Atlas',
      accent: 'emerald',
      Icon: MapIcon,
    },
    {
      id: 'items',
      badge: isEn ? 'Volume IV' : 'Tomo IV',
      title: isEn ? 'Item & Craft Compendium' : 'Compêndio de Itens & Craft',
      subtitle: isEn
        ? '7,200+ Items • 5 Full Game DBs'
        : '7.200+ Itens • 5 Bases de Jogos',
      desc: isEn
        ? 'Crafting recipes, gathering locations by map, and monster drop rates (%) across Wilds, World, Rise, MHGU & MH4U.'
        : 'Receitas de craft, locais de coleta por mapa e drops (%) em Wilds, World, Rise, MHGU e MH4U.',
      cta: isEn ? 'Open Items' : 'Abrir Itens',
      accent: 'indigo',
      Icon: Package,
    },
  ];

  return (
    <main
      className="hub-stage"
      aria-label={isEn ? 'Select Grimoire Module' : 'Seleção de Módulo do Grimório'}
    >
      <div className="hub-hero-header">
        <span className="hub-kicker">
          <Sparkles size={13} />
          {isEn
            ? 'Research Commission • Hunters Guild Archives'
            : 'Comissão de Pesquisa • Arquivos da Guilda dos Caçadores'}
        </span>
        <h2 className="hub-heading">
          {isEn ? 'Choose Your Guild Tome' : 'Escolha o Tomo do Grimório'}
        </h2>
        <p className="hub-subtext">
          {isEn
            ? 'Consult monsters with drop rates & quests, master weapon combos, explore maps, or search items & crafting.'
            : 'Consulte monstros com drops e quests, domine combos de armas, explore mapas ou pesquise itens e receitas.'}
        </p>
      </div>

      <div className="hub-volumes-grid hub-volumes-grid--four">
        {volumes.map(({ id, badge, title, subtitle, desc, cta, accent, Icon }) => (
          <button
            key={id}
            type="button"
            className={`hub-volume-card hub-volume-card--${accent}`}
            onClick={() => onSelectModule(id)}
          >
            <div className="hub-volume-inner">
              <div className="hub-volume-top">
                <span className="hub-volume-badge">{badge}</span>
                <div className="hub-volume-icon-ring" aria-hidden="true">
                  <Icon size={28} />
                </div>
              </div>

              <div className="hub-volume-body">
                <h3 className="hub-volume-title">{title}</h3>
                <p className="hub-volume-sub">{subtitle}</p>
                <p className="hub-volume-desc">{desc}</p>
              </div>

              <div className="hub-volume-cta">
                <span>{cta}</span>
                <ChevronRight size={15} />
              </div>
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}
