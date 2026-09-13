import React from 'react';

interface BsSolidIconProps {
  name: string;
  className?: string;
  size?: number;
  color?: string;
}

export const BsSolidIcon: React.FC<BsSolidIconProps> = ({
  name,
  className = '',
  size = 16,
  color = '#ffffff',
}) => {
  return (
    <i
      className={`bi ${name.startsWith('bi-') ? name : `bi-${name}`} inline-flex items-center justify-center ${className}`}
      style={{ fontSize: `${size}px`, color: color }}
      aria-hidden="true"
    />
  );
};
