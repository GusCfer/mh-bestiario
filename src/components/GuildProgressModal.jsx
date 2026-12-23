import { useMemo, useState } from 'react';
import {
  Trophy,
  X,
  Award,
  Crown,
  Star,
  CheckCircle2,
  Feather,
  Download,
} from 'lucide-react';
import { computeGuildProgress } from '../utils/hunterPrep';
import { exportGuildCardPng } from '../utils/guildCardExport';
import { UI } from '../utils/i18n';

const HUNTER_NAME_KEY = 'mh_bestiario_hunter_name_v1';

export default function GuildProgressModal({
  isOpen,
  onClose,
  monsters,
  hunterLog,
  user,
  onFilterByGame,
  lang = 'pt',
}) {
  const t = UI[lang] || UI.pt;
  const [customName, setCustomName] = useState(() => {
    try {
      return localStorage.getItem(HUNTER_NAME_KEY) || '';
    } catch {
      return '';
    }
  });
  const [exporting, setExporting] = useState(false);

  const stats = useMemo(
    () => computeGuildProgress(monsters, hunterLog, lang),
    [monsters, hunterLog, lang]
  );

  const featuredMonster = useMemo(() => {
    const firstFav = (hunterLog.favorites || [])[0];
    if (firstFav) {
      const found = monsters.find((m) => m.id === firstFav);
      if (found) return found;
    }
    const firstHunted = (hunterLog.hunted || [])[0];
    if (firstHunted) {
      const found = monsters.find((m) => m.id === firstHunted);
      if (found) return found;
    }
    return monsters.find((m) => m.id === 'rathalos') || monsters[0] || null;
  }, [monsters, hunterLog.favorites, hunterLog.hunted]);

  if (!isOpen) return null;

  const displayName =
    customName.trim() ||
    user?.displayName ||
    (lang === 'en' ? 'Guild Hunter' : 'Caçador da Guilda');

  const handleNameChange = (val) => {
    setCustomName(val);
    try {
      localStorage.setItem(HUNTER_NAME_KEY, val);
    } catch {
      // ignore storage errors
    }
  };

  const handleExportCard = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      await exportGuildCardPng({
        hunterName: displayName,
        stats,
        favoriteMonster: featuredMonster,
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.guildCardKicker}
    >
      <div
        className="lightbox-card progress-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label={t.exit}
        >
          <X size={18} />
        </button>

        <div className="progress-modal-header">
          <span className="progress-rank-emblem" aria-hidden="true">
            {stats.rankEmblem}
          </span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p className="progress-kicker">{t.guildCardKicker}</p>
            <h2 className="progress-rank-title">{stats.rankTitle}</h2>
          </div>
        </div>

        <div className="export-guild-card-bar">
          <input
            type="text"
            className="parchment-input export-name-input"
            placeholder={user?.displayName || t.hunterNamePlaceholder}
            value={customName}
            onChange={(e) => handleNameChange(e.target.value)}
            maxLength={26}
            aria-label={t.hunterNamePlaceholder}
          />
          <button
            type="button"
            className="export-card-btn"
            onClick={handleExportCard}
            disabled={exporting}
          >
            <Download size={14} />
            {exporting ? t.generating : t.downloadCard}
          </button>
        </div>

        <div className="progress-summary-grid">
          <div className="progress-stat-box">
            <CheckCircle2 size={15} color="#7f1d1d" />
            <strong>
              {stats.huntedCount} / {stats.total}
            </strong>
            <span>
              {t.hunted} ({stats.percent}%)
            </span>
          </div>
          <div className="progress-stat-box">
            <Crown size={15} color="#9e6d14" />
            <strong>
              {stats.miniCrownsCount} / {stats.goldCrownsCount}
            </strong>
            <span>{t.crownsLabel}</span>
          </div>
          <div className="progress-stat-box">
            <Star size={15} color="#b07d12" />
            <strong>{stats.favoritesCount}</strong>
            <span>{t.favorites}</span>
          </div>
          <div className="progress-stat-box">
            <Feather size={15} color="#5b2710" />
            <strong>{stats.notesCount}</strong>
            <span>{t.notesLabel}</span>
          </div>
        </div>

        <div className="progress-scroll-body">
          <div className="journal-section">
            <h3 className="journal-section-title">
              <Trophy size={14} />
              {t.progressByTitle}
            </h3>
            <div className="progress-games-list">
              {stats.byGame.map((g) => (
                <button
                  key={g.game}
                  type="button"
                  className="progress-game-row"
                  onClick={() => {
                    onFilterByGame(g.game);
                    onClose();
                  }}
                >
                  <div className="progress-game-top">
                    <span className="progress-game-name">
                      {g.short} <small>({g.year})</small>
                    </span>
                    <span className="progress-game-count">
                      {g.hunted}/{g.total} ({g.percent}%)
                    </span>
                  </div>
                  <div className="progress-bar-track">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${g.percent}%`,
                        backgroundColor: g.color,
                      }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="journal-section" style={{ marginBottom: 0 }}>
            <h3 className="journal-section-title">
              <Award size={14} />
              {t.sealsHeading(
                stats.seals.filter((s) => s.unlocked).length,
                stats.seals.length
              )}
            </h3>
            <div className="seals-grid">
              {stats.seals.map((seal) => (
                <div
                  key={seal.id}
                  className={`guild-seal-card ${
                    seal.unlocked ? 'unlocked' : 'locked'
                  }`}
                >
                  <span className="guild-seal-icon">{seal.icon}</span>
                  <div>
                    <div className="guild-seal-title">{seal.title}</div>
                    <div className="guild-seal-desc">{seal.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
