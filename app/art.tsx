export function Logo() {
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
    >
      <path d="M5 16v13h22V16M3 10h26v6H3zM16 10v19M16 10C-5 10 11-8 16 10C21-8 37 10 16 10Z" />
    </svg>
  );
}
export function Gift() {
  return (
    <svg
      className="hero"
      viewBox="0 0 320 160"
      fill="none"
      stroke="#32204e"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="160" cy="147" rx="69" ry="7" fill="#eadff6" stroke="none" />
      <g transform="rotate(-7 160 90)">
        <rect x="108" y="68" width="105" height="76" rx="10" fill="#b99aff" />
        <path fill="#9870ef" stroke="none" d="M110 79h101v13H110z" />
        <g className="gift-lid">
          <path
            fill="#ff9877"
            d="M158 57C98 60 109 4 132 16Q148 21 158 57M160 56C164 4 210 4 198 33Q191 50 160 56"
          />
          <path d="M133 34l19 20m31-22-19 21" />
          <rect x="148" y="41" width="23" height="20" rx="9" fill="#ff795e" />
          <rect x="100" y="54" width="121" height="29" rx="7" fill="#d0b6ff" />
          <path fill="#ff9370" d="M148 54h24v29h-24z" />
        </g>
        <path strokeWidth="7" d="M138 107v4m44-4v4" />
        <path d="M153 115q7 10 14 0" />
        <path stroke="#ff938c" strokeWidth="6" d="M126 117h7m54 0h7" />
      </g>
      <path
        fill="#ffcf46"
        strokeWidth="2.4"
        d="M69 40q1 16 15 18-14 2-15 18-3-16-16-18 13-2 16-18ZM256 84q2 13 13 15-11 2-13 15-2-13-13-15 11-2 13-15Z"
      />
      <path
        stroke="#9463ee"
        strokeWidth="6"
        d="M34 97l8 3m208-56 8-11M91 22l-3-6"
      />
      <path
        stroke="#ff855e"
        strokeWidth="5"
        d="M66 127q15-3 9-11t12-9M283 66l5-3M219 26l2-6"
      />
      <path stroke="#ffc22c" strokeWidth="7" d="M39 38h.1M236 131h.1" />
    </svg>
  );
}
