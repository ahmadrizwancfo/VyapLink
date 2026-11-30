import Image from 'next/image';

interface VyapLinkLogoProps {
  size?: number;
  variant?: 'mark' | 'badge';
  label?: string;
  showText?: boolean;
  className?: string;
}

export function VyapLinkLogo({
  size = 28,
  variant = 'badge',
  label = 'VyapLink',
  showText = true,
  className = '',
}: VyapLinkLogoProps) {
  const src = variant === 'mark' ? '/logo.png' : '/logo-badge.png';
  const isBrandWordmark = label.toLowerCase() === 'vyaplink';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image
        src={src}
        alt="VyapLink logo"
        width={size}
        height={size}
        className={`shrink-0 object-contain ${variant !== 'mark' ? 'rounded-lg border border-brand-text' : ''}`}
        priority
      />
      {showText && (
        <span className="font-display font-bold text-base tracking-tight text-brand-text inline-flex items-center">
          {isBrandWordmark ? (
            <>
              <span>Vyap</span>
              <span className="ml-0.5 px-1.5 py-0.5 rounded bg-brand-lime text-brand-text border border-brand-text leading-none">
                Link
              </span>
            </>
          ) : (
            label
          )}
        </span>
      )}
    </span>
  );
}
