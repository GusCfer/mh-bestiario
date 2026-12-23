import fs from 'node:fs/promises';
import path from 'node:path';

const discovered = JSON.parse(
  await fs.readFile(
    path.resolve('scripts/raw/discovered-weapons-maps.json'),
    'utf8'
  )
);

const urlMap = discovered.urlMap || {};
const weaponFound = discovered.weaponFound || {};

function getUrls(enName) {
  const f = weaponFound[enName] || {};
  const r = urlMap[f.renderFile] || {};
  const i = urlMap[f.iconFile] || {};
  return {
    renderUrl: r.url || '',
    originalRenderUrl: r.originalUrl || r.url || '',
    iconUrl: i.url || '',
  };
}

const WEAPONS = [
  {
    id: 'great-sword',
    namePt: 'Espadão',
    nameEn: 'Great Sword',
    damageType: 'cut',
    rolePt: 'Corte Pesado • Dano Explosivo Carregado',
    roleEn: 'Heavy Sever • Charged Burst Damage',
    difficulty: 2,
    mobility: 2,
    defense: 3,
    reach: 5,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Lâmina colossal capaz de desferir o maior golpe único do jogo através de ataques carregados em três níveis. Exige leitura precisa do posicionamento dos monstros e sabe bloquear emergências.',
    summaryEn: 'Colossal blade capable of delivering the highest single-hit damage in the game via 3-tier charged slashes. Rewards monster reading and positioning, with an emergency guard.',
    mechanicsPt: 'Carregue golpes segurando △/Y até o brilho dourado (Nível 3). Use o Avanço de Ombro (Tackle) para atravessar rugidos e ataques inimigos enquanto pula etapas até o Corte Carregado Verdadeiro (TCS).',
    mechanicsEn: 'Charge slashes by holding △/Y to the golden flash (Level 3). Use Shoulder Tackle to armor through roars and attacks while advancing directly into True Charged Slash (TCS).',
    tipsPt: 'Mantenha a arma embainhada para correr e use ataques de saque em janelas curtas; guarde o TCS para quando o monstro cair ou dormir (dano dobrado no despertar!).',
    tipsEn: 'Keep the blade sheathed for mobility, snipe short openings with draw slashes, and unleash True Charged Slash on knockdowns or sleeping monsters for double wake-up damage.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Combo Corte Carregado Verdadeiro (Modo de Foco)',
          nameEn: 'Focus Mode True Charged Slash',
          inputs: 'L2 (Foco) + Segurar △ → Segurar △ → Segurar △',
          descPt: 'Com o Modo de Foco ativo você pode girar 360° durante o carregamento do TCS para nunca errar a cabeça ou feridas.',
          descEn: 'Hold Focus Mode to aim 360° mid-charge so your True Charged Slash always lands on weak spots or wounds.',
        },
        {
          namePt: 'Corte de Contragolpe (Offset Rising Slash)',
          nameEn: 'Offset Rising Slash',
          inputs: 'Segurar △ + ○ (no momento do ataque inimigo)',
          descPt: 'Contra-ataque pesado que derruba o monstro se acertar no tempo exato, abrindo janela para o Cross Slash.',
          descEn: 'Heavy counter slash that topples attacking monsters on clash timing, chaining into Follow-up Cross Slash.',
        },
        {
          namePt: 'Ataque de Foco: Perfuração',
          nameEn: 'Focus Strike: Perforate',
          inputs: 'L2 + R1 (em uma Ferida)',
          descPt: 'Destrói feridas arrastando a lâmina pelo corpo do monstro e cancela direto para o Corte Carregado Forte.',
          descEn: 'Tears open wounds by dragging the blade across the monster, flowing directly into Strong Charged Slash.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Postura Forte + TCS (Sunbreak)',
          nameEn: 'Strongarm Stance → TCS',
          inputs: 'Segurar △ → ZL + X (no golpe inimigo) → Segurar △',
          descPt: 'Contra-ataque de Cabinseto que multiplica o dano do Corte Carregado Verdadeiro instantaneamente.',
          descEn: 'Silkbind counter that absorbs an incoming hit and boosts you straight into a supercharged True Charged Slash.',
        },
        {
          namePt: 'Corte Fúria / Corte Carregado Verdadeiro',
          nameEn: 'Rage Slash / TCS Loop',
          inputs: 'Segurar △ → ○ (Tackle) → Segurar △ → Segurar △',
          descPt: 'Use Tackle para pular o primeiro golpe carregado ou equipe Rage Slash para girar 360° com super-armadura.',
          descEn: 'Tackle through early charge levels or swap to Rage Slash for 360° aiming with hyper-armor.',
        },
        {
          namePt: 'Bainha Poderosa (Power Sheathe)',
          nameEn: 'Power Sheathe',
          inputs: 'ZL + A',
          descPt: 'Recuo ágil com Cabinseto que embainha a arma e concede bônus temporário de ataque.',
          descEn: 'Evasive Wirebug dash that sheathes your blade and grants a temporary attack buff.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Atalho Slinger Burst → TCS (Iceborne)',
          nameEn: 'Slinger Burst → True Charged Slash',
          inputs: '△ → L2 (Disparo de Atiradeira) → Segurar △',
          descPt: 'O Disparo de Atiradeira pula o segundo carregamento e permite redirecionar o TCS para qualquer direção.',
          descEn: 'Slinger Burst skips Strong Charged Slash and lets you redirect True Charged Slash in any direction.',
        },
        {
          namePt: 'Sequência Clássica com Tackle',
          nameEn: 'Tackle Skip to TCS',
          inputs: 'Segurar △ → ○ (Tackle) → Segurar △ → ○ → Segurar △',
          descPt: 'Atravessa rugidos e golpes com o ombro mantendo o ritmo até o golpe final devastador.',
          descEn: 'Shoulder-tackle through roars and attacks to reach True Charged Slash safely.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Saque Carregado Rápido',
          nameEn: 'Valor Style Fast Strong Charge',
          inputs: 'R (Valor Sheathe) → X (Segurar) → A (Avanço)',
          descPt: 'No modo Valor, o ataque de saque carrega em altíssima velocidade com passo avançado devastador.',
          descEn: 'In Valor State, draw slashes charge at blistering speed with a lunging Strong Charged Slash.',
        },
        {
          namePt: 'Artes de Caçador: Brimstone Slash',
          nameEn: 'Hunter Art: Brimstone Slash',
          inputs: 'Arte Ativada (absorve golpe) → Descarga',
          descPt: 'Carrega a espada absorvendo um ataque inimigo para devolver um dos maiores danos de MHGU.',
          descEn: 'Charges in place and counters an incoming hit with massive burst damage.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Ciclo Corte Carregado + Corte Forte',
          nameEn: 'Charged → Slap → Strong Charge → Finisher',
          inputs: 'Segurar X → X (Tapa) → Direcional + Segurar X → X',
          descPt: 'Sequência principal de 4ª geração que encadeia o Corte Forte com o varrimento final de alto dano.',
          descEn: 'Core 4th-gen combo chaining a Level 3 Draw into Side Slap, Strong Charge, and Strong Wide Slash.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Saque Crítico & Recuo (Crit Draw)',
          nameEn: 'Crit Draw Snipe & Roll',
          inputs: 'Segurar X (desembainhando) → B (Rolar) → Y (Embainhar)',
          descPt: 'O estilo clássico de Espadão: golpe nível 3 na cabeça, rolar para cancelar a recuperação e embainhar.',
          descEn: 'Classic Greatsword rhythm: Level 3 draw snipe to the head, roll cancel recovery, and sheathe.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Saque Carregado Nível 3 Clássico',
          nameEn: 'Classic Level 3 Draw Charge',
          inputs: 'Segurar △ (desembainhando) → × (Rolar) → □ (Embainhar)',
          descPt: 'A base atemporal do Espadão em MHFU: prever onde a cabeça do monstro vai girar e acertar o Nível 3.',
          descEn: 'Timeless MHFU Greatsword gameplay: predict monster turn animations and land a Level 3 charge.',
        },
      ],
    },
  },
  {
    id: 'long-sword',
    namePt: 'Espada Longa',
    nameEn: 'Long Sword',
    damageType: 'cut',
    rolePt: 'Corte Fluido • Contra-Ataques & Barra Espiritual',
    roleEn: 'Fluid Sever • Counters & Spirit Gauge',
    difficulty: 3,
    mobility: 4,
    defense: 1,
    reach: 5,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Katana ágil de longo alcance focada em combos contínuos e contra-ataques precisos. Preencha e evolua a Barra Espiritual (Branco → Amarelo → Vermelho) para multiplicar drasticamente seu dano.',
    summaryEn: 'Agile long-reaching katana built around flowing combos and precise counters. Level up the Spirit Gauge (White → Yellow → Red) to massively boost attack power.',
    mechanicsPt: 'Acerte golpes básicos para encher a barra e finalize o Combo Espiritual (ou acerte contra-ataques como Foresight Slash e Iai Spirit Slash) para subir de nível até o brilho Vermelho.',
    mechanicsEn: 'Build gauge with standard slashes, then land Spirit Roundslash or counters (Foresight Slash / Iai Spirit Slash) to level up the aura to Red.',
    tipsPt: 'Foque a cauda e partes macias graças ao alcance longo; priorize manter a barra no Vermelho antes de gastar níveis em Helm Breaker.',
    tipsEn: 'Exploit long reach to sever tails cleanly; keep Red Spirit Aura active before spending gauge levels on Helm Breaker.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Combo Carmesim (Barra Vermelha)',
          nameEn: 'Crimson Slash Loop (Red Gauge)',
          inputs: '△ → R2 → △ → R2 (em Barra Vermelha)',
          descPt: 'Na Barra Vermelha em Wilds, os ataques △ viram Crimson Slash super rápidos e encadeiam direto com Cortes Espirituais.',
          descEn: 'In Red Gauge, △ attacks upgrade to rapid Crimson Slashes that loop seamlessly with Spirit attacks.',
        },
        {
          namePt: 'Quebra-Elmo + Libertação Espiritual',
          nameEn: 'Spirit Helm Breaker → Spirit Release Slash',
          inputs: 'R2 + △ → △ (no ar) → R2 (pós-queda)',
          descPt: 'Após o Quebra-Elmo clássico, pressione R2 para desferir o novo Spirit Release Slash devastador em Wilds.',
          descEn: 'Follow up Spirit Helm Breaker with R2 to unleash Wilds’ devastating Spirit Release Slash finisher.',
        },
        {
          namePt: 'Ataque de Foco: Corte Desamarrado',
          nameEn: 'Focus Strike: Unbound Thrust',
          inputs: 'L2 + R1 (em Ferida)',
          descPt: 'Destrói feridas e sobe instantaneamente 1 nível da Barra Espiritual para cada ferida rompida.',
          descEn: 'Destroys wounds and instantly grants +1 Spirit Gauge level per wound popped.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Corte Espiritual Iai → Quebra-Elmo',
          nameEn: 'Iai Spirit Slash → Soaring Kick',
          inputs: 'R2 + × (Bainha Especial) → R2 (no golpe) → ZL + X → R2',
          descPt: 'Contra-ataca no tempo exato subindo a barra e emenda com o Chute Ascendente de Cabinseto.',
          descEn: 'Perfect-counter to level up gauge immediately, then launch into Soaring Kick Helm Breaker.',
        },
        {
          namePt: 'Lua Colheita + Bainha Sagrada (Sunbreak)',
          nameEn: 'Sacred Sheathe Combo',
          inputs: 'R2 + × (Segurar) → Soltar no Nível 3',
          descPt: 'Consome níveis de aura para carregar um golpe triplo massivo em monstros derrubados.',
          descEn: 'Consumes aura levels to charge a devastating 3-hit release on downed monsters.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Foresight Slash → Roundslash',
          nameEn: 'Foresight Slash Counter',
          inputs: 'Qualquer golpe → R2 + ○ (esquiva ataque) → R2',
          descPt: 'A assinatura de MH World: esquiva com enorme janela de invencibilidade e sobe a barra imediatamente.',
          descEn: 'MHW signature counter: generous i-frames that fill gauge and chain directly into Spirit Roundslash.',
        },
        {
          namePt: 'Empurrão Espiritual → Quebra-Elmo',
          nameEn: 'Spirit Thrust → Helm Breaker',
          inputs: 'R2 + △ → △ (no ar)',
          descPt: 'Gasta 1 nível da aura (idealmente Vermelha) para descer com sete cortes de altíssimo dano.',
          descEn: 'Spends 1 gauge tier (ideally Red) for a plunging 7-hit burst slash.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Contra-Ataque R',
          nameEn: 'Valor Spirit Guard Point',
          inputs: 'R (no tempo exato do ataque inimigo) → R → R',
          descPt: 'O primeiro R do Modo Valor possui Guard Point que anula o golpe inimigo e engata o Combo Espiritual azul.',
          descEn: 'Valor Spirit Slash 1 has a built-in Guard Point counter that flows straight into the empowered Spirit combo.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Fade Slash → Atalho Espiritual',
          nameEn: 'Fade Slash → Spirit Combo',
          inputs: 'X + A (Fade) → R → R → R',
          descPt: 'Reposiciona lateralmente ou para trás e corta uma etapa do Combo Espiritual até o Roundslash.',
          descEn: 'Repositions sideways/back and shortcuts straight into Spirit Slash 2, 3, and Roundslash.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Combo Espiritual Completo',
          nameEn: 'Full Spirit Roundslash Combo',
          inputs: 'X → X → A → R → R → R → R',
          descPt: 'Inaugurou os níveis de aura (Branco/Amarelo/Vermelho) na 3ª geração com o Spirit Roundslash final.',
          descEn: 'Introduced tiered Spirit Auras (White/Yellow/Red) in 3rd Gen via the Spirit Roundslash finisher.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Loop de Barra Cheia + Fade Slash',
          nameEn: 'Full Gauge Spirit Loop',
          inputs: '△ → △ → ○ → R → R → △ → R → △ + ○',
          descPt: 'Em MHFU não há níveis de aura, mas manter a barra cheia garante bônus de ataque e ataques R que não ricocheteiam.',
          descEn: 'In MHFU, keeping the gauge full grants an attack boost and Mind’s Eye on Spirit slashes.',
        },
      ],
    },
  },
  {
    id: 'sword-and-shield',
    namePt: 'Espada e Escudo',
    nameEn: 'Sword and Shield',
    damageType: 'cut',
    rolePt: 'Versátil • Corte + Impacto + Uso de Itens',
    roleEn: 'All-Rounder • Cut + Blunt + Item Usage',
    difficulty: 2,
    mobility: 5,
    defense: 3,
    reach: 2,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Arma extremamente versátil e veloz: combina cortes rápidos, golpes de escudo capazes de atordoar (KO), bloqueio instantâneo e a habilidade exclusiva de usar itens sem embainhar.',
    summaryEn: 'Blazing-fast all-rounder blending rapid slashes, KO-capable shield bashes, quick blocking, and the unique ability to use items while unsheathed.',
    mechanicsPt: 'Alterne entre cortes (△) para dano elemental/cauda e escudo (○) na cabeça para atordoar sem gastar afiação. Domine o Salto para Trás (Backhop) e o Investida Perfeita (Perfect Rush).',
    mechanicsEn: 'Mix blade slashes (△) for element/tail damage with shield bashes (○) on the head for KO without sharpness loss. Master Backhop into Perfect Rush.',
    tipsPt: 'Ótima para suporte com Ampla Área (Wide-Range) ou DPS agressivo colado no monstro usando Perfect Rush em janelas de queda.',
    tipsEn: 'Excels both at aggressive elemental DPS via Perfect Rush and at instant clutch healing/flash pods without sheathing.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Corte Deslizante + Ceifador Giratório',
          nameEn: 'Sliding Swipe → Spinning Reaper',
          inputs: 'R2 + △ → △ → △ → △ + ○',
          descPt: 'O novo Sliding Swipe permite reposicionamento contínuo enquanto encadeia no Spinning Reaper de alto dano.',
          descEn: 'Wilds’ Sliding Swipe gives effortless repositioning straight into the high-damage Spinning Reaper.',
        },
        {
          namePt: 'Investida Perfeita (Perfect Rush)',
          nameEn: 'Perfect Rush Combo',
          inputs: 'Trás + ○ (Backhop) → △ (no brilho vermelho) → △ → △',
          descPt: 'Pressionar △ exatamente nos flashes vermelhos entrega dano massivo de corte e atordoamento.',
          descEn: 'Timing △ on each crimson flash unleashes massive sever and KO damage.',
        },
        {
          namePt: 'Guarda Perfeita → Corte de Contragolpe',
          nameEn: 'Perfect Guard → Counter Slash',
          inputs: 'R2 (no momento do golpe) → △',
          descPt: 'Bloqueio perfeito em Wilds anula recuo e engata contra-ataque instantâneo ou Power Clash.',
          descEn: 'Perfect Guard negates knockback and chains straight into Counter Slash or Power Clash.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Metsu Shoryugeki (Contra-Ataque KO)',
          nameEn: 'Metsu Shoryugeki Counter',
          inputs: 'ZL + A (no ataque ou rugido inimigo)',
          descPt: 'Soco ascendente de escudo com Cabinseto que causa dano absurdo de atordoamento ao contra-atacar.',
          descEn: 'Silkbind uppercut shield counter that deals massive KO damage when timed against an attack or roar.',
        },
        {
          namePt: 'Combo de Escudo + Ceifador',
          nameEn: 'Hard Basher → Spinning Reaper',
          inputs: 'Direcional + ○ → ○ → ○ → △ + ○',
          descPt: 'Não consome afiação nos golpes de escudo e gera atordoamentos rápidos na cabeça.',
          descEn: 'Conserves sharpness on shield hits while rapidly building head stun.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Investida Perfeita (Iceborne)',
          nameEn: 'Perfect Rush (Iceborne)',
          inputs: 'Qualquer golpe → Trás + ○ → △ (ritmado) → △ → △',
          descPt: 'Principal fonte de dano em Iceborne; pode ser cancelado com rolamento antes do final se o monstro levantar.',
          descEn: 'Iceborne’s premier damage combo; roll-cancel early if the opening ends.',
        },
        {
          namePt: 'Escalada de Prendedor (Claw Uppercut)',
          nameEn: 'Claw Uppercut',
          inputs: '× (Rolar) → L2',
          descPt: 'Agarra instantaneamente no monstro amolecendo a parte em um único golpe.',
          descEn: 'Instant rising Clutch Claw grapple that tenderizes in one hit.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Óleos de Lâmina + Round Force',
          nameEn: 'Blade Oils + Round Force',
          inputs: 'Usar Óleo de Afinidade/Atordoamento → X → X → A → A → Arte',
          descPt: 'Exclusivo de MHGU: aplique óleos para ganhar +30% afinidade, Quebra-Partes ou KO na própria lâmina.',
          descEn: 'MHGU exclusive: coat your blade with Affinity, Stamina, or Destroyer Oils for huge buffs.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Loop de Corte Infinito + Salto Carregado',
          nameEn: 'Standard Slash Loop & Backhop',
          inputs: 'X + A (Avanço) → X → X → X → A → A → Trás + A',
          descPt: 'O Backhop estreado em MH4 permite esquivar e devolver um salto cortante rápido.',
          descEn: 'Introduced Backhop in MH4 for evasive counter-lunges and ledge mounting.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Combo Elemental Rápido',
          nameEn: 'Elemental Rapid Slash Loop',
          inputs: 'X + A → X → X → X → A → A → B (Rolar)',
          descPt: 'Altíssima cadência de golpes ideal para armas de elemento ou status (Veneno/Paralisia/Sono).',
          descEn: 'High hit rate ideal for elemental or status (Poison/Paralysis/Sleep) lock-downs.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Corte Salto + Sequência Básica',
          nameEn: 'Jump Slash Classic Combo',
          inputs: '△ + ○ → △ → △ → ○ → ○ → × (Rolar)',
          descPt: 'O golpe inicial △+○ concede super-armadura breve para iniciar combos sem ser interrompido por ataques leves.',
          descEn: 'Opening △+○ lunge grants brief super-armor to safely start your combo.',
        },
      ],
    },
  },
  {
    id: 'dual-blades',
    namePt: 'Lâminas Duplas',
    nameEn: 'Dual Blades',
    damageType: 'cut',
    rolePt: 'Velocidade Máxima • Rei do Dano Elemental',
    roleEn: 'Maximum Speed • Elemental DPS King',
    difficulty: 2,
    mobility: 5,
    defense: 1,
    reach: 2,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Par de adagas frenéticas que sacrificam bloqueio por mobilidade extrema e uma chuva incessante de cortes — a arma mais eficiente da franquia para explorar fraquezas elementais.',
    summaryEn: 'Frenzied twin blades trading guard for blinding speed and relentless multi-hit flurries — the premier elemental damage weapon in Monster Hunter.',
    mechanicsPt: 'Ative o Modo Demônio (R2) para drenar vigor em troca de ataque aumentado, esquivas-relâmpago e preenchimento da Barra Arquidemônio, que mantém parte dos bônus mesmo fora do Modo Demônio.',
    mechanicsEn: 'Activate Demon Mode (R2) to drain stamina for boosted damage, Demon Dashes, and building Archdemon Gauge, retaining enhanced moves even after exiting Demon Mode.',
    tipsPt: 'Sempre leve armas com o elemento de fraqueza ★★★ do monstro e gerencie seu vigor com Suco de Corrida (Dash Juice) ou habilidade Maratonista.',
    tipsEn: 'Always match the monster’s ★★★ elemental weakness and manage stamina with Dash Juice or Marathon Runner.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Esquiva Perfeita Demoníaca',
          nameEn: 'Perfect Demon Dodge',
          inputs: '× (no momento do ataque em Modo Demônio)',
          descPt: 'Esquiva perfeita entra em Estado Aprimorado com dano extra e contra-ataques giratórios automáticos ao desviar.',
          descEn: 'Perfect-timing a Demon Dodge grants a damage buff and spinning damage dashes.',
        },
        {
          namePt: 'Dança Demoníaca em 3 Estágios',
          nameEn: '3-Stage Demon Flurry / Blade Dance',
          inputs: 'R2 → △ + ○ → R2 → R2 (alternando Demônio/Arquidemônio)',
          descPt: 'Em Wilds a Dança Demoníaca se divide em três fases que podem ser interrompidas ou alternadas com Arquidemônio.',
          descEn: 'Wilds splits Blade Dance into 3 cancellable stages that weave seamlessly between Demon and Archdemon modes.',
        },
        {
          namePt: 'Ataque de Foco: Dança Celeste (Levi)',
          nameEn: 'Focus Strike: Turning Tide',
          inputs: 'L2 + R1 (em Ferida)',
          descPt: 'Dispara a icônica corrida giratória ao longo de toda a espinha do monstro estourando múltiplas feridas.',
          descEn: 'Launches the iconic spine-riding Heavenly Blade Dance across the entire monster.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Corte Espiral (Sunbreak)',
          nameEn: 'Spiral Slash',
          inputs: 'ZL + X (mirando ponto fraco)',
          descPt: 'Perfuração aérea ou terrestre de Cabinseto que trava em pontos fracos elementais com dezenas de acertos.',
          descEn: 'Silkbind drill lunge that latches onto weak hitzones for rapid multi-hit elemental burst.',
        },
        {
          namePt: 'Envoltório de Névoa (Shrouded Vault)',
          nameEn: 'Shrouded Vault Counter',
          inputs: 'ZL + A (ao receber golpe)',
          descPt: 'Esquiva-contra-ataque de Cabinseto que ignora qualquer golpe inimigo e já devolve cortes giratórios.',
          descEn: 'Wirebug counter-dash that phases through attacks while dealing spinning slash damage.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Dança Demoníaca em Monstro Caído',
          nameEn: 'Demon Mode Blade Dance',
          inputs: 'R2 → △ + ○',
          descPt: 'Sequência de 16 golpes contínuos com maior DPS elemental da arma em janelas longas.',
          descEn: '16-hit elemental flurry for maximum damage on downed monsters.',
        },
        {
          namePt: 'Combo de Prendedor Instantâneo',
          nameEn: 'Instant Tenderize Combo',
          inputs: 'R2 → ○ → ○ → ○ → L2',
          descPt: 'Finaliza o combo giratório agarrando no monstro e amolecendo a parte em um único ataque.',
          descEn: 'Chains spinning slashes straight into a one-hit tenderizing Clutch Claw attack.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Modo Valor: Corrida Demoníaca & Afiador',
          nameEn: 'Valor Dash Guard Point',
          inputs: 'R (Corrida Valor no golpe inimigo) → X → X → A',
          descPt: 'A corrida no Modo Valor bloqueia golpes recuperando afiação automaticamente.',
          descEn: 'Valor Demon Dash features a counter guard point that restores sharpness on trigger.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Giro Avançado → Dança Demoníaca',
          nameEn: 'Spin-to-Win → Demon Dance',
          inputs: 'R (Demônio) → A (Giro) → X → X → X + A',
          descPt: 'O corte giratório (A) introduzido em MH4 fecha distâncias instantaneamente e enche a barra Arquidemônio.',
          descEn: 'Demon Flurry Rush (A) closes gaps fast and rapidly charges Archdemon Gauge.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Ciclo Demônio → Arquidemônio',
          nameEn: 'Demon to Archdemon Loop',
          inputs: 'R → X → X → X → A → R (sair) → X + A (Mini-Dança)',
          descPt: 'Encha a barra em Modo Demônio e aproveite a velocidade do Modo Arquidemônio enquanto recupera vigor.',
          descEn: 'Fill gauge in Demon Mode, then exploit Archdemon dashes and Demon Flurry while stamina recovers.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Dança Demoníaca Clássica (Suco de Corrida)',
          nameEn: 'Classic Mega Dash Juice Demon Dance',
          inputs: 'R → △ + ○ → × (Rolar) → △ + ○',
          descPt: 'Em MHFU, usar Mega Suco de Corrida permite manter o Modo Demônio infinito sem drenar vigor.',
          descEn: 'Pairing Mega Dash Juice with Demon Dance enables relentless infinite-stamina pressure in MHFU.',
        },
      ],
    },
  },
  {
    id: 'hammer',
    namePt: 'Martelo',
    nameEn: 'Hammer',
    damageType: 'blunt',
    rolePt: 'Impacto Puro • Rei do Atordoamento (KO)',
    roleEn: 'Pure Blunt • King of Stun (KO)',
    difficulty: 2,
    mobility: 4,
    defense: 1,
    reach: 2,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Clava brutal de impacto puro capaz de se mover livremente enquanto carrega golpes esmagadores. Focado na cabeça do monstro para causar atordoamentos (KO) e exaustão contínua.',
    summaryEn: 'Brutal blunt powerhouse that moves freely while charging devastating blows. Focuses relentlessly on the head to trigger repeated Stuns (KO) and Exhaust.',
    mechanicsPt: 'Segure R2 para carregar em 3 níveis enquanto caminha. Nível 2 desfere o gancho ascendente de alto KO; Nível 3 parado desencadeia o Big Bang / Brutal Big Bang.',
    mechanicsEn: 'Hold R2 to charge through 3 tiers on the move. Level 2 delivers a lunging KO uppercut; stationary Level 3 unleashes devastating heavy slams.',
    tipsPt: 'Fique sempre à frente ou na diagonal da cabeça do monstro; o Martelo não corta caudas, mas quebra chifres e carapaças duras com facilidade.',
    tipsEn: 'Stay angled near the monster’s head; Hammer cannot sever tails, but shatters horns and hard shells effortlessly.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Golpe Poderoso (Mighty Charge Slam)',
          nameEn: 'Mighty Charge Slam',
          inputs: 'Segurar R2 (Nível 3) → △ + ○ (Segurar) → Soltar',
          descPt: 'Evolução exclusiva de Wilds que leva o carregamento ao Nível 4 com impacto explosivo na cabeça.',
          descEn: 'Wilds’ overcharged finisher escalating Level 3 Charge into an earth-shattering Mighty Charge Slam.',
        },
        {
          namePt: 'Gancho de Contragolpe (Offset Upswing)',
          nameEn: 'Golf Swing Offset Counter',
          inputs: '△ → △ → △ (sincronizado com golpe inimigo)',
          descPt: 'O terceiro golpe (Golf Swing) funciona como ataque Offset capaz de derrubar o monstro no choque.',
          descEn: 'The third △ Golf Swing acts as an Offset counter that topples attacking monsters.',
        },
        {
          namePt: 'Esquiva Mantendo Carga (Keeping Sway)',
          nameEn: 'Charge Step',
          inputs: 'Segurar R2 + ○',
          descPt: 'Esquiva rápida com gancho que reposiciona sem perder o nível de carregamento atual.',
          descEn: 'Quick evasive dash that repositions without dropping your current charge level.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Cratera de Impacto (Impact Crater)',
          nameEn: 'Impact Crater',
          inputs: 'Segurar R2 (Nível 3) → ZL + A',
          descPt: 'Salto de Cabinseto que esmaga o monstro caído com múltiplos impactos massivos.',
          descEn: 'Wirebug leaping slam that delivers massive multi-hit damage on stunned monsters.',
        },
        {
          namePt: 'Esquiva de Água (Water Strike)',
          nameEn: 'Water Strike Counter',
          inputs: 'A (no tempo exato do ataque) → X (Golf Swing)',
          descPt: 'Contra-ataque rápido que absorve um golpe inimigo e devolve o Golf Swing na cabeça.',
          descEn: 'Quick counter parry that negates an incoming hit and immediately returns a Golf Swing.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Combo Big Bang Completo',
          nameEn: 'Full Big Bang Combo',
          inputs: '○ → ○ → ○ → ○ → ○ (em monstro caído/atordoado)',
          descPt: 'Cinco esmagamentos consecutivos que escalam em dano até o golpe final devastador.',
          descEn: 'Five escalating slams delivering massive damage during knockdowns or KO.',
        },
        {
          namePt: 'Carga Poderosa + Giro de Prendedor',
          nameEn: 'Power Charge + Spinning Claw',
          inputs: 'R2 + ○ (Ativar Carga) → Segurar R2 (Nv 3) → L2',
          descPt: 'Após o golpe carregado, aperte L2 para girar pelo ar agarrando e amolecendo a cabeça.',
          descEn: 'After a Level 3 Brutal Big Bang, tap L2 to launch into a spinning Clutch Claw tenderize.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Cadeia de Cargas Rápidas',
          nameEn: 'Valor Charged Chain',
          inputs: 'Segurar R → Soltar → Segurar R → Soltar → Segurar R',
          descPt: 'Encadeia múltiplos golpes carregados ultrarrápidos no Modo Valor.',
          descEn: 'Chains rapid back-to-back charge slams while in Valor State.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Combo Triplo Golf Swing',
          nameEn: 'Triple Pound (Golf Swing)',
          inputs: 'X → X → X → B (Rolar)',
          descPt: 'O combo clássico de maior dano e atordoamento por segundo na cabeça de monstros caídos.',
          descEn: 'Classic high-DPS, high-KO triple pound finishing with the massive Golf Swing.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Gancho Nível 2 + Super Pound Nível 3',
          nameEn: 'Level 2 Uppercut & Level 3 Super Pound',
          inputs: 'R (Nv 2 para aproximar) / R parado (Nv 3 para dano)',
          descPt: 'Use Nível 2 para acumular KO rapidamente e Nível 3 parado para punir giros do monstro.',
          descEn: 'Snipe heads with Level 2 Uppercut for fast KO and stationary Level 3 Super Pound for heavy openings.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Super Pound Clássico & Triple Pound',
          nameEn: 'Classic Super Pound & Triple Pound',
          inputs: 'Segurar R (parado) → Soltar / △ → △ → △',
          descPt: 'Em MHFU o Martelo domina a maioria dos monstros mantendo-os presos em ciclos de atordoamento.',
          descEn: 'MHFU Hammer excels at stun-locking monsters by timing stationary Super Pounds on head turns.',
        },
      ],
    },
  },
  {
    id: 'hunting-horn',
    namePt: 'Berrante de Caça',
    nameEn: 'Hunting Horn',
    damageType: 'blunt',
    rolePt: 'Impacto & Melodias • Buffs para Toda a Equipe',
    roleEn: 'Blunt & Melodies • Party-Wide Buffs',
    difficulty: 4,
    mobility: 4,
    defense: 1,
    reach: 4,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Instrumento colossal de impacto que esmaga cabeças enquanto toca melodias capazes de buffar ataque, defesa, ouvido, vigor e curar toda a equipe simultaneamente.',
    summaryEn: 'Colossal musical blunt weapon that crushes skulls while playing melodies granting Attack Up, Earplugs, Stamina, Defense, and Healing to the entire party.',
    mechanicsPt: 'Cada ataque (△, ○, △+○) gera uma nota colorida na partitura. Alinhe as notas da melodia desejada e pressione R2 para tocar a Performance — sempre mantendo Autoaprimoramento (Self-Improvement) ativo!',
    mechanicsEn: 'Each attack queues a colored note. Line up melody patterns and press R2 to perform — always keep Self-Improvement active for movement speed and Mind’s Eye!',
    tipsPt: 'Nunca fique tocando longe do monstro: as ondas sonoras da Performance causam alto dano e KO diretamente na cabeça do alvo.',
    tipsEn: 'Never corner-horn! Performances and soundwaves deal heavy blunt and KO damage right in the monster’s face.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Bolha de Eco + Performance com Bis',
          nameEn: 'Echo Bubble + Performance Beat & Encore',
          inputs: 'R2 + × (Bolha) → R2 (Performance) → R2 no ritmo → △ + ○ (Bis)',
          descPt: 'A Bolha de Eco cria uma zona que pulsa dano extra a cada nota tocada dentro dela.',
          descEn: 'Echo Bubble creates a resonance zone that triggers bonus sonic bursts on every note played inside it.',
        },
        {
          namePt: 'Melodia Especial (Offset / Resounding)',
          nameEn: 'Special Performance (Offset Melody)',
          inputs: 'Encher notas da Melodia Especial → R2 + △ + ○',
          descPt: 'Executa um contra-ataque sonoro Offset que derruba monstros atacando ou dispara ondas perfurantes.',
          descEn: 'Unleashes an Offset Melody counter that topples attacking monsters or fires piercing sonic waves.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Combo Magnífico Trio + Trinado Infernal',
          nameEn: 'Magnificent Trio → Infernal Melody',
          inputs: 'Notas diferentes → ZR + X (Trio) → ZR',
          descPt: 'Toca todas as três melodias da arma de uma só vez e engata a Melodia Infernal (+20% ataque).',
          descEn: 'Activates all three melodies simultaneously and chains into Infernal Melody (+20% Attack).',
        },
        {
          namePt: 'Quebrador Terrestre (Earthshaker)',
          nameEn: 'Earthshaker Silkbind',
          inputs: 'ZL + A',
          descPt: 'Crava uma lâmina sonora no monstro e detona uma onda sísmica de altíssimo dano.',
          descEn: 'Drives a tethered blade into the monster and detonates a massive sonic shockwave.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Onda de Eco Giratória (Iceborne)',
          nameEn: 'Echo Attack Spin (Iceborne)',
          inputs: 'Qualquer golpe → L2 (Giro de Eco)',
          descPt: 'Gira o berrante aplicando múltiplos acertos rápidos de alto dano elemental/físico e gerando notas de Eco.',
          descEn: 'Spins the horn for rapid multi-hit damage and queues Echo Wave melodies.',
        },
        {
          namePt: 'Performance + Encore (Bis)',
          nameEn: 'Performance → Encore',
          inputs: 'R2 → R2 (no fim da melodia)',
          descPt: 'Dobra a duração e potencia o efeito da melodia enquanto golpeia o monstro duas vezes.',
          descEn: 'Upgrades and extends active buffs while landing heavy soundwave swings.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Notas Duplas (Double Notes)',
          nameEn: 'Double Note Recital',
          inputs: 'Acertar monstros para gerar Notas Duplas → R',
          descPt: 'Acertar ataques gera Notas Duplas que ativam tanto a melodia atual quanto a anterior automaticamente.',
          descEn: 'Landing hits generates Double Notes that automatically encore the previous song on recital.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Superpound + Floreio (Flourish)',
          nameEn: 'Flourish Double-Note & Recital',
          inputs: 'Direcional + A (2 notas em 1 golpe) → R (Recital)',
          descPt: 'O movimento Flourish permite encaixar duas notas em uma única animação rápida.',
          descEn: 'Forward A Flourish lets you input two notes inside a single quick swing.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Autoaprimoramento + Ataque UP',
          nameEn: 'Self-Improvement & Attack Up Recital',
          inputs: 'X → X → R (Autoaprimoramento) → Notas → R',
          descPt: 'Inaugurou o sistema moderno onde notas são geradas atacando o monstro em vez do modo recital parado.',
          descEn: 'Introduced the modern system of building notes directly via combat swings.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Modo Recital Clássico',
          nameEn: 'Classic Recital Mode',
          inputs: 'R (Entrar em Recital) → △ / ○ / △ + ○ → R (Sair)',
          descPt: 'Em MHFU, o berrante entra no modo recital para tocar sequências musicais dedicadas.',
          descEn: 'In MHFU, enter Recital stance to play dedicated note sequences for team buffs.',
        },
      ],
    },
  },
  {
    id: 'lance',
    namePt: 'Lança',
    nameEn: 'Lance',
    damageType: 'cut',
    rolePt: 'Fortaleza Inabalável • Defesa Máxima & Contra-Ataques',
    roleEn: 'Immovable Fortress • Top Guard & Counters',
    difficulty: 2,
    mobility: 3,
    defense: 5,
    reach: 5,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'O escudo mais poderoso da franquia aliado a estocadas cirúrgicas contínuas. Permite permanecer colado ao monstro sem nunca recuar, absorvendo os ataques mais letais e devolvendo contra-golpes precisos.',
    summaryEn: 'The strongest shield in the franchise paired with surgical continuous thrusts. Stay glued to the monster without retreating, blocking lethal blows and countering relentlessly.',
    mechanicsPt: 'Estocadas de Lança utilizam automaticamente o melhor multiplicador entre Corte e Impacto em cada parte. Combine o ritmo de 3 estocadas com Contra-Estocada (Counter Thrust) e Salto de Escudo (Guard Dash).',
    mechanicsEn: 'Lance pokes intelligently use favorable hitzone math. Chain 3-thrust rhythms into Counter Thrust, Power Guard, and Guard Dash to maintain 100% uptime.',
    tipsPt: 'A habilidade Guarda (Guard) e Guarda Avançada (Guard Up) transformam você em uma muralha intransponível até contra raios de Dragões Anciões.',
    tipsEn: 'Pairing Guard and Guard Up turns you into an unbreakable wall even against Elder Dragon beams.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Estocada Tripla + Estocada Tripla Final',
          nameEn: 'Mid/High Thrust → Triple Thrust Finisher',
          inputs: '△/○ → △/○ → △/○ → △ (Triple Thrust)',
          descPt: 'Wilds adiciona um 4º golpe rápido de três estocadas encadeadas que mantém pressão ininterrupta.',
          descEn: 'Wilds introduces a rapid 4th-hit Triple Thrust finisher for seamless nonstop pressure.',
        },
        {
          namePt: 'Contra-Ataque Carregado + Retribuição',
          nameEn: 'Charge Counter & Payback Thrust',
          inputs: 'R2 (Guarda Perfeita) → ○ / Segurar R2 + ○',
          descPt: 'Bloqueio perfeito dispara Retribuição ou inicia Disputa de Força (Power Clash) com o escudo.',
          descEn: 'Perfect Guard unleashes Payback Thrust or triggers an epic shield Power Clash.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Bloqueio Instintivo → Corte Cruzado',
          nameEn: 'Insta-Block → Cross Sweep',
          inputs: 'R2 (no frame exato) → △',
          descPt: 'Defende sem sofrer dano nem recuo e devolve o poderoso Cross Sweep duplo.',
          descEn: 'Parries with zero chip damage and counters immediately with a heavy double Cross Sweep.',
        },
        {
          namePt: 'Salto de Escudo + Estocada Salto (Sunbreak)',
          nameEn: 'Guard Dash → Leaping Thrust Loop',
          inputs: 'R2 + Direcional + △ → ○ → Repetir',
          descPt: 'Mantém o escudo erguido enquanto avança aplicando 3 golpes rápidos ideais para dano elemental.',
          descEn: 'Advances behind your shield into a 3-hit Leaping Thrust loop, deadly with elemental lances.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Contra-Garra (Counter Claw — Iceborne)',
          nameEn: 'Clutch Claw Counter',
          inputs: 'R2 + ○ → L2 (ao receber ataque)',
          descPt: 'Ao ser atingido na postura, você voa automaticamente no monstro com super-armadura para amolecer a parte.',
          descEn: 'Blocking an attack in Counter Claw launches you straight onto the monster with hyper-armor to tenderize.',
        },
        {
          namePt: 'Ciclo de 3 Estocadas + Contra-Ataque',
          nameEn: 'Triple Poke → Counter Cancel',
          inputs: '○ → ○ → ○ → R2 + ○ (cancela recuperação)',
          descPt: 'Cancela a animação do terceiro golpe com uma contra-estocada mantendo DPS constante.',
          descEn: 'Cancels recovery after the 3rd poke into a quick Counter Thrust to loop endlessly.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Striker: Investida Contínua',
          nameEn: 'Striker Dash Charge Finisher',
          inputs: 'R + X + A (Corrida) → X (Estocada Final)',
          descPt: 'No estilo Striker de MHGU, o golpe final da corrida tem um dos maiores multiplicadores de dano do jogo.',
          descEn: 'In MHGU Striker Style, the Dash Charge Finisher boasts massive motion value.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Salto de Corrida (Montaria em Terreno Plano)',
          nameEn: 'Charge Jump Mount',
          inputs: 'R + X + A (Corrida) → Frente + B → X',
          descPt: 'Junto com a Glaive Inseto, a Lança podia saltar e montar monstros mesmo sem degraus em MH4U.',
          descEn: 'Alongside Insect Glaive, Lance could vault and mount monsters on flat ground in MH4U.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Estocadas + Contra-Ataque (Estreia 3ª Gen)',
          nameEn: '3-Poke + Counter Thrust',
          inputs: 'A → A → A → R + A (Contra)',
          descPt: 'Reina absoluta também no combate subaquático de MH3U com alcance e precisão imbatíveis.',
          descEn: 'Dominates underwater combat in MH3U with unmatched reach, defense, and counter-pokes.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Três Estocadas + Passo Lateral (Evade Lancing)',
          nameEn: 'Classic 3-Poke & Triple Sidestep',
          inputs: '○ → ○ → ○ → × (Passo Lateral/Trás) → Repetir',
          descPt: 'O clássico ritmo de 3 estocadas seguidas de passo de esquiva para resetar o combo.',
          descEn: 'Classic 3-poke cadence reset with a crisp backhop or sidestep.',
        },
      ],
    },
  },
  {
    id: 'gunlance',
    namePt: 'Lançarma',
    nameEn: 'Gunlance',
    damageType: 'cut',
    rolePt: 'Escudo Pesado • Explosões que Ignoram Armadura',
    roleEn: 'Heavy Shield • Armor-Ignoring Shelling',
    difficulty: 3,
    mobility: 2,
    defense: 5,
    reach: 4,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Lança mecanizada com canhão acoplado e escudo pesado. Seus disparos de munição (Normal, Longa ou Ampla) e o Fogo de Serpe ignoram a dureza da carapaça do monstro, causando dano fixo explosivo.',
    summaryEn: 'Mechanized lance fitted with an explosive cannon and heavy shield. Shelling (Normal, Long, Wide) and Wyvern’s Fire ignore monster armor for consistent fixed damage.',
    mechanicsPt: 'Escolha o estilo conforme o tipo de munição: Normal brilha no Full Burst (Descarga Total), Ampla brilha em Estocada + Tiro, e Longa brilha em disparos carregados e Estaca de Serpe.',
    mechanicsEn: 'Match combos to shell type: Normal excels at Full Burst, Wide at Poke-Shell, and Long at Charged Shells and Wyrmstake.',
    tipsPt: 'A habilidade Artilharia (Artillery) e Capacidade de Carga são indispensáveis para maximizar o dano explosivo.',
    tipsEn: 'Artillery and Load Shells / Capacity Boost are essential skills for maximizing shelling DPS.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Multi-Estaca Completa (Wyrmstake Full Burst)',
          nameEn: 'Wyrmstake Full Burst → Multi-WSFB',
          inputs: '○ (Avanço) → △ + ○ → △ + ○ (repete com 2 cargas de Wyvern’s Fire)',
          descPt: 'Wilds permite encadear duas Descargas Totais com Estaca de Serpe e disparar Wyvern’s Fire em sequência.',
          descEn: 'Wilds chains double Wyrmstake Full Bursts straight into rapid double-charge Wyvern’s Fire.',
        },
        {
          namePt: 'Recarga Rápida com Guarda Perfeita',
          nameEn: 'Guard Point Quick Reload',
          inputs: 'R2 + ○ (no momento do golpe) → △ (Slam)',
          descPt: 'A Recarga Rápida agora possui Guard Point que defende golpes enquanto recarrega os projéteis.',
          descEn: 'Quick Reload now features a built-in Guard Point to deflect hits while reloading.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Salto Propulsor (Blast Dash) → Full Burst',
          nameEn: 'Blast Dash → Slam → Full Burst',
          inputs: 'Segurar ○ (voar) → △ (Slam) → ○ (Full Burst) → △ (Wide Sweep)',
          descPt: 'Usa o canhão como foguete para cruzar o mapa voando e aterrissar direto em uma Descarga Total.',
          descEn: 'Rocket across the arena with Blast Dash straight into Overhead Slam and Full Burst.',
        },
        {
          namePt: 'Bullet Barrage (Sunbreak)',
          nameEn: 'Bullet Barrage Silkbind',
          inputs: 'ZL + A (2 Cabinsetos)',
          descPt: 'Recarrega tudo automaticamente, voa até o monstro e descarrega munição + Estaca + Wyvern’s Fire de uma vez!',
          descEn: 'Auto-reloads everything, rockets forward, and fires all shells, Wyrmstake, and Wyvern’s Fire simultaneously.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Explosão de Estaca (Wyrmstake Blast — Iceborne)',
          nameEn: 'Wyrmstake Blast Setup & Full Burst',
          inputs: 'L2 + ○ (Carregar Atiradeira) → △ + ○ (Cravar) → Disparos',
          descPt: 'Crava uma mina no monstro que explode uma segunda vez toda vez que um disparo seu acerta a área.',
          descEn: 'Plants a sticky mine that triggers bonus explosions on every subsequent shell impact.',
        },
        {
          namePt: 'Loop Infinito de Descarga Total',
          nameEn: 'Infinite Full Burst Loop',
          inputs: '△ + ○ → △ (Slam) → ○ (Full Burst) → △ (Sweep) → R2 + ○ (Reload) → △ + ○',
          descPt: 'Ciclo contínuo de alto dano para Lançarmas de munição Normal.',
          descEn: 'Relentless high-damage Normal shelling loop.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Disparo Rápido Contínuo',
          nameEn: 'Valor Rapid Shelling',
          inputs: 'A → A → A → A → A (escala dano a cada tiro)',
          descPt: 'No Modo Valor, cada tiro consecutivo causa mais dano que o anterior.',
          descEn: 'In Valor State, chained rapid shells escalate in power with each shot.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Estocada + Disparo (Wide) / Full Burst (Normal)',
          nameEn: 'Poke-Shell & Slam Full Burst',
          inputs: 'X → X → A (Disparo) / X + A → X → X (Slam) → A (Full Burst)',
          descPt: 'Clássico equilíbrio entre estocadas precisas e descargas explosivas.',
          descEn: 'Classic mix of poke-shell pressure and Overhead Slam Full Burst.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Slam → Full Burst + Fogo de Serpe',
          nameEn: 'Full Burst & Wyvern’s Fire',
          inputs: 'X → X → X (Slam) → A (Full Burst) / R + X + A (Wyvern’s Fire)',
          descPt: 'MH3U introduziu a Recarga Rápida e o Full Burst, revolucionando o fluxo da arma.',
          descEn: 'MH3U introduced Quick Reload and Full Burst, defining modern Gunlance flow.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Estocadas + Fogo de Serpe Clássico',
          nameEn: 'Classic Poke-Shell & Wyvern’s Fire',
          inputs: '△ → △ → ○ → △ → R + △ + ○ (Fogo de Serpe)',
          descPt: 'Excelente em MHFU contra monstros de carapaça dura como Gravios e Basarios.',
          descEn: 'Shines in MHFU against heavily armored monsters like Gravios and Basarios.',
        },
      ],
    },
  },
  {
    id: 'switch-axe',
    namePt: 'Transmachado',
    nameEn: 'Switch Axe',
    damageType: 'cut',
    rolePt: 'Transformação • Machado Ágil ↔ Espada Explosiva',
    roleEn: 'Morphing • Agile Axe ↔ Explosive Sword',
    difficulty: 3,
    mobility: 3,
    defense: 1,
    reach: 5,
    debut: 'Monster Hunter 3 Ultimate',
    summaryPt: 'Arma de engenharia avançada que alterna fluidamente entre um Machado de longo alcance (que carrega a barra) e uma Espada energizada por frascos (Poder, Elemental, Exaustão ou Paralisia).',
    summaryEn: 'Engineered morphing weapon switching fluidly between a long-reach Axe (charging gauge) and a phial-powered Sword (Power, Element, Exhaust, or Paralysis).',
    mechanicsPt: 'Lute no Modo Machado para carregar a Barra de Troca, mude para o Modo Espada (R2) para atingir o Estado Amplificado (explosões extras a cada corte) e finalize com Descarga Elemental.',
    mechanicsEn: 'Build Switch Gauge in Axe mode, morph to Sword (R2) to reach Amped State (extra phial bursts per hit), and unleash Elemental Discharge finishers.',
    tipsPt: 'A habilidade Extensor de Esquiva (Evade Extender) eleva drasticamente a mobilidade e sobrevivência do Transmachado.',
    tipsEn: 'Evade Extender dramatically elevates Switch Axe positioning and survivability.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Corte de Liberação Total (Full Release Slash)',
          nameEn: 'Full Release Slash',
          inputs: 'Em Estado Amplificado: Segurar R2 + △ + ○',
          descPt: 'O novo golpe supremo de Wilds: explosão colossal de energia do frasco com hiper-armadura.',
          descEn: 'Wilds’ signature super-finisher unleashing a massive phial blast with hyper-armor.',
        },
        {
          namePt: 'Contragolpe do Machado (Offset) & Contra da Espada',
          nameEn: 'Axe Offset Rising Slash & Sword Counter',
          inputs: 'Machado: △ + ○ (Offset) | Espada: R2 + △ (Contra-ataque)',
          descPt: 'Ganhou defesa ativa em ambos os modos: Offset derrubador no Machado e contra-corte rápido na Espada.',
          descEn: 'Active counters in both forms: Axe Offset topple and quick Sword Counter Rising Slash.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Loop de Transformação Rápida (Rapid Morph)',
          nameEn: 'Rapid Morph Combo Loop',
          inputs: 'Espada: ○ → ZR (Machado Duplo) → ZR (Espada) → Repetir',
          descPt: 'Com a habilidade Rapid Morph Nível 3, os golpes de transformação se tornam o maior DPS da arma.',
          descEn: 'With Rapid Morph Lv3, morph slashes become the fastest, hardest-hitting DPS loop.',
        },
        {
          namePt: 'Explosão Elemental de Contra-Ataque (Sunbreak)',
          nameEn: 'Elemental Burst Counter',
          inputs: 'ZR + X + A → ZR (no ataque inimigo)',
          descPt: 'Contra-ataca instantaneamente entrando em Estado Amplificado com barra cheia.',
          descEn: 'Counters an attack and instantly enters full Amped State.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Descarga de Soma Zero (Zero Sum Discharge)',
          nameEn: 'Zero Sum Discharge (ZSD)',
          inputs: 'Estado Amplificado: △ + ○ (ou agarrar com L2) → Repetir △',
          descPt: 'Crava a espada diretamente no monstro descarregando explosões contínuas até a detonação final.',
          descEn: 'Latches straight onto the monster for rapid phial ticks culminating in a massive blast.',
        },
        {
          namePt: 'Machado Potencializado (Power Axe — Iceborne)',
          nameEn: 'Power Axe Slam',
          inputs: 'Machado: ○ → ○ → ○ → △ (Heavy Slam)',
          descPt: 'Aumenta o dano de quebra de partes e atordoamento dos golpes de machado.',
          descEn: 'Empowers Axe mode with heightened stagger and partbreak modifiers.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Combo Infinito Espada (Energy Charge + Demon Riot)',
          nameEn: 'Infinite Sword Mode (Energy Charge)',
          inputs: 'Demon Riot + Energy Charge → X → X → A → X',
          descPt: 'Combinação lendária de Artes de Caçador que permite permanecer em Modo Espada indefinidamente.',
          descEn: 'Iconic Hunter Art combo enabling permanent powered-up Sword Mode.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Cortes Selvagens → Transformação',
          nameEn: 'Wild Swing → Morph Finisher',
          inputs: 'Machado: X + A → A → A → R → X → X → A',
          descPt: 'Converte o balanço contínuo do machado em uma transição fluida para o Modo Espada.',
          descEn: 'Converts Axe Wild Swings fluidly into Sword Mode slashes.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Estreia: Corte Vertical de Espada + Descarga',
          nameEn: 'Sword Slash Loop & Elemental Discharge',
          inputs: 'R (Espada) → X → A → X → A → X + A (repetir X)',
          descPt: 'Arma estreante da 3ª geração; brilha com o Frasco de Poder em lutas terrestres e aquáticas.',
          descEn: '3rd-gen debut weapon; Power Phial Sword slashes shine on both land and underwater.',
        },
      ],
    },
  },
  {
    id: 'charge-blade',
    namePt: 'Lâmina Dínamo',
    nameEn: 'Charge Blade',
    damageType: 'cut',
    rolePt: 'Técnica Suprema • Escudo Guard Point & Explosões',
    roleEn: 'Technical Masterpiece • Guard Points & Phial Bursts',
    difficulty: 5,
    mobility: 3,
    defense: 4,
    reach: 4,
    debut: 'Monster Hunter 4 Ultimate',
    summaryPt: 'A arma mais técnica de Monster Hunter: acumule energia no Modo Espada e Escudo, armazene nos frascos, carregue o escudo e descarregue um Machado gigantesco em explosões (SAED) ou modo serra (Savage Axe).',
    summaryEn: 'Monster Hunter’s most technical weapon: build energy in Sword & Shield mode, store phials, charge your shield, and unleash a giant Axe via SAED blasts or Savage Axe buzzsaw.',
    mechanicsPt: '1) Carregue a espada com ○ segurado até os frascos ficarem vermelhos; 2) Armazene com R2+○; 3) Carregue o escudo (cancela AED com R2); 4) Utilize Guard Points nas transformações para contra-atacar direto em SAED ou Serra!',
    mechanicsEn: '1) Charge Double Slash (hold ○) to red glow; 2) Store phials (R2+○); 3) Charge Shield (R2 cancel AED); 4) Trigger Guard Points on morphs to counter straight into SAED or Savage Axe!',
    tipsPt: 'Frascos de Impacto causam KO na cabeça ignorando armadura; Frascos Elementais atingem números astronômicos em monstros com fraqueza ★★★.',
    tipsEn: 'Impact Phials stun monsters regardless of hitzones; Element Phials deal astronomical damage to ★★★ weaknesses.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Modo Machado Poderoso (Serra) + AED Duplo',
          nameEn: 'Power Axe (Buzzsaw) → AED → AED Follow-up',
          inputs: 'Guarda Perfeita / Ferida (L2+R1) → Segurar ○ → ○ → ○',
          descPt: 'Em Wilds, estourar feridas ou fazer Guarda Perfeita ativa a Serra que reduz o gasto de frascos e engata AED Duplo + SAED.',
          descEn: 'Wilds activates Savage Axe via Perfect Guard or Focus Strike, halving phial cost and chaining AED → AED Follow-up → SAED.',
        },
        {
          namePt: 'Sobrecarga de Frascos (Overcharged Phials)',
          nameEn: 'Overcharged Phials Loop',
          inputs: 'R2 + ○ (já com frascos cheios) → Escudo Carregado → SAED',
          descPt: 'Recarregar frascos já cheios sobrecarrega sua potência, aumentando drasticamente o dano das explosões.',
          descEn: 'Storing energy on full phials overcharges them for massively amplified burst damage.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Contra-Pico Total (Counter Peak Performance)',
          nameEn: 'Counter Peak Performance → SAED / CSS',
          inputs: 'ZL + A (bloqueia golpe) → X + A (SAED) ou X (Serra)',
          descPt: 'Bloqueia qualquer ataque com Cabinseto, enche todos os frascos na hora e já contra-ataca com SAED.',
          descEn: 'Wirebug guard counter that instantly fills all phials and flows straight into SAED or Spinning Axe.',
        },
        {
          namePt: 'Lança-Fogo de Machado (Ready Stance — Sunbreak)',
          nameEn: 'Ready Stance Buzzsaw Loop',
          inputs: 'Em Serra: A → ZL + B (Ready Stance) → A → Repetir',
          descPt: 'Mantém a Serra Giratória ativa continuamente com bloqueios rápidos entre golpes.',
          descEn: 'Keeps Condensed Spinning Slash active indefinitely while guarding between heavy axe swings.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Guard Point → Super Descarga (SAED)',
          nameEn: 'Guard Point → SAED Counter',
          inputs: 'R2 + △ (no tempo do golpe) → △ + ○',
          descPt: 'O movimento mais icônico de MHW: defender com a transformação e devolver uma explosão em linha reta.',
          descEn: 'MHW’s iconic counter: Guard Point an attack with morph-to-axe and fire an instant SAED.',
        },
        {
          namePt: 'Machado Selvagem (Savage Axe — Iceborne)',
          nameEn: 'Savage Axe Activation & Loop',
          inputs: '△ + ○ → L2 (no início da animação) → △ → ○ → Repetir',
          descPt: 'Ativa a lâmina giratória que fatia múltiplos acertos em cada corte de machado.',
          descEn: 'Activates the spinning saw blade for devastating multi-tick axe cleaves.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Loop Infinito de Frascos',
          nameEn: 'Valor Axe Elemental Discharge Loop',
          inputs: 'Modo Valor (Escudo Azul): A → A → A (ED II → ED III)',
          descPt: 'Escudo carregado automaticamente no Modo Valor com cadeia explosiva de machado contínua.',
          descEn: 'Automatic charged shield in Valor State with relentless chained Axe Discharges.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Carregar Escudo + Guard Point → AED',
          nameEn: 'Shield Charge + Guard Point AED',
          inputs: 'Segurar A → R + A → X + A → X + A → R (Escudo) → GP → X + A',
          descPt: 'Estreia lendária em MH4U: o Guard Point de transformação seguido de AED na cabeça dominava o jogo.',
          descEn: 'Legendary MH4U debut: Morph Guard Point into head-sniping AED.',
        },
      ],
    },
  },
  {
    id: 'insect-glaive',
    namePt: 'Glaive Inseto',
    nameEn: 'Insect Glaive',
    damageType: 'cut',
    rolePt: 'Acrobacia Aérea • Extratos de Kinseto & Montarias',
    roleEn: 'Aerial Acrobat • Kinsect Extracts & Mounts',
    difficulty: 3,
    mobility: 5,
    defense: 1,
    reach: 4,
    debut: 'Monster Hunter 4 Ultimate',
    summaryPt: 'Bastão lâmina duplo acompanhado de um Kinseto que coleta extratos coloridos do monstro (Vermelho = combos aprimorados, Branco = velocidade/salto, Laranja = defesa/super-armadura) enquanto domina os céus.',
    summaryEn: 'Double-ended glaive paired with a Kinsect that harvests colored monster extracts (Red = upgraded combos, White = speed/vault, Orange = defense/knockback resistance) while ruling the skies.',
    mechanicsPt: 'Colete primeiro os extratos Vermelho + Branco (e Laranja para o Buff Triplo!). Lute no chão para maior DPS sustentado e use saltos acrobáticos para desviar de ataques terrestres e montar monstros.',
    mechanicsEn: 'Always gather Red + White (and Orange for Triple Up!). Ground combos deliver peak DPS while aerial vaults dodge ground attacks and score easy mounts.',
    tipsPt: 'Extrato Vermelho costuma vir da cabeça/partes ofensivas, Branco das pernas/asas e Laranja do tronco/costas.',
    tipsEn: 'Red typically comes from the head/weapons, White from wings/legs, and Orange from torso/back.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Ataque Carregado + Espiral Ascendente',
          nameEn: 'Descending Slash → Rising Spiral Slash',
          inputs: 'Buff Triplo: Segurar ○ → Soltar → L2 + ○ (Rising Spiral)',
          descPt: 'Consome o Buff Triplo para subir em um tornado devastador enquanto o Kinseto coleta novos extratos no ar.',
          descEn: 'Spends Triple Buff to launch a devastating vertical tornado while your Kinsect harvests fresh extracts mid-air.',
        },
        {
          namePt: 'Modo de Foco: Kinseto Sincronizado',
          nameEn: 'Focus Mode Assist Attacks',
          inputs: 'L2 (Foco) + △ → △ → ○',
          descPt: 'No Modo de Foco, o Kinseto ataca junto em cada golpe coletando extratos automaticamente.',
          descEn: 'In Focus Mode, your Kinsect strikes alongside every slash and automatically collects extracts.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Salto Aéreo + Mergulho de Serpe (Diving Wyvern)',
          nameEn: 'Aerial Bounce Chain → Diving Wyvern',
          inputs: 'ZR + B → A (quicando até 3×) → ZL + A (Diving Wyvern)',
          descPt: 'Cada quique aéreo aumenta o multiplicador de dano do mergulho final Diving Wyvern.',
          descEn: 'Each mid-air bounce boosts the final Diving Wyvern plunge multiplier.',
        },
        {
          namePt: 'Corte Tetrasselo (Tetraseal Slash)',
          nameEn: 'Tetraseal Slash Ground Combo',
          inputs: '△ → △ → ○ (Tetraseal com Kinseto Assistente)',
          descPt: 'Combo terrestre de altíssimo dano elemental com ataque coordenado do Kinseto.',
          descEn: 'High-elemental ground finisher triggering coordinated Assist Kinsect strikes.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Mergulho Descendente (Descending Thrust — Iceborne)',
          nameEn: 'Descending Thrust',
          inputs: 'R2 + × (Salto) → R2 (no ar) → ○ (Tornado Slash)',
          descPt: 'Mergulho perfurante que faz o Kinseto atravessar o corpo inteiro do monstro deixando poeiras.',
          descEn: 'Piercing aerial plunge that drills your Kinsect straight through the monster’s body.',
        },
        {
          namePt: 'Loop Terrestre Tornado Slash',
          nameEn: 'Ground Tornado Slash Combo',
          inputs: 'Com Extrato Vermelho: △ → △ → ○ (Tornado) → Rolar',
          descPt: 'A sequência terrestre mais rápida e letal em MHW.',
          descEn: 'Fastest, highest-DPS ground combo loop in MHW.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Arte: Extract Hunter + Loop Infinito',
          nameEn: 'Extract Hunter + Infinite Ground Loop',
          inputs: 'Extract Hunter (Buff Triplo instantâneo) → X → X → A → Repetir',
          descPt: 'Garante os 3 extratos de uma vez com um único disparo do Kinseto.',
          descEn: 'Instantly grabs all 3 extracts in one Kinsect shot.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Montaria Instantânea + Loop Infinito',
          nameEn: 'Flat-Ground Vault Mount & Infinite Loop',
          inputs: 'R + B → X (Montar) | No chão: X → X → A → X → X → A',
          descPt: 'A arma estreante que dominou MH4U com montarias rápidas e o combo infinito X-X-A.',
          descEn: 'MH4U’s dominant debut weapon combining effortless mounts with the endless X-X-A loop.',
        },
      ],
    },
  },
  {
    id: 'light-bowgun',
    namePt: 'Fuzilarco Leve',
    nameEn: 'Light Bowgun',
    damageType: 'shot',
    rolePt: 'Atirador Ágil • Tiro Rápido Elemental & Status',
    roleEn: 'Agile Gunner • Rapid Fire Element & Status',
    difficulty: 2,
    mobility: 5,
    defense: 1,
    reach: 5,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Arma de fogo leve e extremamente móvel, especialista em **Tiro Rápido (Rapid Fire)** que dispara rajadas múltiplas por munição gasta — excelente para derreter fraquezas elementais e aplicar Sono/Paralisia.',
    summaryEn: 'Lightweight, highly mobile firearm specializing in **Rapid Fire** multi-shot volleys per ammo spent — ideal for shredding elemental weaknesses and applying Sleep/Paralysis.',
    mechanicsPt: 'Mantenha-se sempre na **Distância Crítica** (mira destacada) para dano máximo. Combine minas terrestres (Wyvernblast) com esquivas deslizantes para controlar o campo de batalha.',
    mechanicsEn: 'Always stay within **Critical Distance** (highlighted reticle) for peak damage. Pair Wyvernblast mines with evasive slides to control the battlefield.',
    tipsPt: 'Fuzilarcos Leves elementais ou de munição Perfurante (Pierce) brilham contra monstros grandes e longos como Leviatãs e Dragões Anciões.',
    tipsEn: 'Elemental and Pierce Rapid Fire LBGs shred long monsters like Leviathans and Elder Dragons.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Modo Tiro Rápido + Passo de Rajada (Chaser Shot)',
          nameEn: 'Rapid Fire Mode → Chaser Shot & Burst Step',
          inputs: '○ (Ativar Modo Tiro Rápido) → R2 → △ (Chaser) / × + R2 (Burst Step)',
          descPt: 'Wilds introduz uma barra de Tiro Rápido com esquivas atirando (Burst Step) e munições básicas infinitas!',
          descEn: 'Wilds introduces a dedicated Rapid Fire gauge with evasive Burst Step firing and infinite basic ammo.',
        },
        {
          namePt: 'Mina Adesiva + Ataque de Foco',
          nameEn: 'Adhesive Ammo & Focus Blast: Eagle Strike',
          inputs: 'R2 + ○ (Adesiva) / L2 + R1 (Disparo de Foco em Ferida)',
          descPt: 'Explode feridas à distância com precisão cirúrgica.',
          descEn: 'Detonates wounds from afar with surgical precision.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Tiro Rápido Perfurante 2 / Elemental + Mina',
          nameEn: 'Rapid Fire Pierce 2 / Elemental + Fanning Maneuver',
          inputs: 'ZL + X (Fanning Maneuver +10% Atk) → L2 + R2 (Rajada)',
          descPt: 'O giro de Cabinseto buffa o ataque enquanto reposiciona mantendo fogo contínuo.',
          descEn: 'Wirebug flank maneuver boosts attack power while keeping nonstop Rapid Fire pressure.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Esquiva com Recarga Automática (Evading Reload)',
          nameEn: 'Double Slide Evading Reload (Iceborne)',
          inputs: 'L2 + R2 → × → × (Recarga Deslizante)',
          descPt: 'Usando mods de Recarga Deslizante em Iceborne, você recarrega munições Pegajosas (Sticky) sem parar de se mover.',
          descEn: 'With Evading Reload mods in Iceborne, double-slide to reload Sticky ammo on the move.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Adept: Esquiva Perfeita + Recarga Poderosa',
          nameEn: 'Adept Evade Power Reload',
          inputs: 'B (no golpe inimigo) → X (Recarga + Buff de Dano)',
          descPt: 'A esquiva Adept concede corrida invencível e recarga potencializada com aumento de ataque.',
          descEn: 'Adept Evade grants an invulnerable sprint into a damage-boosted Power Reload.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Tiro Rápido Elemental / Status Locking',
          nameEn: 'Elemental Rapid Fire & Status Lock',
          inputs: 'Mirar (R) → A (Tiro Rápido Elemental / Sono + Bombas)',
          descPt: 'Referência absoluta em caçadas em grupo para travar monstros com Sono, Paralisia e Armadilhas.',
          descEn: 'Multiplayer staple for chaining Sleep, Paralysis, and Traps seamlessly.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Tiro Rápido Elemental sem Limitador',
          nameEn: 'Rapid Fire Elemental Volley',
          inputs: 'R (Mira) → A → B (Passo lateral) → A',
          descPt: 'Alta mobilidade para desviar de ataques enquanto mantém disparos rápidos nas zonas fracas.',
          descEn: 'Nimble sidesteps paired with Rapid Fire elemental shots on weak hitzones.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Disparo Rápido + Esquiva Clássica',
          nameEn: 'Classic Rapid Fire Positioning',
          inputs: 'R (Mira) → ○ (Disparo) → × (Rolar) → △ (Recarregar)',
          descPt: 'Excelente controle de distância em MHFU com recargas rápidas e mobilidade superior ao Fuzilarco Pesado.',
          descEn: 'Superior mobility and quick reloads for safe elemental kiting in MHFU.',
        },
      ],
    },
  },
  {
    id: 'heavy-bowgun',
    namePt: 'Fuzilarco Pesado',
    nameEn: 'Heavy Bowgun',
    damageType: 'shot',
    rolePt: 'Artilharia Pesada • Poder de Fogo Máximo & Escudo',
    roleEn: 'Heavy Artillery • Maximum Firepower & Auto-Guard',
    difficulty: 2,
    mobility: 1,
    defense: 4,
    reach: 5,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Canhão portátil de poder destrutivo avassalador. Sacrifica mobilidade por munições pesadas (Dispersão, Perfurante, Aglomerada), modos especiais de metralhadora/franco-atirador e bloqueio automático com escudo.',
    summaryEn: 'Portable artillery cannon boasting overwhelming firepower. Trades speed for heavy ammo (Spread, Pierce, Cluster), Wyvernheart/Wyvernsnipe ignition modes, and shield blocking.',
    mechanicsPt: 'Mire pontos fracos de projétil na distância crítica. Em jogos modernos, o escudo defende automaticamente quando você olha para o monstro sem atirar ou recarregar.',
    mechanicsEn: 'Target shot-weak zones at Critical Distance. Facing a monster while idle lets your shield auto-guard incoming attacks.',
    tipsPt: 'Fique atento ao tempo de recarga: nunca recarregue no meio de uma investida do monstro; espere ele terminar o ataque para recarregar em segurança.',
    tipsEn: 'Respect reload windows: wait for the monster to commit to an attack before reloading.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Modo Ignição: Wyvernheart / Wyvernpiercer',
          nameEn: 'Ignition Mode (Wyvernheart / Wyvernpiercer)',
          inputs: '○ (Ativar Ignição) → Segurar R2',
          descPt: 'A barra de Ignição recarrega com o tempo e dispara rajadas de metralhadora ou tiros perfurantes gigantes.',
          descEn: 'Regenerating Ignition Gauge unleashes sustained Wyvernheart minigun fire or massive Wyvernpiercer blasts.',
        },
        {
          namePt: 'Guarda Perfeita + Disparo Offset',
          nameEn: 'Perfect Guard & Wyverncounter Ignition',
          inputs: '△ + ○ (Guarda Manual) / Ignição: △ (Offset Counter)',
          descPt: 'Agora possui bloqueio manual ativo que pode acionar Disputa de Força (Power Clash) e contra-tiro Offset.',
          descEn: 'Features active manual Guard with Power Clashes plus an Ignition Offset Counter blast.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Tiro Agachado (Crouching Fire — Sunbreak)',
          nameEn: 'Crouching Fire Siege Mode',
          inputs: '○ (Agachar) → Segurar R2 (cadência acelera)',
          descPt: 'Retorno do modo cerco que acelera os disparos continuamente até o limite de calor.',
          descEn: 'Siege firing stance that ramps up fire rate continuously until heat cap.',
        },
        {
          namePt: 'Anel de Cenário (Setting Sun) + Perfurante',
          nameEn: 'Setting Sun Ring + Pierce 3',
          inputs: 'ZL + X (Anel) → L2 + R2 (através do anel)',
          descPt: 'Desacelera projéteis perfurantes ao atravessar o anel para multiplicar drasticamente os acertos no monstro.',
          descEn: 'Slows Pierce shots passing through the ring, multiplying ticks inside large monsters.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Escudo + Dispersão 3 / Perfurante 3',
          nameEn: 'Shield Spread 3 / Pierce 3 Tank',
          inputs: 'L2 (Mirar) + R2 (Disparar) | Soltar para Escudo Automático',
          descPt: 'Equipado com 3 Mods de Escudo + Guarda 5, combina defesa de Lança com o maior DPS do jogo.',
          descEn: 'With Shield Mods + Guard 5, pairs Lance-tier defense with top-tier Spread/Pierce DPS.',
        },
        {
          namePt: 'Wyvernheart (Metralhadora) / Wyvernsnipe',
          nameEn: 'Special Ammo: Wyvernheart / Wyvernsnipe',
          inputs: '○ (Carregar Especial) → Segurar R2',
          descPt: 'Derrete monstros caídos com rajada crescente ou perfura do focinho à cauda com explosões em cadeia.',
          descEn: 'Shreds downed targets with ramping minigun rounds or nose-to-tail explosive snipes.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Modo Cerco Acelerado (Siege)',
          nameEn: 'Valor Siege Mode Pierce 1',
          inputs: 'R + A (Entrar em Cerco) → Segurar A (velocidade extrema)',
          descPt: 'Lendário em MHGU: disparos agachados que atingem cadência absurda no Modo Valor.',
          descEn: 'Legendary MHGU powerhouse: Valor Siege fire ramps up to blisteringly fast volleys.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Fogo Agachado (Siege Mode) + Evade Extender',
          nameEn: 'Siege Mode & Evade Extender Roll',
          inputs: 'X + A (Agachar) → A → A → B (Rolar longo)',
          descPt: 'Posicione-se com rolamentos longos e descarregue pentes inteiros de Pierce/Normal em modo cerco.',
          descEn: 'Reposition with long rolls and unload full Pierce/Normal Siege volleys.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Limitador Removido (Limiter Off) + Pierce',
          nameEn: 'Limiter Removed Pierce Cannon',
          inputs: 'R (Mira) → A (Alto ataque base + Wyvern Fire)',
          descPt: 'Remover o limitador no ferreiro aumentava o poder bruto e capacidade dos pentes em MH3U.',
          descEn: 'Removing the limiter boosted raw power and magazine capacity for relentless Pierce fire.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Artilharia Pesada Clássica (Pierce / Pellet)',
          nameEn: 'Classic Heavy Pierce / Pellet',
          inputs: 'R (Mira) → ○ → × (Rolar) → △ (Recarregar)',
          descPt: 'Devastador em MHFU contra monstros gigantes como Lao-Shan Lung, Shen Gaoren e Plesioth.',
          descEn: 'Devastating in MHFU against colossal targets like Lao-Shan Lung, Shen Gaoren, and Plesioth.',
        },
      ],
    },
  },
  {
    id: 'bow',
    namePt: 'Arco',
    nameEn: 'Bow',
    damageType: 'shot',
    rolePt: 'Precisão Elemental • Dança de Esquivas & Revestimentos',
    roleEn: 'Elemental Precision • Dash Dancing & Coatings',
    difficulty: 3,
    mobility: 5,
    defense: 1,
    reach: 4,
    debut: 'Monster Hunter Freedom Unite',
    summaryPt: 'Arma de alcance médio extremamente ágil que une dano elemental altíssimo, revestimentos táticos (Poder, Curta Distância, Sono, Paralisia) e a fluidez letal da "Dança de Esquivas" (Dash Dancing).',
    summaryEn: 'Ultra-agile mid-range weapon combining top-tier elemental DPS, tactical coatings (Power, Close-Range, Sleep, Paralysis), and the fluid rhythm of Dash Dancing.',
    mechanicsPt: 'Disparos consecutivos e passos de esquiva (Charging Sidestep) sobem o nível de carga do arco sem precisar segurar o botão. Combine Tiros Rápidos (R2) com Tiros Poderosos (○) gerenciando seu vigor.',
    mechanicsEn: 'Consecutive shots and Charging Sidesteps automatically raise Bow Charge levels. Weave Rapid Shots (R2) with Power Shots (○) while managing stamina carefully.',
    tipsPt: 'Habilidades de vigor como Constituição (Constitution) e Surto de Vigor (Stamina Surge) são a chave para manter combos infinitos de Arco.',
    tipsEn: 'Constitution and Stamina Surge are essential for sustaining relentless Dash Dance combos.',
    combosByGame: {
      'Monster Hunter Wilds': [
        {
          namePt: 'Flecha Rastreadora (Tracer) + Dança de Esquiva',
          nameEn: 'Tracer Arrow + Dash Dance & Discerning Dodge',
          inputs: '△ + ○ (Tracer) → R2 → ○ → × (Esquiva Perfeita recupera vigor)',
          descPt: 'Wilds adiciona Flechas Rastreadoras teleguiadas, revestimentos infinitos por barra e Esquiva Perfeita que regenera vigor!',
          descEn: 'Wilds adds homing Tracer arrows, gauge-based infinite coatings, and Discerning Dodge that refills stamina on perfect evade.',
        },
        {
          namePt: 'Ataque de Foco: Rajada Teleguiada (Hailstorm)',
          nameEn: 'Focus Fire: Hailstorm',
          inputs: 'Segurar L2 + R1 (trava em múltiplas feridas) → Soltar',
          descPt: 'Trava mira simultânea em todas as feridas visíveis e dispara uma saraivada cinematográfica + Perfuradragão.',
          descEn: 'Locks onto multiple wounds simultaneously for a cinematic volley finishing with Dragon Piercer.',
        },
      ],
      'Monster Hunter Rise': [
        {
          namePt: 'Esquiva de Raio (Dodgebolt) → Tiro Poderoso',
          nameEn: 'Dodgebolt Counter → Power Shot → Volley',
          inputs: '× (esquiva cortante no ataque) → R2 → ○ → ○',
          descPt: 'Contra-ataque corpo-a-corpo com a flecha que sobe direto para Carga Máxima ao desviar no tempo exato.',
          descEn: 'Close-range counter-dodge that instantly jumps to Max Charge on perfect timing.',
        },
        {
          namePt: 'Arco Aéreo / Lâmina de Cabinseto',
          nameEn: 'Herculean Draw + Aerial Aim',
          inputs: 'ZL + A (Buff +10% Atk) → ZL + X (Tiro Aéreo)',
          descPt: 'Aumenta o poder das flechas e permite disparos aéreos seguros sobre ataques rasteiros.',
          descEn: 'Boosts arrow power and rains high-charge volleys safely from mid-air.',
        },
      ],
      'Monster Hunter World': [
        {
          namePt: 'Dança de Esquivas (Dash Dance)',
          nameEn: 'Classic MHW Dash Dance',
          inputs: '○ (Quick) → R2 → R2 → ○ (Power) → × (Dash) → R2 → ○',
          descPt: 'O combo definidor de MHW: mantém carga máxima continuamente enquanto desliza ao redor do monstro.',
          descEn: 'MHW’s signature high-DPS loop keeping max charge continuously via Charging Sidesteps.',
        },
        {
          namePt: 'Perfuradragão (Dragon Piercer) & Mil Dragões',
          nameEn: 'Dragon Piercer & Thousand Dragons',
          inputs: '△ + ○ (Perfuradragão) / L2 + R3 + △ + ○ (Mil Dragões)',
          descPt: 'Disparo perfurante de ponta a ponta ideal para monstros compridos caídos.',
          descEn: 'Full-body piercing shot great for long downed monsters.',
        },
      ],
      'Monster Hunter Generations Ultimate': [
        {
          namePt: 'Estilo Valor: Tiro Poderoso Duplo',
          nameEn: 'Valor Double Power Shot',
          inputs: 'Segurar R (Carga Rápida) → Soltar → A → A',
          descPt: 'No Modo Valor, o arco carrega super rápido e dispara dois Power Shots consecutivos.',
          descEn: 'Valor State grants rapid charge speed and back-to-back double Power Shots.',
        },
      ],
      'Monster Hunter 4 Ultimate': [
        {
          namePt: 'Carga Nível 3 + Power Shot',
          nameEn: 'Level 3 Charge → Power Shot',
          inputs: 'Segurar R (Nv 3) → Soltar → A (Power Shot)',
          descPt: 'O Power Shot estreado em MH4 dobra o potencial de dano em cada abertura.',
          descEn: 'Power Shot debuted in MH4, doubling burst damage on every opening.',
        },
      ],
      'Monster Hunter 3 Ultimate': [
        {
          namePt: 'Tiro Carregado + Tiro em Arco (Arc Shot)',
          nameEn: 'Charged Shot & Arc Shot Rain',
          inputs: 'Segurar R (Nv 3) → Soltar / R + A (Chuva de Flechas)',
          descPt: 'A chuva de flechas (Arc Shot) permite causar dano de exaustão e KO à distância.',
          descEn: 'Arc Shot rains pellets from above capable of applying Exhaust and KO from range.',
        },
      ],
      'Monster Hunter Freedom Unite': [
        {
          namePt: 'Sniper de Carga Nível 3 + Revestimento Poder',
          nameEn: 'Classic Level 3 Sniping',
          inputs: 'Equipar Revestimento Poder → Segurar R (Nv 3) → Soltar → ×',
          descPt: 'Combate cadenciado clássico de MHFU mantendo distância crítica com flechas Rapid, Pierce ou Scatter.',
          descEn: 'Classic MHFU hit-and-run sniping matching Rapid, Pierce, or Scatter bows to each monster.',
        },
      ],
    },
  },
];

const MHP3RD_COMBOS = {
  'great-sword': [
    {
      namePt: 'Saque Carregado + Tapa → Corte Forte Carregado',
      nameEn: 'Draw Charge → Side Slap → Strong Charge',
      inputs: 'Segurar △ → △ (Tapa) → Direcional + Segurar △',
      descPt: 'Em MHP3rd o Tapa cancela o golpe inicial diretamente no Corte Forte Carregado de altíssimo dano.',
      descEn: 'In MHP3rd, Side Slap chains your draw slash straight into the high-damage Strong Charged Slash.',
    },
  ],
  'long-sword': [
    {
      namePt: 'Combo Espiritual Completo (Aura Vermelha)',
      nameEn: 'Full Spirit Roundslash Combo',
      inputs: '△ → △ → ○ → R → R → R → R (Roundslash)',
      descPt: 'MHP3rd consagrou a Espada Longa de Yukumo com a mecânica de evoluir a Barra Espiritual até o Vermelho.',
      descEn: 'MHP3rd perfected Yukumo Long Sword combat with tiered Spirit Auras up to Red.',
    },
  ],
  'sword-and-shield': [
    {
      namePt: 'Corte Avançado + Escudo KO',
      nameEn: 'Advancing Slash & Shield Bash KO',
      inputs: '△ + ○ → △ → △ → Direcional + ○ → ○ → ×',
      descPt: 'Excelente cadência elemental com golpes de escudo para atordoar na cabeça sem perder afiação.',
      descEn: 'Relentless elemental cadence paired with KO-capable shield bashes.',
    },
  ],
  'dual-blades': [
    {
      namePt: 'Modo Demônio → Barra Arquidemônio (Estreia MHP3rd!)',
      nameEn: 'Demon Mode → Archdemon Mode (MHP3rd Debut!)',
      inputs: 'R (Demônio) → △ → △ → ○ → R (Arquidemônio) → △ + ○',
      descPt: 'MHP3rd inaugurou o Modo Arquidemônio nas Lâminas Duplas, mantendo esquivas rápidas mesmo fora do Modo Demônio!',
      descEn: 'MHP3rd debuted Archdemon Mode, preserving Demon Dashes and flurry attacks even after exiting Demon Mode.',
    },
  ],
  hammer: [
    {
      namePt: 'Gancho Nível 2 + Super Pound Nível 3',
      nameEn: 'Lv2 Uppercut & Lv3 Super Pound',
      inputs: 'R (Nv 2) para KO rápido / R parado (Nv 3) / △ → △ → △ (Golf Swing)',
      descPt: 'Um dos reis absolutos de MHP3rd para travar Zinogre, Tigrex e Nargacuga em ciclos de KO.',
      descEn: 'Dominant KO powerhouse in MHP3rd for stun-locking Zinogre, Tigrex, and Nargacuga.',
    },
  ],
  'hunting-horn': [
    {
      namePt: 'Notas em Combate + Performance + Bis (Rework MHP3rd!)',
      nameEn: 'Combat Notes + Recital + Encore (MHP3rd Rework!)',
      inputs: '△ / ○ / △ + ○ (Gerar notas) → R (Tocar) → R (Bis)',
      descPt: 'MHP3rd reformulou completamente o Berrante, permitindo gerar notas atacando normalmente e tocar o Bis com R!',
      descEn: 'MHP3rd completely reworked Hunting Horn so attacks generate notes seamlessly into Recital & Encore.',
    },
  ],
  lance: [
    {
      namePt: '3 Estocadas + Contra-Ataque (Counter Thrust)',
      nameEn: '3-Poke + Counter Thrust',
      inputs: '○ → ○ → ○ → R + ○ (Contra-estocada) → ○',
      descPt: 'Defesa sólida com contra-estocadas rápidas que mantêm pressão constante em qualquer luta terrestre.',
      descEn: 'Rock-solid guard and crisp counter-thrusts maintaining 100% offensive uptime.',
    },
  ],
  gunlance: [
    {
      namePt: 'Estocada → Slam → Descarga Total (Full Burst — Estreia MHP3rd!)',
      nameEn: 'Overhead Slam → Full Burst (MHP3rd Debut!)',
      inputs: '△ → △ → △ (Slam) → ○ (Full Burst) → R + ○ (Recarga Rápida)',
      descPt: 'MHP3rd estreou a Recarga Rápida e o Full Burst, elevando a Lançarma a um novo patamar explosivo.',
      descEn: 'MHP3rd debuted Quick Reload and Full Burst, transforming Gunlance’s explosive rhythm.',
    },
  ],
  'switch-axe': [
    {
      namePt: 'Corte Vertical Espada + Descarga Elemental',
      nameEn: 'Sword Slash Loop → Elemental Discharge',
      inputs: 'R (Espada) → △ → ○ → △ → ○ → △ + ○ (repetir △)',
      descPt: 'Brilha em MHP3rd com frascos de Poder e cortes contínuos de alto alcance sem ricochetear.',
      descEn: 'Shines in MHP3rd with Power Phials and Mind’s Eye Sword combos.',
    },
  ],
  'light-bowgun': [
    {
      namePt: 'Tiro Rápido Elemental + Passo Lateral',
      nameEn: 'Elemental Rapid Fire + Sidestep',
      inputs: 'R (Mira) → ○ (Rajada) → × (Passo lateral) → △ (Recarregar)',
      descPt: 'Alta mobilidade para derreter fraquezas elementais de Amatsu, Alatreon e Zinogre.',
      descEn: 'High mobility Rapid Fire elemental volleys ideal against Amatsu, Alatreon, and Zinogre.',
    },
  ],
  'heavy-bowgun': [
    {
      namePt: 'Tiro Agachado (Siege Mode — Estreia MHP3rd!)',
      nameEn: 'Crouching Fire / Siege Mode (MHP3rd Debut!)',
      inputs: '△ + ○ (Agachar) → Segurar ○ (rajada contínua) → × (Rolar)',
      descPt: 'MHP3rd estreou o Modo Cerco (Crouching Fire), permitindo descarregar pentes massivos de Pierce/Normal!',
      descEn: 'MHP3rd debuted Crouching Fire (Siege Mode) for massive Pierce and Normal volleys.',
    },
  ],
  bow: [
    {
      namePt: 'Tiro Carregado + Tiro em Arco (Arc Shot — Estreia MHP3rd!)',
      nameEn: 'Level 3 Charge & Arc Shot (MHP3rd Debut!)',
      inputs: 'Segurar R (Nv 3) → Soltar | R + ○ (Chuva de Flechas KO)',
      descPt: 'MHP3rd introduziu o Tiro em Arco (Arc Shot), permitindo causar exaustão e atordoamento à distância.',
      descEn: 'MHP3rd introduced Arc Shot, raining pellets from above for ranged Exhaust and KO.',
    },
  ],
};

const finalWeapons = WEAPONS.map((w) => {
  const combos = { ...(w.combosByGame || {}) };
  if (MHP3RD_COMBOS[w.id]) {
    combos['Monster Hunter Portable 3rd'] = MHP3RD_COMBOS[w.id];
  }
  return {
    ...w,
    combosByGame: combos,
    ...getUrls(w.nameEn),
  };
});

const missingR = finalWeapons.filter((w) => !w.renderUrl).length;
const missingI = finalWeapons.filter((w) => !w.iconUrl).length;
console.log(
  `Built ${finalWeapons.length} weapons | Missing renders: ${missingR} | Missing icons: ${missingI}`
);

await fs.writeFile(
  path.resolve('src/data/weapons.json'),
  JSON.stringify(finalWeapons, null, 2),
  'utf8'
);
console.log('Saved src/data/weapons.json');
