import { useState } from 'react';
import { Shield } from 'lucide-react';

export default function MonsterImage({
  src,
  fallbackSrc,
  alt,
  className = '',
  loading = 'lazy',
}) {
  const primary = src || fallbackSrc || '';
  const [failedSrcs, setFailedSrcs] = useState(() => new Set());

  let activeSrc = '';
  if (primary && !failedSrcs.has(primary)) {
    activeSrc = primary;
  } else if (fallbackSrc && !failedSrcs.has(fallbackSrc)) {
    activeSrc = fallbackSrc;
  }

  const handleError = () => {
    if (!activeSrc) return;
    setFailedSrcs((prev) => {
      const next = new Set(prev);
      next.add(activeSrc);
      return next;
    });
  };

  if (!activeSrc) {
    return (
      <div
        className={`monster-img-fallback ${className}`}
        style={{
          display: 'grid',
          placeItems: 'center',
          color: '#7a5832',
          opacity: 0.7,
          minHeight: '42px',
        }}
        aria-label={alt}
      >
        <Shield size={28} />
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      className={className}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={handleError}
    />
  );
}
