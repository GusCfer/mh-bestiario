import { Cloud, CloudOff, LogIn, LogOut, RefreshCw, X, CheckCircle2 } from 'lucide-react';
import { isFirebaseConfigured } from '../firebase/config';

export default function CloudSyncModal({
  isOpen,
  onClose,
  user,
  syncStatus,
  authError,
  onLogin,
  onLogout,
  onManualSync,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sincronização na Nuvem com Firebase"
    >
      <div
        className="lightbox-card install-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Fechar janela de sincronização"
        >
          <X size={18} />
        </button>

        <div className="cloud-icon-circle" aria-hidden="true">
          {user ? <Cloud size={30} color="#2b5e4a" /> : <CloudOff size={30} color="#7f1d1d" />}
        </div>

        <h2 className="install-modal-title">Sincronização da Guilda</h2>

        {!isFirebaseConfigured ? (
          <>
            <p className="install-modal-desc">
              Você está no <strong>Modo Local</strong>. Seus Favoritos, Monstros
              Caçados, Coroas e Anotações Pessoais já estão sendo salvos neste
              dispositivo.
            </p>
            <ol className="install-steps-list">
              <li>
                <Cloud size={16} />
                <span>
                  Crie seu projeto no <strong>Firebase Console</strong> e preencha o{' '}
                  <code>.env.local</code>.
                </span>
              </li>
              <li>
                <CheckCircle2 size={16} />
                <span>
                  Ative <strong>Authentication → Google</strong> e publique o{' '}
                  <code>firestore.rules</code> para sincronizar PC e celular
                  automaticamente.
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
                  alt={user.displayName || 'Caçador'}
                  className="cloud-user-avatar"
                  referrerPolicy="no-referrer"
                />
              )}
              <div style={{ textAlign: 'left', minWidth: 0 }}>
                <strong style={{ display: 'block', color: '#24140a' }}>
                  {user.displayName || 'Caçador da Guilda'}
                </strong>
                <small style={{ color: '#6e553b' }}>{user.email}</small>
              </div>
            </div>

            <p className="install-modal-desc">
              Status:{' '}
              <strong>
                {syncStatus === 'syncing'
                  ? 'Sincronizando com o Firestore...'
                  : syncStatus === 'error'
                    ? 'Erro ao sincronizar (salvo localmente)'
                    : 'Sincronizado na nuvem ✓'}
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
                Sincronizar
              </button>
              <button
                type="button"
                className="wax-btn"
                style={{ padding: '10px 14px' }}
                onClick={onLogout}
              >
                <LogOut size={15} />
                Sair
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="install-modal-desc">
              Entre com sua conta <strong>Google</strong> para sincronizar seus{' '}
              <strong>Favoritos</strong>, <strong>Caçados</strong>,{' '}
              <strong>Coroas</strong> e <strong>Anotações Pessoais</strong> entre o
              computador e o app no celular.
            </p>
            {authError && (
              <p style={{ margin: '4px 0', color: '#7f1d1d', fontSize: '0.88rem' }}>
                {authError}
              </p>
            )}
            <button
              type="button"
              className="install-primary-btn"
              onClick={onLogin}
            >
              <LogIn size={16} />
              Entrar com Google
            </button>
          </>
        )}
      </div>
    </div>
  );
}
