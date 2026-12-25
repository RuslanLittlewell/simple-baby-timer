import Svg, { Path, Rect } from 'react-native-svg';

interface CalendarViewIconProps {
  /** The view the button switches to. */
  view: 'list' | 'timeline';
  size?: number;
  color: string;
}

/** A stack of cards, or blocks hung along a time axis. */
export function CalendarViewIcon({ view, size = 24, color }: CalendarViewIconProps) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.65}
      strokeLinecap="round"
      strokeLinejoin="round">
      {view === 'list' ? (
        <>
          <Rect x={3} y={3.5} width={18} height={7} rx={2.2} />
          <Rect x={3} y={13.5} width={18} height={7} rx={2.2} />
          <Path d="M7 6v2m0 8v2m4-11h6m-6 10h6" />
        </>
      ) : (
        <>
          <Path d="M4 3v18" />
          <Rect x={8} y={3.5} width={13} height={6} rx={2} />
          <Rect x={11} y={13} width={10} height={8} rx={2} />
        </>
      )}
    </Svg>
  );
}
