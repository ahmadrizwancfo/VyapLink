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
  variant = 'mark',
  label = 'VyapLink',
  showText = true,
  className = '',
}: VyapLinkLogoProps) {
  const src = variant === 'badge' ? '/logo-badge.png' : '/logo.png';
  const isBrandWordmark = label.toLowerCase() === 'vyaplink';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Image
        src={src}
        alt="VyapLink logo"
        width={size}
        height={size}
        className={`shrink-0 object-contain ${variant === 'badge' ? 'rounded-lg' : ''}`}
        priority
      />
      {showText && (
        <span className="font-display font-bold text-base tracking-tight text-brand-text">
          {isBrandWordmark ? (
            <>
              <span>Vyap</span>
              <span className="text-[#146C43]">Link</span>
            </>
          ) : (
            label
          )}
        </span>
      )}
    </span>
  );
}
