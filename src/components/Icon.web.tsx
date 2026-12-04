// Web preview only: SF Symbols don't exist in browsers, so draw matching line icons with SVG.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { C } from '@/theme';

type El = { d?: string; circle?: [number, number, number]; rect?: [number, number, number, number, number] };

const VF = 'M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2';

const ICONS: Record<string, El[]> = {
  'house.fill': [{ d: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z' }],
  'folder.fill': [{ d: 'M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z' }],
  'square.grid.2x2.fill': [
    { rect: [3, 3, 7, 7, 2] },
    { rect: [14, 3, 7, 7, 2] },
    { rect: [3, 14, 7, 7, 2] },
    { rect: [14, 14, 7, 7, 2] },
  ],
  'person.crop.circle.fill': [{ circle: [12, 12, 9.5] }, { circle: [12, 10, 3.2] }, { d: 'M6.2 18.4a7 7 0 0 1 11.6 0' }],
  'doc.viewfinder': [{ d: VF }, { rect: [8, 6.5, 8, 11, 1.5] }, { d: 'M10.5 10h3M10.5 13h3' }],
  'plus.viewfinder': [{ d: VF }, { d: 'M12 8v8M8 12h8' }],
  'text.viewfinder': [{ d: VF }, { d: 'M8 9h8M12 9v7' }],
  'doc.text': [{ d: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z' }, { d: 'M14 3v5h5M9 13h6M9 17h4' }],
  'doc.text.magnifyingglass': [
    { d: 'M13 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v4' },
    { circle: [16.5, 16.5, 3] },
    { d: 'm21 21-2.3-2.3M9 9h3M9 13h3' },
  ],
  magnifyingglass: [{ circle: [11, 11, 7] }, { d: 'm21 21-4.3-4.3' }],
  'arrow.left': [{ d: 'M19 12H5M11 6l-6 6 6 6' }],
  'arrow.right': [{ d: 'M5 12h14M13 6l6 6-6 6' }],
  'arrow.up.arrow.down': [{ d: 'M7 20V4M3 8l4-4 4 4M17 4v16M13 16l4 4 4-4' }],
  checkmark: [{ d: 'M4 12.5 9.5 18 20 6.5' }],
  'checkmark.circle.fill': [{ circle: [12, 12, 9.5] }, { d: 'm8 12.3 2.8 2.8L16.5 9' }],
  circle: [{ circle: [12, 12, 9.5] }],
  'chevron.left': [{ d: 'M15 5l-7 7 7 7' }],
  xmark: [{ d: 'M6 6l12 12M18 6 6 18' }],
  plus: [{ d: 'M12 5v14M5 12h14' }],
  eye: [{ d: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z' }, { circle: [12, 12, 3] }],
  pencil: [{ d: 'M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z' }],
  'paperplane.fill': [{ d: 'M21 3 3 10.5l7 2.5 2.5 7z' }, { d: 'M21 3 10 13' }],
  'rotate.left': [{ d: 'M3 4v5h5' }, { d: 'M3.5 9A8.5 8.5 0 1 1 5 16' }],
  signature: [{ d: 'M3 17c3-1 4-8 6-8s-1 9 2 9 3-6 5-6 1 4 3 4h2' }, { d: 'M3 21h18' }],
  'slider.horizontal.3': [{ d: 'M3 6h10M17 6h4M3 12h4M11 12h10M3 18h12M19 18h2' }, { circle: [15, 6, 2] }, { circle: [9, 12, 2] }, { circle: [17, 18, 2] }],
  'square.and.arrow.up': [{ d: 'M12 3v12M8 7l4-4 4 4' }, { d: 'M8 11H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2' }],
  trash: [{ d: 'M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3' }],
  link: [{ d: 'M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1' }, { d: 'M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1' }],
  'photo.on.rectangle': [{ rect: [3, 6, 14, 12, 2] }, { d: 'M7 3h12a2 2 0 0 1 2 2v10' }, { d: 'm3 16 4-4 3 3 2-2 5 5' }],
  'photo.badge.plus': [{ rect: [3, 5, 15, 14, 2] }, { d: 'm3 16 4-4 3 3 2-2 4 4' }, { d: 'M20 2v6M17 5h6' }],
  'character.cursor.ibeam': [{ d: 'M4 18 8.5 6 13 18M5.5 14h6' }, { d: 'M17 4h4M17 20h4M19 4v16' }],
};

export function Icon({ name, size = 22, color = C.text }: { name: string; size?: number; color?: string }) {
  const els = ICONS[name] ?? ICONS.circle;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
      {els.map((e, i) =>
        e.d ? (
          <Path key={i} d={e.d} />
        ) : e.circle ? (
          <Circle key={i} cx={e.circle[0]} cy={e.circle[1]} r={e.circle[2]} />
        ) : e.rect ? (
          <Rect key={i} x={e.rect[0]} y={e.rect[1]} width={e.rect[2]} height={e.rect[3]} rx={e.rect[4]} />
        ) : null,
      )}
    </Svg>
  );
}
