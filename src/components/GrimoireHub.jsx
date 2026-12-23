import { BookOpen, Swords, Map as MapIcon, ChevronRight, Sparkles } from 'lucide-react';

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
        ? 'Weaknesses, hitzones, ecology, lore, preparation kits, crowns, variants, and side-by-side duels.'
        : 'Fraquezas, hitzones, ecologia, história, kit de caçada, coroas, variantes e duelo em 2 páginas.',
      cta: isEn ? 'Open Bestiary' : 'Abrir Bestiário',
      accent: 'crimson',
      Icon: BookOpen,
    },
    {
      id: 'weapons',
      badge: isEn ? 'Volume II' : 'Tomo II',
      title: isEn ? 'Guild Armory & Combos' : 'Arsenal de Armas & Combos',
      subtitle: isEn
        ? `${weaponCount} Weapon Classes • 7 Mainline Games`
        : `${weaponCount} Classes de Armas • 7 Títulos Principais`,
      desc: isEn
        ? 'Official renders, combat stats, core mechanics, and authentic combo guides for every game from MHFU to Wilds.'
        : 'Renders oficiais, atributos, mecânicas essenciais e guias de combos específicos de MHFU até MH Wilds.',
      cta: isEn ? 'Open Armory' : 'Abrir Arsenal',
      accent: 'bronze',
      Icon: Swords,
    },
    {
      id: 'maps',
      badge: isEn ? 'Volume III' : 'Tomo III',
      title: isEn ? 'Hunting Grounds Atlas' : 'Atlas de Mapas de Caça',
      subtitle: isEn
        ? `${mapCount} Hunting Maps • Interactive Zoom`
        : `${mapCount} Mapas Oficiais • Zoom Interativo`,
      desc: isEn
        ? 'Explore hunting zones by game with smooth zoom & pan, underground layers, camps, and direct links to local monsters.'
        : 'Explore mapas por jogo com zoom suave, arrastar, camadas subterrâneas, acampamentos e monstros da região.',
      cta: isEn ? 'Open Atlas' : 'Abrir Atlas',
      accent: 'emerald',
      Icon: MapIcon,
    },
  ];

  return (
    <main className="hub-stage" aria-label={isEn ? 'Select Grimoire Module' : 'Seleção de Módulo do Grimório'}>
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
            ? 'Select a volume to consult monsters, master weapon combos across generations, or inspect interactive hunting maps.'
            : 'Selecione um módulo para consultar monstros, dominar combos de armas por jogo ou explorar mapas interativos.'}
        </p>
      </div>

      <div className="hub-volumes-grid">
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
                  <Icon size={32} />
                </div>
              </div>

              <div className="hub-volume-body">
                <h3 className="hub-volume-title">{title}</h3>
                <p className="hub-volume-sub">{subtitle}</p>
                <p className="hub-volume-desc">{desc}</p>
              </div>

              <div className="hub-volume-cta">
                <span>{cta}</span>
                <ChevronRight size={16} />
              </div>
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}
