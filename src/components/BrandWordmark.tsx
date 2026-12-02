import React from 'react';

interface BrandWordmarkProps {
  variant?: 'stacked' | 'inline';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  variant = 'stacked',
  size = 'md',
  className = '',
}) => {
  if (variant === 'inline') {
    const textSize =
      size === 'xs'
        ? 'text-[11px] sm:text-xs'
        : size === 'sm'
        ? 'text-xs sm:text-sm'
        : size === 'lg'
        ? 'text-lg sm:text-xl'
        : 'text-sm sm:text-base';

    return (
      <span
        className={`inline-flex items-center gap-1.5 font-brand-display font-black italic uppercase tracking-wider leading-none -skew-x-6 select-none ${textSize} ${className}`}
      >
        <span className="brand-text-chrome">BLACK</span>
        <span className="brand-text-violet">POINT</span>
        <span className="text-[0.78em] font-brand-sub font-bold tracking-[0.22em] text-slate-200/95">
          SHOP
        </span>
      </span>
    );
  }

  const titleSize =
    size === 'sm'
      ? 'text-base sm:text-lg'
      : size === 'lg'
      ? 'text-xl sm:text-2xl'
      : 'text-lg md:text-[21px]';

  const shopSize =
    size === 'sm'
      ? 'text-[9px]'
      : size === 'lg'
      ? 'text-[11px]'
      : 'text-[10px]';

  return (
    <div className={`flex flex-col items-start select-none ${className}`}>
      <div
        className={`font-brand-display font-black italic uppercase tracking-[0.06em] leading-none flex items-center gap-1.5 -skew-x-6 ${titleSize}`}
      >
        <span className="brand-text-chrome">BLACK</span>
        <span className="brand-text-violet">POINT</span>
      </div>

      <div className="w-full flex items-center gap-2 mt-1">
        <span className="h-[2px] flex-1 rounded-full bg-gradient-to-r from-transparent via-purple-500 to-fuchsia-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
        <span
          className={`font-brand-sub font-bold italic uppercase tracking-[0.42em] pl-[0.42em] brand-text-chrome leading-none ${shopSize}`}
        >
          SHOP
        </span>
        <span className="h-[2px] flex-1 rounded-full bg-gradient-to-l from-transparent via-purple-500 to-fuchsia-400 shadow-[0_0_8px_rgba(168,85,247,0.8)]" />
      </div>
    </div>
  );
};
