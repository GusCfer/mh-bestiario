import { Download, Share, PlusSquare, MoreVertical, Smartphone, X } from 'lucide-react';

export default function InstallAppModal({
  isOpen,
  onClose,
  canNativeInstall,
  isIos,
  onTriggerNativeInstall,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="lightbox-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Baixar Bestiário como Aplicativo"
    >
      <div
        className="lightbox-card install-modal-card"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lightbox-close"
          onClick={onClose}
          aria-label="Fechar janela de instalação"
        >
          <X size={18} />
        </button>

        <div className="install-modal-badge" aria-hidden="true">
          <img
            src="/icons/icon-192.png"
            alt="Ícone Anotações do Caçador"
            width={64}
            height={64}
            style={{ borderRadius: 14, border: '2px solid #c99d49' }}
          />
        </div>

        <h2 className="install-modal-title">Instalar Bestiário como App</h2>
        <p className="install-modal-desc">
          Adicione as <strong>Anotações do Caçador</strong> à tela inicial do seu
          celular para abrir em tela cheia, com carregamento rápido e acesso offline.
        </p>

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
            Instalar Aplicativo Agora
          </button>
        ) : isIos ? (
          <ol className="install-steps-list">
            <li>
              <Share size={16} />
              <span>
                Toque no botão <strong>Compartilhar</strong> na barra inferior do
                Safari.
              </span>
            </li>
            <li>
              <PlusSquare size={16} />
              <span>
                Role e toque em <strong>“Adicionar à Tela de Início”</strong>.
              </span>
            </li>
            <li>
              <Smartphone size={16} />
              <span>
                Confirme em <strong>Adicionar</strong> para abrir como aplicativo.
              </span>
            </li>
          </ol>
        ) : (
          <ol className="install-steps-list">
            <li>
              <MoreVertical size={16} />
              <span>
                Toque no menu do navegador (<strong>⋮</strong> no canto superior
                direito).
              </span>
            </li>
            <li>
              <Download size={16} />
              <span>
                Selecione <strong>“Instalar aplicativo”</strong> ou{' '}
                <strong>“Adicionar à tela inicial”</strong>.
              </span>
            </li>
            <li>
              <Smartphone size={16} />
              <span>
                Após hospedar no Firebase (HTTPS), o botão acima instalará com 1
                toque automaticamente.
              </span>
            </li>
          </ol>
        )}
      </div>
    </div>
  );
}
