import {
  Download,
  Share,
  PlusSquare,
  MoreVertical,
  Smartphone,
  X,
} from 'lucide-react';
import { UI } from '../utils/i18n';

export default function InstallAppModal({
  isOpen,
  onClose,
  canNativeInstall,
  isIos,
  onTriggerNativeInstall,
  lang = 'pt',
}) {
  if (!isOpen) return null;
  const t = UI[lang] || UI.pt;
  const isEn = lang === 'en';

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.installTitle}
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

        <div className="install-modal-badge" aria-hidden="true">
          <img
            src="/icons/icon-192.png"
            alt={t.brandTitle}
            width={64}
            height={64}
            style={{ borderRadius: 14, border: '2px solid #c99d49' }}
          />
        </div>

        <h2 className="install-modal-title">{t.installTitle}</h2>
        <p className="install-modal-desc">{t.installDesc}</p>

        {canNativeInstall ? (
          <button
            type="button"
            className="install-primary-btn"
            onClick={async () => {
              const res = await onTriggerNativeInstall();
              if (res?.outcome === 'accepted') onClose();
            }}
          >
            <Download size={17} />
            {t.installNow}
          </button>
        ) : isIos ? (
          <ol className="install-steps-list">
            <li>
              <Share size={16} />
              <span>
                {isEn
                  ? 'Tap the Share button on Safari’s bottom bar.'
                  : 'Toque no botão Compartilhar na barra inferior do Safari.'}
              </span>
            </li>
            <li>
              <PlusSquare size={16} />
              <span>
                {isEn
                  ? 'Scroll and tap “Add to Home Screen”.'
                  : 'Role e toque em “Adicionar à Tela de Início”.'}
              </span>
            </li>
            <li>
              <Smartphone size={16} />
              <span>
                {isEn
                  ? 'Confirm Add to launch it like a native app.'
                  : 'Confirme em Adicionar para abrir como aplicativo.'}
              </span>
            </li>
          </ol>
        ) : (
          <ol className="install-steps-list">
            <li>
              <MoreVertical size={16} />
              <span>
                {isEn
                  ? 'Tap the browser menu (⋮ in the top-right corner).'
                  : 'Toque no menu do navegador (⋮ no canto superior direito).'}
              </span>
            </li>
            <li>
              <Download size={16} />
              <span>
                {isEn
                  ? 'Select “Install app” or “Add to Home screen”.'
                  : 'Selecione “Instalar aplicativo” ou “Adicionar à tela inicial”.'}
              </span>
            </li>
            <li>
              <Smartphone size={16} />
              <span>
                {isEn
                  ? 'Open anytime directly from your home screen.'
                  : 'Abra direto da sua tela inicial em tela cheia.'}
              </span>
            </li>
          </ol>
        )}
      </div>
    </div>
  );
}
