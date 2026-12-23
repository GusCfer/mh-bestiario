const COLOR_PALETTE = {
  green: { fill: '#4fa856', stroke: '#1f5425' },
  red: { fill: '#d6453a', stroke: '#6e1912' },
  blue: { fill: '#3c84c7', stroke: '#17406b' },
  cyan: { fill: '#4cb8c4', stroke: '#195a63' },
  yellow: { fill: '#e0b336', stroke: '#7a590b' },
  orange: { fill: '#e07a32', stroke: '#78380b' },
  purple: { fill: '#9452bd', stroke: '#481c66' },
  pink: { fill: '#d96c9a', stroke: '#6e2343' },
  white: { fill: '#ebe5d8', stroke: '#5e5343' },
  gray: { fill: '#8c8a85', stroke: '#3b3935' },
  brown: { fill: '#b3804e', stroke: '#54361a' },
};

function renderIconPath(type, fill, stroke) {
  switch (type) {
    case 'potion':
      return (
        <>
          <rect x="9.5" y="3" width="5" height="3" rx="1" fill="#c99d49" stroke={stroke} strokeWidth="1.3" />
          <path d="M10 6h4l1 3.5c2.4 1.2 4 3.5 4 6.2A5.3 5.3 0 0 1 13.7 21h-3.4A5.3 5.3 0 0 1 5 15.7c0-2.7 1.6-5 4-6.2L10 6z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M8.5 14.5c1 1.2 4.5 1.2 7 0" stroke="#fff8e8" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
        </>
      );
    case 'herb':
      return (
        <>
          <path d="M5 19C6 11 11 5 19 4c-.5 8-5 14-14 15z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M5 19L16 8" stroke={stroke} strokeWidth="1.4" strokeLinecap="round" />
        </>
      );
    case 'mushroom':
      return (
        <>
          <path d="M4 13c0-5 3.6-8.5 8-8.5s8 3.5 8 8.5H4z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="9.5" y="13" width="5" height="7" rx="1.8" fill="#efe3c8" stroke={stroke} strokeWidth="1.4" />
          <circle cx="9.5" cy="9.5" r="1.2" fill="#fff6df" />
          <circle cx="14.5" cy="8.5" r="1.1" fill="#fff6df" />
        </>
      );
    case 'berry':
      return (
        <>
          <path d="M12 4c2 0 3.5 1.2 3.5 2.5-1.5.5-3 0-3.5-1.2" fill="#4fa856" stroke="#1f5425" strokeWidth="1.2" />
          <circle cx="9.5" cy="13.5" r="4.8" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="15" cy="14" r="4.5" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <circle cx="12.2" cy="10.2" r="3.8" fill={fill} stroke={stroke} strokeWidth="1.4" />
        </>
      );
    case 'ore':
      return (
        <>
          <polygon points="12,3 19,8 17,19 7,19 5,8" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <polyline points="12,3 11,11 17,19" fill="none" stroke="#fff8e8" strokeWidth="1.2" opacity="0.6" />
        </>
      );
    case 'gem':
      return (
        <>
          <polygon points="12,2.5 20,9 12,21.5 4,9" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <polyline points="4,9 12,11.5 20,9" fill="none" stroke="#fff8e8" strokeWidth="1.2" opacity="0.7" />
          <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="#fff8e8" strokeWidth="1" opacity="0.55" />
        </>
      );
    case 'bone':
      return (
        <path
          d="M7.5 4.5a2.3 2.3 0 0 1 3.7 1.8l4.5 4.5a2.3 2.3 0 1 1 2.2 3.8 2.3 2.3 0 0 1-3.8 2.2l-4.5-4.5a2.3 2.3 0 1 1-2.2-3.8 2.3 2.3 0 0 1 .1-4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      );
    case 'scale':
      return (
        <>
          <path d="M12 3.5c4.8 2 7.5 6.2 7.5 10.5 0 3.6-3.2 6.5-7.5 6.5S4.5 17.6 4.5 14c0-4.3 2.7-8.5 7.5-10.5z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M7.5 12c2.5 1.8 6.5 1.8 9 0M8.5 16c2 1.4 5 1.4 7 0" fill="none" stroke={stroke} strokeWidth="1.2" opacity="0.7" />
        </>
      );
    case 'claw':
      return (
        <path
          d="M6 19.5C5.5 11.5 10 5.5 18.5 4c-2.5 4-2.8 8.5 0 13.5-4.5 0-8.5 1.2-12.5 2z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 'hide':
      return (
        <path
          d="M7 4l5 2 5-2 2.5 4-2 4 2 4.5L15 20l-3-2-3 2-4.5-3.5 2-4.5-2-4L7 4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      );
    case 'tail':
      return (
        <path
          d="M5 18c4-1 8-4.5 10.5-11.5l3.5 2C16.5 16 12 20 5 20.5V18z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      );
    case 'sac':
      return (
        <>
          <path d="M9 5h6l-1 3c3.5 1.5 5 4.2 5 7.2A5.8 5.8 0 0 1 13.2 21h-2.4A5.8 5.8 0 0 1 5 15.2c0-3 1.5-5.7 5-7.2L9 5z" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <circle cx="12" cy="14.5" r="2.2" fill="#fff6df" opacity="0.6" />
        </>
      );
    case 'meat':
      return (
        <>
          <ellipse cx="12" cy="12" rx="7.5" ry="5.5" transform="rotate(-22 12 12)" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <circle cx="11" cy="12" r="2.1" fill="#f7edd6" stroke={stroke} strokeWidth="1.2" />
        </>
      );
    case 'bug':
      return (
        <>
          <ellipse cx="12" cy="13.5" rx="5.2" ry="6.2" fill={fill} stroke={stroke} strokeWidth="1.4" />
          <line x1="12" y1="7.5" x2="12" y2="19.5" stroke={stroke} strokeWidth="1.2" />
          <path d="M9 6L7 3.5M15 6l2-2.5M6.8 11H4M20 11h-2.8M6.8 15.5H4.2M19.8 15.5h-2.6" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        </>
      );
    case 'fish':
      return (
        <>
          <path d="M4 12c3.5-4.5 9-5 13-1l3-3v8l-3-3c-4 4-9.5 3.5-13-1z" fill={fill} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="8.5" cy="11.3" r="1" fill={stroke} />
        </>
      );
    case 'ammo':
      return (
        <>
          <path d="M9 20V9.5C9 6.5 10.5 4 12 3c1.5 1 3 3.5 3 6.5V20H9z" fill={fill} stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="9" y1="15.5" x2="15" y2="15.5" stroke={stroke} strokeWidth="1.4" />
        </>
      );
    case 'bomb':
      return (
        <>
          <circle cx="11.5" cy="14" r="6.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M14 8.2L16.5 5l2.5 1" fill="none" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="19.5" cy="5.5" r="1.6" fill="#f0b636" />
        </>
      );
    case 'trap':
      return (
        <>
          <rect x="4.5" y="6.5" width="15" height="11" rx="2.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <path d="M7.5 12h9M12 8.5v7" stroke="#fff8e8" strokeWidth="1.6" strokeLinecap="round" />
        </>
      );
    case 'ticket':
      return (
        <>
          <rect x="4" y="6" width="16" height="12" rx="2" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <line x1="7.5" y1="10" x2="16.5" y2="10" stroke={stroke} strokeWidth="1.3" />
          <line x1="7.5" y1="14" x2="13.5" y2="14" stroke={stroke} strokeWidth="1.3" />
        </>
      );
    default:
      return (
        <>
          <rect x="5" y="5" width="14" height="14" rx="3.5" fill={fill} stroke={stroke} strokeWidth="1.5" />
          <circle cx="12" cy="12" r="3" fill="#fff6df" opacity="0.75" />
        </>
      );
  }
}

export default function ItemIcon({ icon, size = 24, className = '' }) {
  const type = icon?.type || 'material';
  const palette = COLOR_PALETTE[icon?.color] || COLOR_PALETTE.yellow;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ width: size, height: size, minWidth: size, minHeight: size }}
      className={`mh-item-svg-icon ${className}`}
      aria-hidden="true"
    >
      {renderIconPath(type, palette.fill, palette.stroke)}
    </svg>
  );
}
