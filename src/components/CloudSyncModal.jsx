import {
  Cloud,
  CloudOff,
  LogIn,
  LogOut,
  RefreshCw,
  X,
  CheckCircle2,
} from 'lucide-react';
import { isFirebaseConfigured } from '../firebase/config';
import { UI } from '../utils/i18n';

export default function CloudSyncModal({
  isOpen,
  onClose,
  user,
  syncStatus,
  authError,
  onLogin,
  onLogout,
  onManualSync,
  lang = 'pt',
}) {
  if (!isOpen) return null;
  const t = UI[lang] || UI.pt;

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.cloudTitle}
    >
      <div
        className="lightbox-card install-modal-card"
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

        <div className="cloud-icon-circle" aria-hidden="true">
          {user ? (
            <Cloud size={30} color="#2b5e4a" />
          ) : (
            <CloudOff size={30} color="#7f1d1d" />
          )}
        </div>

        <h2 className="install-modal-title">{t.cloudTitle}</h2>

        {!isFirebaseConfigured ? (
          <>
            <p className="install-modal-desc">{t.cloudLocalDesc}</p>
            <ol className="install-steps-list">
              <li>
                <Cloud size={16} />
                <span>
                  {lang === 'en'
                    ? 'Create your Firebase project and fill in .env.local.'
                    : 'Crie seu projeto no Firebase Console e preencha o .env.local.'}
                </span>
              </li>
              <li>
                <CheckCircle2 size={16} />
                <span>
                  {lang === 'en'
                    ? 'Enable Authentication → Google and deploy firestore.rules to sync PC & mobile.'
                    : 'Ative Authentication → Google e publique o firestore.rules para sincronizar PC e celular.'}
                </span>
              </li>
            </ol>
          </>
        ) : user ? (
          <>
            <div className="cloud-user-card">
              {user.photoURL && (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Hunter'}
                  className="cloud-user-avatar"
                  referrerPolicy="no-referrer"
                />
              )}
              <div style={{ textAlign: 'left', minWidth: 0 }}>
                <strong style={{ display: 'block', color: '#24140a' }}>
                  {user.displayName || t.huntersGuild}
                </strong>
                <small style={{ color: '#6e553b' }}>{user.email}</small>
              </div>
            </div>

            <p className="install-modal-desc">
              Status:{' '}
              <strong>
                {syncStatus === 'syncing'
                  ? t.statusSyncing
                  : syncStatus === 'error'
                    ? t.statusError
                    : t.statusSynced}
              </strong>
            </p>

            <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 6 }}>
              <button
                type="button"
                className="install-primary-btn"
                style={{ marginTop: 0, flex: 1 }}
                onClick={onManualSync}
                disabled={syncStatus === 'syncing'}
              >
                <RefreshCw size={15} />
                {t.syncNow}
              </button>
              <button
                type="button"
                className="wax-btn"
                style={{ padding: '10px 14px' }}
                onClick={onLogout}
              >
                <LogOut size={15} />
                {t.signOut}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="install-modal-desc">{t.cloudLoginDesc}</p>
            {authError && (
              <p
                style={{
                  margin: '4px 0',
                  color: '#7f1d1d',
                  fontSize: '0.88rem',
                }}
              >
                {authError}
              </p>
            )}
            <button
              type="button"
              className="install-primary-btn"
              onClick={onLogin}
            >
              <LogIn size={16} />
              {t.signInGoogle}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
