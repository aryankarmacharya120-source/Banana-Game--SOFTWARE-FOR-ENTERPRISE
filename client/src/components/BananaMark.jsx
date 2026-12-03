/** Decorative banana used on the sign-in screen. */
export default function BananaMark({ size = 110 }) {
  return (
    <svg className="banana-mark" viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
      <defs>
        <linearGradient id="banana-fill" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe27a" />
          <stop offset="1" stopColor="#f2c230" />
        </linearGradient>
      </defs>
      <path
        d="M22 26 C 24 74, 58 104, 108 92 C 112 88, 109 83, 103 83 C 66 85, 44 60, 38 22 C 35 17, 23 19, 22 26 Z"
        fill="url(#banana-fill)"
        stroke="#b8860b"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M26 23 L 36 20" stroke="#6b4a12" strokeWidth="6" strokeLinecap="round" />
      <path d="M104 86 L 109 91" stroke="#6b4a12" strokeWidth="5" strokeLinecap="round" />
      <path d="M33 40 C 40 70, 60 88, 90 88" fill="none" stroke="#fff6c2" strokeOpacity="0.55" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
