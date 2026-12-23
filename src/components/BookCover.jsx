import { BookOpen } from 'lucide-react';
import { UI } from '../utils/i18n';

export default function BookCover({ totalMonsters, onOpen, lang = 'pt' }) {
  const t = UI[lang] || UI.pt;

  return (
    <div className="book-cover-stage">
      <div
        className="book-cover"
        onClick={onOpen}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onOpen();
        }}
        aria-label={t.openGrimoire}
      >
        <div className="cover-frame">
          <div>
            <p className="cover-subtitle">{t.coverKicker}</p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            <div className="cover-emblem" aria-hidden="true">
              <svg width="86" height="86" viewBox="0 0 100 100" fill="none">
                <circle
                  cx="50"
                  cy="50"
                  r="44"
                  stroke="#e4bf6b"
                  strokeWidth="2.5"
                  strokeDasharray="6 4"
                />
                <path
                  d="M50 12 L60 36 L86 38 L66 55 L73 82 L50 67 L27 82 L34 55 L14 38 L40 36 Z"
                  stroke="#e4bf6b"
                  strokeWidth="2.4"
                  fill="rgba(228,191,107,0.16)"
                />
                <circle cx="50" cy="50" r="10" fill="#e4bf6b" />
              </svg>
            </div>

            <h1 className="cover-title">{t.brandTitle}</h1>
            <p className="cover-subtitle" style={{ marginTop: 6 }}>
              {t.coverSub}
            </p>
          </div>

          <div>
            <p
              style={{
                fontFamily: 'var(--font-journal)',
                fontSize: '1.1rem',
                fontStyle: 'italic',
                color: '#d9c298',
                margin: '0 0 12px',
              }}
            >
              {t.coverCount(totalMonsters)}
            </p>
            <div className="cover-cta">
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <BookOpen size={17} />
                {t.openGrimoire}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
