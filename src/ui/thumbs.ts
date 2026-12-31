/** Animated, self-contained SVG thumbnails for the world cards (no image files). */
export const THUMBS: Record<string, string> = {
  conservatory: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="c-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a6b"/><stop offset=".55" stop-color="#f1b98f"/><stop offset="1" stop-color="#ffe2b0"/></linearGradient>
    <radialGradient id="c-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#ffd88f" stop-opacity=".7"/><stop offset="1" stop-color="#ffd88f" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="180" fill="url(#c-sky)"/>
  <circle class="t-rise" cx="160" cy="128" r="70" fill="url(#c-sun)"/>
  <g fill="none" stroke="#e9f4ea" stroke-width="2" opacity=".9">
    <path d="M40 180 V110 A120 100 0 0 1 280 110 V180"/><path d="M80 180 V118 A80 70 0 0 1 240 118 V180" opacity=".7"/>
    <path d="M120 180 V126 A40 38 0 0 1 200 126 V180" opacity=".5"/><path d="M160 12 V180" opacity=".35"/>
    <path d="M40 110 H280" opacity=".35"/>
  </g>
  <g fill="#1f5b46"><path class="t-sway" d="M0 180 C10 140 30 130 44 150 C40 120 64 118 70 148 C80 134 96 142 96 180Z"/>
  <path class="t-sway2" d="M224 180 C232 146 250 138 258 154 C262 126 284 126 286 152 C298 140 320 146 320 180Z"/></g>
  <path class="t-ribbon" d="M96 176 L132 150 L118 136 L170 106 L154 92 L196 70" fill="none" stroke="#fffbe6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <circle class="t-pulse" cx="196" cy="70" r="5" fill="#fff"/>
</svg>`,
  estuary: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="e-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3c98a"/><stop offset=".5" stop-color="#e59a5c"/><stop offset="1" stop-color="#1d6a73"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#e-sky)"/>
  <g fill="#7a4a22" opacity=".85"><rect x="36" y="46" width="16" height="96"/><rect x="268" y="46" width="16" height="96"/><rect x="30" y="40" width="260" height="10" rx="3"/></g>
  <g transform="translate(160 86)"><g class="t-spin">
    <path fill="#d9973c" d="M0 -46 L8 -34 A35 35 0 0 1 24 -26 L38 -30 L42 -18 L32 -8 A35 35 0 0 1 34 8 L46 16 L40 28 L26 26 A35 35 0 0 1 12 34 L8 48 L-8 48 L-12 34 A35 35 0 0 1 -26 26 L-40 28 L-46 16 L-34 8 A35 35 0 0 1 -32 -8 L-42 -18 L-38 -30 L-24 -26 A35 35 0 0 1 -8 -34Z"/>
    <circle r="14" fill="#5a3413"/><circle r="5" fill="#f3c98a"/></g></g>
  <g transform="translate(232 112)"><g class="t-spin-r"><path fill="#b9762a" d="M0 -24 L5 -18 L16 -18 L18 -8 L26 -2 L20 8 L22 18 L12 20 L6 28 L-4 22 L-14 24 L-18 14 L-26 8 L-22 -2 L-24 -12 L-14 -16 L-8 -24Z"/><circle r="7" fill="#5a3413"/></g></g>
  <g fill="none" stroke="#bff3ee" stroke-width="3" stroke-linecap="round" opacity=".8">
    <path class="t-wave" d="M-40 150 q20 -10 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0"/>
    <path class="t-wave2" d="M-40 166 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" opacity=".6"/></g>
  <path class="t-ribbon" d="M40 172 L86 146 L70 134 L120 112 L104 100 L150 78" fill="none" stroke="#fff4d6" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
  archive: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="a-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#090b26"/><stop offset=".7" stop-color="#1b1f5a"/><stop offset="1" stop-color="#2f3b86"/></linearGradient>
    <linearGradient id="a-au" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5ff0c8" stop-opacity="0"/><stop offset=".4" stop-color="#5ff0c8"/><stop offset=".75" stop-color="#8f7bff"/><stop offset="1" stop-color="#8f7bff" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="320" height="180" fill="url(#a-sky)"/>
  <g fill="#fff"><circle class="t-tw" cx="40" cy="30" r="1.4"/><circle class="t-tw2" cx="92" cy="18" r="1"/><circle class="t-tw" cx="250" cy="26" r="1.2"/><circle class="t-tw2" cx="290" cy="60" r="1.5"/><circle class="t-tw" cx="150" cy="14" r="1"/><circle class="t-tw2" cx="210" cy="44" r="1.1"/></g>
  <g fill="none" stroke="url(#a-au)" stroke-linecap="round">
    <path class="t-aur" stroke-width="16" opacity=".5" d="M-10 70 C60 20 120 100 190 46 S300 40 340 70"/>
    <path class="t-aur2" stroke-width="9" opacity=".65" d="M-10 96 C70 50 140 120 210 70 S300 70 340 96"/></g>
  <g transform="translate(232 112)" fill="none" stroke="#cfd6ff" stroke-width="2">
    <circle r="34" opacity=".5"/><g class="t-spin"><ellipse rx="34" ry="12"/></g><g class="t-spin-r"><ellipse rx="12" ry="34"/></g><circle r="5" fill="#fff" stroke="none"/></g>
  <g fill="#2a2f78"><path d="M0 180 V150 H60 V136 H110 V180Z"/><path d="M120 180 V160 H170 V180Z" opacity=".8"/></g>
  <path class="t-ribbon" d="M20 150 L66 126 L52 114 L104 92 L90 80 L140 58" fill="none" stroke="#e9fff8" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`,
};
