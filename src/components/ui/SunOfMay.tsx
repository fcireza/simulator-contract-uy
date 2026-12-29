const STRAIGHT_RAY = 'M-7-38 0-96 7-38z';
const WAVY_RAY = 'M-7-38C-13-50-1-56-6-68-9-77-2-84 2-92 3-83 8-77 5-68 1-56 13-50 7-38z';

/** The sun of the Uruguayan flag: a face with 16 rays, straight and wavy in turn */
export default function SunOfMay({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="-100 -100 200 200" className={className}>
      <g fill="#F2BE3B" stroke="#7A4A0C" strokeWidth="2" strokeLinejoin="round">
        {Array.from({ length: 16 }, (_, i) => (
          <path key={i} d={i % 2 === 0 ? STRAIGHT_RAY : WAVY_RAY} transform={`rotate(${i * 22.5})`} />
        ))}
        <circle r="39" />
      </g>
      <g fill="none" stroke="#7A4A0C" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M-24-11Q-15-19-5-12L-4 8Q0 12 4 8L5-12Q15-19 24-11" />
        <path d="M-21-4Q-14-10-8-4-14 0-21-4zM21-4Q14-10 8-4 14 0 21-4z" />
        <path d="M-10 19Q-4 15 0 18 4 15 10 19 0 27-10 19zM-10 19H10" />
      </g>
      <g fill="#7A4A0C">
        <circle cx="-14.5" cy="-4.5" r="2.4" />
        <circle cx="14.5" cy="-4.5" r="2.4" />
      </g>
    </svg>
  );
}
