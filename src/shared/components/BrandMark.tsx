import Svg, { Path, Rect } from 'react-native-svg';

interface BrandMarkProps {
  size?: number;
  /** `brand` = ink tile, `glass` = translucent tile for dark surfaces. */
  tone?: 'brand' | 'glass';
}

/**
 * GigFlow mark: a dispatch-ticket tile with a hand-drawn check and an ember
 * stamp. Flat colour and confident geometry — no gradients required.
 */
export function BrandMark({ size = 48, tone = 'brand' }: BrandMarkProps) {
  const glass = tone === 'glass';

  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="14"
        fill={glass ? 'rgba(251,247,238,0.12)' : '#17150F'}
        stroke={glass ? 'rgba(251,247,238,0.34)' : '#3A342A'}
        strokeWidth="1.5"
      />
      <Path
        d="M16.5 33.5L26.5 43.5L47 21.5"
        stroke="#FBF7EE"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Rect
        x="45"
        y="7"
        width="10"
        height="10"
        rx="2.5"
        fill="#E2542C"
        transform="rotate(12 50 12)"
      />
    </Svg>
  );
}
