import type { ReactNode } from 'react'

const stops: { href: string; name: string; note: string; x: number; y: number }[] = [
  { href: '#/trailhead', name: 'Trailhead', note: 'Start here', x: 18, y: 81 },
  { href: '#/data', name: 'Survey Ridge', note: 'Data', x: 25, y: 45 },
  { href: '#/automation', name: 'The Millworks', note: 'Automation', x: 73, y: 42 },
  { href: '#/strategy', name: 'Lantern Harbor', note: 'Design and strategy', x: 82, y: 85 },
  { href: '#/contact', name: 'The Lookout', note: 'Contact', x: 47, y: 87 },
  { href: '#/skills', name: 'Basecamp', note: 'Skills and talks', x: 50, y: 57.5 },
]

const Tree = ({ x, y, s = 1, dark }: { x: number; y: number; s?: number; dark?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="3" cy="2" rx="13" ry="4" fill="#22382B" opacity=".18" />
    <path d="M-2 0h4v-12h-4z" fill="#6B4A35" />
    <path d="M0-46c7 9 13 19 14 28 0 7-6 10-14 10s-14-3-14-10c1-9 7-19 14-28z" fill={dark ? '#22382B' : '#4F6F43'} />
    <path d="M0-46c-6 9-11 19-12 28 0 4 2 7 6 9-1-13 1-25 6-37z" fill="#A9C48A" opacity=".35" />
  </g>
)

const Flag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v-34" stroke="#6B4A35" strokeWidth="3" strokeLinecap="round" />
    <path d="M1-34l22 6-22 8z" fill="#FBF8EF" stroke="#22382B" strokeWidth="1.5" />
  </g>
)

const Boat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 0h54c-3 11-10 15-18 15h-20c-8 0-14-5-16-15z" fill="#6B4A35" />
    <path d="M2-3v-42" stroke="#6B4A35" strokeWidth="3" />
    <path d="M5-43c14 9 21 22 22 37H5z" fill="#FBF8EF" />
    <path d="M-1-34c-10 7-15 16-17 28h17z" fill="#C3D9E0" />
  </g>
)

const Fox = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="3" rx="30" ry="6" fill="#22382B" opacity=".2" />
    <path d="M14-4c18 3 29-7 26-24-3-10-13-9-13-1 0 9-6 13-14 13z" fill="#C4502D" />
    <path d="M40-28c-3-10-13-9-13-1 4 3 9 3 13 1z" fill="#FBF8EF" />
    <path d="M-13 1c-3-14 1-27 13-27s17 13 15 27z" fill="#C4502D" />
    <path d="M-7 1c-1-9 1-16 6-16s7 7 6 16z" fill="#FBF8EF" />
    <rect x="3" y="-30" width="27" height="8" rx="4" fill="#FBF8EF" stroke="#6B4A35" strokeWidth="1.500" transform="rotate(38 10 -26)" />
    <path d="M-26-59l12 9h20l12-9 1 24c-3 13-12 19-23 19s-20-6-23-19z" fill="#C4502D" />
    <path d="M-27-36c8-1 15 3 23 9 8-6 15-10 23-9-3 14-12 20-23 20s-20-6-23-20z" fill="#FBF8EF" />
    <circle cx="-14" cy="-36" r="3.200" fill="#22382B" />
    <circle cx="7" cy="-36" r="3.200" fill="#22382B" />
    <path d="M-7-27h6l-3 4z" fill="#22382B" />
  </g>
)

/** Original art, drawn as vector shapes. Labels are real links placed over the picture. */
export function IslandMap({ children }: { children?: ReactNode }) {
  return (
    <figure className="map" id="map">
      <div className="map-art">
      <svg viewBox="0 0 1200 720" aria-hidden="true">
        <defs>
          {/* Wobbles edges so flat shapes read as brush strokes */}
          <filter id="brush" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency=".018" numOctaves="3" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="14" />
          </filter>
          <filter id="wash">
            <feTurbulence type="fractalNoise" baseFrequency=".012 .03" numOctaves="4" seed="3" />
            <feColorMatrix values="0 0 0 0 .13  0 0 0 0 .22  0 0 0 0 .17  0 0 0 1.1 -.42" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
          <path id="land" d="M118 400C96 262 214 150 372 132c118-13 170 30 262 22 120-11 236-56 352 26 116 82 136 232 92 340-46 112-178 128-300 132-104 4-190 44-318 30-160-17-318-112-342-282z" />
        </defs>
        <g filter="url(#brush)">
          <use href="#land" fill="#3F6E87" opacity=".22" transform="translate(-40 -20) scale(1.070)" />
          <use href="#land" fill="#6B4A35" transform="translate(0 26)" />
          <use href="#land" fill="#A9C48A" />
          <path d="M190 392c-8-110 70-196 190-212 90-12 150 40 136 116-14 78-90 98-160 118-70 21-158 52-166-22z" fill="#4F6F43" opacity=".45" />
          <path d="M236 372c-2-80 56-140 140-150 66-8 104 30 92 82-12 54-70 66-120 82-50 15-108 34-112-14z" fill="#4F6F43" opacity=".55" />
          <path d="M286 344c2-48 38-84 90-88 40-3 62 18 52 48-10 32-46 40-78 50-32 9-62 18-64-10z" fill="#22382B" opacity=".45" />
          <path d="M640 160c26 70 104 74 124 136 22 68 120 62 150 128 18 40 80 40 190 30l10 74c-130 24-220 6-262-54-34-50-116-44-148-128-18-48-84-70-104-182z" fill="#3F6E87" />
          <path d="M880 470c90-30 190-20 236 20 0 90-60 150-150 160-90 6-160-20-166-80-2-48 28-82 80-100z" fill="#3F6E87" />
          <path d="M430 640c20-54 72-86 140-82 66 3 110 34 122 84-70 30-190 40-262-2z" fill="#4F6F43" opacity=".6" />
        </g>
        <use href="#land" filter="url(#wash)" opacity=".22" />

        <g fill="none" stroke="#FBF8EF" strokeWidth="1.800" opacity=".75">
          <path d="M214 384c-4-94 62-166 162-178 76-10 126 32 114 98-12 66-80 82-140 100-58 18-128 42-136-20z" />
          <path d="M262 358c0-62 46-108 114-116 52-6 82 24 72 64-10 42-58 52-98 66-42 12-86 26-88-14z" />
          <path d="M310 330c2-34 28-58 66-60 28-2 44 12 38 34-8 22-34 28-56 34-24 8-46 14-48-8z" />
        </g>
        <path d="M205 560C190 470 240 440 300 410S520 330 600 350s150 0 250-10c70-8 90 40 80 110-10 60 10 100-60 130-70 28-180 22-280 46" fill="none" stroke="#6B4A35" strokeWidth="7" strokeDasharray="2 17" strokeLinecap="round" />
        <path d="M600 350c-2 40-4 60-4 90" fill="none" stroke="#6B4A35" strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" />

        <Flag x={340} y={290} /><Flag x={420} y={262} /><Flag x={268} y={352} />

        {/* The mill */}
        <g transform="translate(840 262)">
          <ellipse cx="0" cy="44" rx="86" ry="12" fill="#22382B" opacity=".2" />
          <path d="M-46 42v-74h96v74z" fill="#FBF8EF" /><path d="M-46 42v-74h22v74z" fill="#C3D9E0" />
          <path d="M-60-28L2-82l64 54z" fill="#6B4A35" />
          <path d="M14 42V8h20v34z" fill="#6B4A35" /><path d="M-14-20h18v18h-18z" fill="#3F6E87" />
          <g transform="translate(-60 14)" stroke="#6B4A35" fill="none" className="wheel">
            <circle r="34" strokeWidth="7" /><circle r="9" fill="#6B4A35" />
            <path d="M-38 0h76M0-38v76M-27-27l54 54M-27 27l54-54" strokeWidth="4" />
          </g>
        </g>
        {/* Workshop scaffold */}
        <g stroke="#6B4A35" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M968 296v-62M1014 296v-62M962 256h58M962 236h58M968 296l46-40" />
        </g>

        {/* Lighthouse and boats */}
        <g transform="translate(1010 520)">
          <path d="M-50 12c10-20 90-20 104 0-10 18-94 18-104 0z" fill="#4F6F43" />
          <path d="M-20 4l8-88h26l8 88z" fill="#FBF8EF" /><path d="M-16-36l2-22h30l2 22z" fill="#6B4A35" />
          <path d="M-15-84h32v-20h-32z" fill="#C3D9E0" stroke="#22382B" strokeWidth="3" /><path d="M-21-104h44L1-124z" fill="#22382B" />
        </g>
        <Boat x={866} y={526} s={0.9} /><Boat x={936} y={578} s={0.7} />
        <g fill="#FBF8EF" opacity=".9">
          {[[846, 604], [862, 616], [874, 600], [1074, 566], [1088, 580], [1060, 584], [812, 566], [826, 578]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" />)}
        </g>

        {/* Basecamp: tent, fire, stage */}
        <g transform="translate(596 400)">
          <ellipse cx="0" cy="8" rx="96" ry="14" fill="#22382B" opacity=".18" />
          <path d="M-76 6l36-58L-4 6z" fill="#FBF8EF" /><path d="M-40-52L-4 6h-22z" fill="#C3D9E0" /><path d="M-52 6l11-26 10 26z" fill="#22382B" />
          <path d="M18 8h66v-13H18z" fill="#6B4A35" /><path d="M50-6v-28" stroke="#22382B" strokeWidth="3" /><circle cx="50" cy="-37" r="5" fill="#22382B" />
        </g>
        {/* Lookout */}
        <g transform="translate(562 590)" stroke="#6B4A35" strokeWidth="5" strokeLinecap="round">
          <path d="M-22 26l10-48M26 26l-10-48M-18 8h40" fill="none" /><path d="M-24-22h52v-22h-52z" fill="#6B4A35" /><path d="M-32-46L2-66l34 20z" fill="#22382B" stroke="none" />
        </g>
        {/* Trailhead sign */}
        <g transform="translate(262 556)">
          <path d="M0 14v-62" stroke="#6B4A35" strokeWidth="7" strokeLinecap="round" /><path d="M-30-46h56l14 11-14 11h-56z" fill="#6B4A35" />
          <path d="M-20-35h38" stroke="#FBF8EF" strokeWidth="2.500" strokeLinecap="round" />
        </g>
        <Fox x={186} y={566} />

        <Tree x={470} y={236} s={1.1} /><Tree x={506} y={262} dark /><Tree x={552} y={232} s={0.9} /><Tree x={176} y={420} dark s={1.1} /><Tree x={150} y={452} />
        <Tree x={712} y={226} s={0.8} /><Tree x={744} y={214} dark /><Tree x={1040} y={380} s={1.1} /><Tree x={1072} y={350} dark /><Tree x={680} y={520} /><Tree x={712} y={548} dark s={1.1} />
        <Tree x={452} y={520} dark /><Tree x={420} y={548} s={1.1} /><Tree x={352} y={606} s={0.9} /><Tree x={744} y={600} s={0.8} /><Tree x={960} y={214} dark s={0.9} />
        <path d="M60 210c60-22 120-6 190-18M900 100c70-20 130 6 210-8M70 640c80-14 110 6 180-2" stroke="#FBF8EF" strokeWidth="16" strokeLinecap="round" fill="none" opacity=".7" />
      </svg>
      <nav aria-label="Island map">
        {stops.map((s) => (
          <a key={s.name} href={s.href} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
            <strong>{s.name}</strong>
            <span>{s.note}</span>
          </a>
        ))}
      </nav>
      </div>
      {children}
    </figure>
  )
}
