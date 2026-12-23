import { useMemo } from 'react';
import { Trophy, X, Award, Crown, Star, CheckCircle2, Feather } from 'lucide-react';
import { computeGuildProgress } from '../utils/hunterPrep';

export default function GuildProgressModal({
  isOpen,
  onClose,
  monsters,
  hunterLog,
  onFilterByGame,
}) {
  const stats = useMemo(
    () => computeGuildProgress(monsters, hunterLog),
    [monsters, hunterLog]
  );

  if (!isOpen) return null;

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Caderno de Progresso e Coroas da Guilda"
    >
      <div
        className="lightbox-card progress-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Fechar painel de progresso"
        >
          <X size={18} />
        </button>

        <div className="progress-modal-header">
          <span className="progress-rank-emblem" aria-hidden="true">
            {stats.rankEmblem}
          </span>
          <div>
            <p className="progress-kicker">Cartão da Guilda dos Caçadores</p>
            <h2 className="progress-rank-title">{stats.rankTitle}</h2>
          </div>
        </div>

        <div className="progress-summary-grid">
          <div className="progress-stat-box">
            <CheckCircle2 size={16} color="#7f1d1d" />
            <strong>
              {stats.huntedCount} / {stats.total}
            </strong>
            <span>Caçados ({stats.percent}%)</span>
          </div>
          <div className="progress-stat-box">
            <Crown size={16} color="#9e6d14" />
            <strong>
              {stats.miniCrownsCount} / {stats.goldCrownsCount}
            </strong>
            <span>Coroas Mini / Ouro</span>
          </div>
          <div className="progress-stat-box">
            <Star size={16} color="#b07d12" />
            <strong>{stats.favoritesCount}</strong>
            <span>Favoritos</span>
          </div>
          <div className="progress-stat-box">
            <Feather size={16} color="#5b2710" />
            <strong>{stats.notesCount}</strong>
            <span>Notas à Tinta</span>
          </div>
        </div>

        <div className="progress-scroll-body">
          <div className="journal-section">
            <h3 className="journal-section-title">
              <Trophy size={14} />
              Progresso por Título (clique para filtrar o índice)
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
              Selos de Conquista da Guilda (
              {stats.seals.filter((s) => s.unlocked).length}/{stats.seals.length})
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
