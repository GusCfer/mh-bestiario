const FALLBACK_ICON = '/icons/items/QuestionMark-White.png';

function resolveIconSrc(icon) {
  if (!icon) return FALLBACK_ICON;
  if (typeof icon === 'string') {
    if (icon.startsWith('/') || icon.startsWith('http')) return icon;
    return `/icons/items/${icon}`;
  }
  if (typeof icon === 'object' && icon.file) {
    return `/icons/items/${icon.file}`;
  }
  return FALLBACK_ICON;
}

export default function ItemIcon({ icon, size = 26, className = '' }) {
  const src = resolveIconSrc(icon);

  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      style={{ width: size, height: size, minWidth: size, minHeight: size }}
      className={`mh-item-official-icon ${className}`}
      onError={(e) => {
        if (!e.currentTarget.src.endsWith(FALLBACK_ICON)) {
          e.currentTarget.src = FALLBACK_ICON;
        }
      }}
    />
  );
}
