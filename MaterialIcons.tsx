import React, { memo } from 'react';

interface MaterialIconProps {
  type: 'none' | 'gasobeton' | 'gas' | 'brick' | 'monolith' | 'mono';
  className?: string;
}

export const MaterialIcon = memo(({ type, className = '' }: MaterialIconProps) => {
  const iconStyle = { width: '100%', height: '100%' };
  
  switch (type) {
    case 'none':
      return (
        <div className={`${className} flex items-center justify-center`}>
          <svg viewBox="0 0 100 100" style={iconStyle}>
            <rect x="20" y="20" width="60" height="60" fill="#22c55e" stroke="#16a34a" strokeWidth="2" rx="10"/>
            <line x1="30" y1="70" x2="70" y2="30" stroke="#16a34a" strokeWidth="3"/>
            <text x="50" y="88" textAnchor="middle" fontSize="8" fill="#16a34a">Без штробы</text>
          </svg>
        </div>
      );
    case 'gasobeton':
    case 'gas':
      return (
        <div className={`${className} flex items-center justify-center`}>
          <svg viewBox="0 0 100 100" style={iconStyle}>
            <rect x="10" y="20" width="80" height="50" fill="#e5e7eb" stroke="#9ca3af" strokeWidth="2" rx="5"/>
            <circle cx="25" cy="35" r="3" fill="#9ca3af"/>
            <circle cx="50" cy="40" r="2" fill="#9ca3af"/>
            <circle cx="75" cy="35" r="3" fill="#9ca3af"/>
            <circle cx="35" cy="55" r="2" fill="#9ca3af"/>
            <circle cx="65" cy="55" r="2" fill="#9ca3af"/>
            <text x="50" y="88" textAnchor="middle" fontSize="8" fill="#9ca3af">Газобетон</text>
          </svg>
        </div>
      );
    case 'brick':
      return (
        <div className={`${className} flex items-center justify-center`}>
          <svg viewBox="0 0 100 100" style={iconStyle}>
            <rect x="10" y="20" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="35" y="20" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="60" y="20" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="22" y="35" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="47" y="35" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="10" y="50" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="35" y="50" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <rect x="60" y="50" width="20" height="10" fill="#dc2626" stroke="#991b1b" strokeWidth="1"/>
            <text x="50" y="88" textAnchor="middle" fontSize="8" fill="#dc2626">Кирпич</text>
          </svg>
        </div>
      );
    case 'monolith':
    case 'mono':
      return (
        <div className={`${className} flex items-center justify-center`}>
          <svg viewBox="0 0 100 100" style={iconStyle}>
            <rect x="10" y="20" width="80" height="50" fill="#374151" stroke="#1f2937" strokeWidth="2" rx="2"/>
            <rect x="15" y="25" width="70" height="40" fill="#4b5563" stroke="#374151" strokeWidth="1"/>
            <line x1="15" y1="35" x2="85" y2="35" stroke="#374151" strokeWidth="1"/>
            <line x1="15" y1="45" x2="85" y2="45" stroke="#374151" strokeWidth="1"/>
            <line x1="15" y1="55" x2="85" y2="55" stroke="#374151" strokeWidth="1"/>
            <text x="50" y="88" textAnchor="middle" fontSize="8" fill="#374151">Монолит</text>
          </svg>
        </div>
      );
    default:
      return null;
  }
});
