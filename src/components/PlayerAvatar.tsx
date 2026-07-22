import React from 'react';

interface PlayerAvatarProps {
  avatar: string | undefined | null;
  size?: string | number;
  style?: React.CSSProperties;
}

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({ avatar, size = '100%', style }) => {
  if (!avatar) return null;

  const isImage = avatar.startsWith('/') || avatar.startsWith('http') || avatar.includes('.');

  const containerStyle: React.CSSProperties = {
    width: size,
    height: size,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    overflow: 'hidden',
    userSelect: 'none',
    flexShrink: 0,
    ...style
  };

  if (isImage) {
    return (
      <div style={containerStyle}>
        <img 
          src={avatar} 
          alt="Avatar" 
          style={{ 
            width: '100%', 
            height: '100%', 
            borderRadius: '50%', 
            objectFit: 'cover',
            display: 'block'
          }} 
        />
      </div>
    );
  }

  // Fallback to emoji text rendering
  return (
    <span style={{ ...containerStyle, fontSize: typeof size === 'number' ? `${size * 0.7}px` : `calc(${size} * 0.7)` }}>
      {avatar}
    </span>
  );
};
