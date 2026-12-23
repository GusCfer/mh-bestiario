function loadCorsImage(url) {
  return new Promise((resolve) => {
    if (!url) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 4500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = url;
  });
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * Generates an antique Monster Hunter Guild Card PNG (1200x675) and downloads or shares it.
 */
export async function exportGuildCardPng({
  hunterName = 'Caçador da Guilda',
  stats,
  favoriteMonster,
}) {
  const W = 1200;
  const H = 675;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1) Antique leather outer border
  const leatherGrad = ctx.createLinearGradient(0, 0, W, H);
  leatherGrad.addColorStop(0, '#3e2112');
  leatherGrad.addColorStop(0.5, '#261209');
  leatherGrad.addColorStop(1, '#180b05');
  ctx.fillStyle = leatherGrad;
  ctx.fillRect(0, 0, W, H);

  // Outer gold filigree border
  ctx.strokeStyle = '#c99d49';
  ctx.lineWidth = 4;
  drawRoundedRect(ctx, 18, 18, W - 36, H - 36, 16);
  ctx.stroke();

  // 2) Inner aged parchment body
  const parchGrad = ctx.createRadialGradient(W * 0.45, H * 0.35, 80, W * 0.5, H * 0.5, 760);
  parchGrad.addColorStop(0, '#f8eed6');
  parchGrad.addColorStop(0.65, '#ebd7b0');
  parchGrad.addColorStop(1, '#d3b682');
  ctx.fillStyle = parchGrad;
  drawRoundedRect(ctx, 32, 32, W - 64, H - 64, 10);
  ctx.fill();

  // Inner ornamental hairline border
  ctx.strokeStyle = 'rgba(110, 74, 38, 0.45)';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, 44, 44, W - 88, H - 88, 6);
  ctx.stroke();

  // Brass corner dots
  const corners = [
    [56, 56],
    [W - 56, 56],
    [56, H - 56],
    [W - 56, H - 56],
  ];
  ctx.fillStyle = '#9e6d14';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3) Header strip
  ctx.fillStyle = '#6b1515';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('COMISSÃO DE PESQUISA • CARTÃO DA GUILDA DOS CAÇADORES', 74, 92);

  // Double divider line
  ctx.strokeStyle = 'rgba(107, 21, 21, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(74, 106);
  ctx.lineTo(W - 74, 106);
  ctx.stroke();

  // 4) Hunter Name & Rank Title
  ctx.fillStyle = '#24140a';
  ctx.font = 'bold 44px Georgia, serif';
  const cleanName = (hunterName || 'Caçador da Guilda').slice(0, 26);
  ctx.fillText(cleanName, 74, 166);

  ctx.fillStyle = '#7c4714';
  ctx.font = 'italic bold 26px Georgia, serif';
  ctx.fillText(`${stats.rankEmblem}  ${stats.rankTitle}`, 74, 206);

  // 5) 4 Summary Stat Plaques (Left column)
  const plaques = [
    { label: 'CAÇADOS', value: `${stats.huntedCount} / ${stats.total}`, sub: `${stats.percent}% do bestiário` },
    { label: 'COROAS', value: `${stats.miniCrownsCount} / ${stats.goldCrownsCount}`, sub: 'Miniatura / Ouro' },
    { label: 'FAVORITOS', value: String(stats.favoritesCount), sub: 'Monstros marcados' },
    {
      label: 'SELOS',
      value: `${stats.seals.filter((s) => s.unlocked).length} / ${stats.seals.length}`,
      sub: 'Conquistas da Guilda',
    },
  ];

  const cardW = 168;
  const cardH = 104;
  plaques.forEach((p, idx) => {
    const x = 74 + idx * (cardW + 14);
    const y = 236;
    ctx.fillStyle = 'rgba(255, 250, 238, 0.78)';
    ctx.strokeStyle = 'rgba(110, 74, 38, 0.45)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, x, y, cardW, cardH, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6e553b';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(p.label, x + 14, y + 26);

    ctx.fillStyle = '#24140a';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText(p.value, x + 14, y + 64);

    ctx.fillStyle = '#7c4714';
    ctx.font = '13px Georgia, serif';
    ctx.fillText(p.sub, x + 14, y + 88);
  });

  // 6) Per-game progress bars (Bottom Left)
  ctx.fillStyle = '#5b2710';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('PROGRESSO POR TÍTULO DA FRANQUIA', 74, 382);

  const topGames = stats.byGame.slice(0, 6);
  topGames.forEach((g, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 74 + col * 365;
    const y = 404 + row * 64;
    const barW = 340;

    ctx.fillStyle = '#24140a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(g.short, x, y + 14);

    ctx.fillStyle = '#5b3a1c';
    ctx.font = 'bold 14px Georgia, serif';
    const countTxt = `${g.hunted}/${g.total} (${g.percent}%)`;
    const m = ctx.measureText(countTxt);
    ctx.fillText(countTxt, x + barW - m.width, y + 14);

    // Track
    ctx.fillStyle = 'rgba(110, 74, 38, 0.22)';
    drawRoundedRect(ctx, x, y + 24, barW, 12, 6);
    ctx.fill();

    // Fill
    const fillW = Math.max(g.percent > 0 ? 12 : 0, (barW * g.percent) / 100);
    if (fillW > 0) {
      ctx.fillStyle = g.color || '#7f1d1d';
      drawRoundedRect(ctx, x, y + 24, fillW, 12, 6);
      ctx.fill();
    }
  });

  // 7) Right Column: Featured Favorite Monster Seal Frame
  const panelX = 830;
  const panelY = 136;
  const panelW = 296;
  const panelH = 446;

  ctx.fillStyle = 'rgba(255, 250, 236, 0.72)';
  ctx.strokeStyle = '#9e6d14';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6b1515';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MONSTRO EM DESTAQUE', panelX + panelW / 2, panelY + 32);

  // Try loading official CORS-friendly icon from GitHub raw
  const iconImg = favoriteMonster?.iconUrl
    ? await loadCorsImage(favoriteMonster.iconUrl)
    : null;

  const badgeCx = panelX + panelW / 2;
  const badgeCy = panelY + 178;

  // Medallion circle behind monster icon
  const medGrad = ctx.createRadialGradient(badgeCx, badgeCy, 15, badgeCx, badgeCy, 112);
  medGrad.addColorStop(0, 'rgba(255, 252, 240, 0.95)');
  medGrad.addColorStop(1, 'rgba(196, 157, 94, 0.45)');
  ctx.fillStyle = medGrad;
  ctx.beginPath();
  ctx.arc(badgeCx, badgeCy, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(143, 98, 31, 0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (iconImg) {
    const imgSize = 158;
    ctx.drawImage(iconImg, badgeCx - imgSize / 2, badgeCy - imgSize / 2, imgSize, imgSize);
  } else {
    ctx.fillStyle = '#8f621f';
    ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText('🐉', badgeCx, badgeCy + 24);
  }

  ctx.fillStyle = '#24140a';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.fillText(favoriteMonster?.name || 'Rathalos', badgeCx, panelY + 336);

  if (favoriteMonster?.titlePt) {
    ctx.fillStyle = '#6b3d18';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.fillText(`“${favoriteMonster.titlePt}”`, badgeCx, panelY + 368);
  }

  if (favoriteMonster?.speciesPt) {
    ctx.fillStyle = '#7f1d1d';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.fillText(favoriteMonster.speciesPt.toUpperCase(), badgeCx, panelY + 404);
  }

  // Footer
  ctx.textAlign = 'left';
  ctx.fillStyle = '#6e553b';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText('Anotações do Caçador — Bestiário Completo de Monster Hunter', 74, H - 56);

  ctx.textAlign = 'right';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('mh-bestiario.web.app', W - 74, H - 56);

  // Convert to PNG blob and share or download
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return;

  const file = new File([blob], 'cartao-da-guilda-mh.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: 'Meu Cartão da Guilda — Bestiário MH',
        text: `${cleanName} • ${stats.rankTitle} (${stats.huntedCount}/${stats.total} monstros caçados)`,
        files: [file],
      });
      return;
    } catch {
      // Fall through to direct download if user dismisses share sheet
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'cartao-da-guilda-mh.png';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
