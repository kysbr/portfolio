import type { ReactNode } from 'react'
import { stops as places, type StopId } from '../island/stops.ts'

const stops: { id: StopId; name: string; note: string; x: number; y: number }[] = [
  { id: 'trailhead', name: 'Trailhead', note: 'Start here', x: 18, y: 81 },
  { id: 'data', name: 'Survey Ridge', note: 'Data', x: 25, y: 45 },
  { id: 'automation', name: 'The Millworks', note: 'Automation', x: 73, y: 42 },
  { id: 'strategy', name: 'Lantern Harbor', note: 'Design and strategy', x: 82, y: 85 },
  { id: 'contact', name: 'The Lookout', note: 'Contact', x: 47, y: 87 },
  { id: 'basecamp', name: 'Basecamp', note: 'Skills and talks', x: 50, y: 57.5 },
]

const Tree = ({ x, y, s = 1, dark }: { x: number; y: number; s?: number; dark?: boolean }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx="3" cy="2" rx="13" ry="4" fill="#5B78BF" opacity=".18" />
    <path d="M-2 0h4v-12h-4z" fill="#B88F74" />
    <path d="M0-46c7 9 13 19 14 28 0 7-6 10-14 10s-14-3-14-10c1-9 7-19 14-28z" fill={dark ? '#5B78BF' : '#8DB57E'} />
    <path d="M0-46c-6 9-11 19-12 28 0 4 2 7 6 9-1-13 1-25 6-37z" fill="#CADD9F" opacity=".35" />
  </g>
)

const Flag = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0v-34" stroke="#B88F74" strokeWidth="3" strokeLinecap="round" />
    <path d="M1-34l22 6-22 8z" fill="#FFF9E9" stroke="#5B78BF" strokeWidth="1.5" />
  </g>
)

const Boat = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-26 0h54c-3 11-10 15-18 15h-20c-8 0-14-5-16-15z" fill="#B88F74" />
    <path d="M2-3v-42" stroke="#B88F74" strokeWidth="3" />
    <path d="M5-43c14 9 21 22 22 37H5z" fill="#FFF9E9" />
    <path d="M-1-34c-10 7-15 16-17 28h17z" fill="#C6D8F5" />
  </g>
)

const Girl = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="0" cy="4" rx="24" ry="5" fill="#5B78BF" opacity=".2" />
    <path d="M-8-10v12M8-10v12" stroke="#8A6552" strokeWidth="6" strokeLinecap="round" />
    <path d="M-13-30h26l7 23h-40z" fill="#FFF6E2" /><path d="M-13-42q13-6 26 0l5 25h-36z" fill="#C2AD97" />
    <circle cx="22" cy="-50" r="9" fill="#232B4A" /><circle cx="0" cy="-60" r="25" fill="#232B4A" />
    <path d="M-20-58q20-8 40 0q0 20-20 20t-20-20z" fill="#FBE0CF" />
    <ellipse cx="-9" cy="-51" rx="2.600" ry="3.800" fill="#2B2F4E" /><ellipse cx="9" cy="-51" rx="2.600" ry="3.800" fill="#2B2F4E" />
    <ellipse cx="-14" cy="-45" rx="4" ry="2.500" fill="#F29CA6" /><ellipse cx="14" cy="-45" rx="4" ry="2.500" fill="#F29CA6" />
    <path d="M-3-45q3 3 6 0" stroke="#C75B6B" strokeWidth="1.600" fill="none" strokeLinecap="round" />
    <path d="M0-37l-10-5v10zM0-37l10-5v10z" fill="#7C9BDD" />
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
          <use href="#land" fill="#86CFCB" opacity=".22" transform="translate(-40 -20) scale(1.070)" />
          <use href="#land" fill="#B88F74" transform="translate(0 26)" />
          <use href="#land" fill="#CADD9F" />
          <path d="M190 392c-8-110 70-196 190-212 90-12 150 40 136 116-14 78-90 98-160 118-70 21-158 52-166-22z" fill="#8DB57E" opacity=".45" />
          <path d="M236 372c-2-80 56-140 140-150 66-8 104 30 92 82-12 54-70 66-120 82-50 15-108 34-112-14z" fill="#8DB57E" opacity=".55" />
          <path d="M286 344c2-48 38-84 90-88 40-3 62 18 52 48-10 32-46 40-78 50-32 9-62 18-64-10z" fill="#5B78BF" opacity=".45" />
          <path d="M640 160c26 70 104 74 124 136 22 68 120 62 150 128 18 40 80 40 190 30l10 74c-130 24-220 6-262-54-34-50-116-44-148-128-18-48-84-70-104-182z" fill="#86CFCB" />
          <path d="M880 470c90-30 190-20 236 20 0 90-60 150-150 160-90 6-160-20-166-80-2-48 28-82 80-100z" fill="#86CFCB" />
          <path d="M430 640c20-54 72-86 140-82 66 3 110 34 122 84-70 30-190 40-262-2z" fill="#8DB57E" opacity=".6" />
        </g>
        <use href="#land" filter="url(#wash)" opacity=".22" />

        <g fill="none" stroke="#FFF9E9" strokeWidth="1.800" opacity=".75">
          <path d="M214 384c-4-94 62-166 162-178 76-10 126 32 114 98-12 66-80 82-140 100-58 18-128 42-136-20z" />
          <path d="M262 358c0-62 46-108 114-116 52-6 82 24 72 64-10 42-58 52-98 66-42 12-86 26-88-14z" />
          <path d="M310 330c2-34 28-58 66-60 28-2 44 12 38 34-8 22-34 28-56 34-24 8-46 14-48-8z" />
        </g>
        <path d="M205 560C190 470 240 440 300 410S520 330 600 350s150 0 250-10c70-8 90 40 80 110-10 60 10 100-60 130-70 28-180 22-280 46" fill="none" stroke="#B88F74" strokeWidth="7" strokeDasharray="2 17" strokeLinecap="round" />
        <path d="M600 350c-2 40-4 60-4 90" fill="none" stroke="#B88F74" strokeWidth="5" strokeDasharray="2 14" strokeLinecap="round" />

        <Flag x={340} y={290} /><Flag x={420} y={262} /><Flag x={268} y={352} />

        {/* The mill */}
        <g transform="translate(840 262)">
          <ellipse cx="0" cy="44" rx="86" ry="12" fill="#5B78BF" opacity=".2" />
          <path d="M-46 42v-74h96v74z" fill="#FFF9E9" /><path d="M-46 42v-74h22v74z" fill="#C6D8F5" />
          <path d="M-60-28L2-82l64 54z" fill="#B88F74" />
          <path d="M14 42V8h20v34z" fill="#B88F74" /><path d="M-14-20h18v18h-18z" fill="#86CFCB" />
          <g transform="translate(-60 14)" stroke="#B88F74" fill="none" className="wheel">
            <circle r="34" strokeWidth="7" /><circle r="9" fill="#B88F74" />
            <path d="M-38 0h76M0-38v76M-27-27l54 54M-27 27l54-54" strokeWidth="4" />
          </g>
        </g>
        {/* Workshop scaffold */}
        <g stroke="#B88F74" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M968 296v-62M1014 296v-62M962 256h58M962 236h58M968 296l46-40" />
        </g>

        {/* Lighthouse and boats */}
        <g transform="translate(1010 520)">
          <path d="M-50 12c10-20 90-20 104 0-10 18-94 18-104 0z" fill="#8DB57E" />
          <path d="M-20 4l8-88h26l8 88z" fill="#FFF9E9" /><path d="M-16-36l2-22h30l2 22z" fill="#B88F74" />
          <path d="M-15-84h32v-20h-32z" fill="#C6D8F5" stroke="#5B78BF" strokeWidth="3" /><path d="M-21-104h44L1-124z" fill="#5B78BF" />
        </g>
        <Boat x={866} y={526} s={0.9} /><Boat x={936} y={578} s={0.7} />
        <g fill="#FFF9E9" opacity=".9">
          {[[846, 604], [862, 616], [874, 600], [1074, 566], [1088, 580], [1060, 584], [812, 566], [826, 578]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" />)}
        </g>

        {/* Basecamp: tent, fire, stage */}
        <g transform="translate(596 400)">
          <ellipse cx="0" cy="8" rx="96" ry="14" fill="#5B78BF" opacity=".18" />
          <path d="M-76 6l36-58L-4 6z" fill="#FFF9E9" /><path d="M-40-52L-4 6h-22z" fill="#C6D8F5" /><path d="M-52 6l11-26 10 26z" fill="#5B78BF" />
          <path d="M18 8h66v-13H18z" fill="#B88F74" /><path d="M50-6v-28" stroke="#5B78BF" strokeWidth="3" /><circle cx="50" cy="-37" r="5" fill="#5B78BF" />
        </g>
        {/* Lookout */}
        <g transform="translate(562 590)" stroke="#B88F74" strokeWidth="5" strokeLinecap="round">
          <path d="M-22 26l10-48M26 26l-10-48M-18 8h40" fill="none" /><path d="M-24-22h52v-22h-52z" fill="#B88F74" /><path d="M-32-46L2-66l34 20z" fill="#5B78BF" stroke="none" />
        </g>
        {/* Trailhead sign */}
        <g transform="translate(262 556)">
          <path d="M0 14v-62" stroke="#B88F74" strokeWidth="7" strokeLinecap="round" /><path d="M-30-46h56l14 11-14 11h-56z" fill="#B88F74" />
          <path d="M-20-35h38" stroke="#FFF9E9" strokeWidth="2.500" strokeLinecap="round" />
        </g>
        <Girl x={186} y={566} />

        <Tree x={470} y={236} s={1.1} /><Tree x={506} y={262} dark /><Tree x={552} y={232} s={0.9} /><Tree x={176} y={420} dark s={1.1} /><Tree x={150} y={452} />
        <Tree x={712} y={226} s={0.8} /><Tree x={744} y={214} dark /><Tree x={1040} y={380} s={1.1} /><Tree x={1072} y={350} dark /><Tree x={680} y={520} /><Tree x={712} y={548} dark s={1.1} />
        <Tree x={452} y={520} dark /><Tree x={420} y={548} s={1.1} /><Tree x={352} y={606} s={0.9} /><Tree x={744} y={600} s={0.8} /><Tree x={960} y={214} dark s={0.9} />
        <path d="M60 210c60-22 120-6 190-18M900 100c70-20 130 6 210-8M70 640c80-14 110 6 180-2" stroke="#FFF9E9" strokeWidth="16" strokeLinecap="round" fill="none" opacity=".7" />
      </svg>
      <nav aria-label="Island map">
        {stops.map((s) => (
          <a key={s.name} href={`#/${places.find((p) => p.id === s.id)!.to}`} style={{ left: `${s.x}%`, top: `${s.y}%` }}>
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
