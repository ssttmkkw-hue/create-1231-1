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
  starlight: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs>
    <linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1038"/><stop offset=".6" stop-color="#4a3f8c"/><stop offset="1" stop-color="#a87ab4"/></linearGradient>
    <radialGradient id="s-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff0cc" stop-opacity=".7"/><stop offset="1" stop-color="#fff0cc" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="320" height="180" fill="url(#s-sky)"/>
  <circle cx="214" cy="66" r="64" fill="url(#s-moon)"/>
  <path fill="#ffeec4" d="M226 32 A36 36 0 1 0 248 84 A30 30 0 1 1 226 32Z"/>
  <g stroke="#cfc4f4" stroke-width=".8" opacity=".6"><path d="M58 0V44M112 0V26M286 0V52"/></g>
  <g fill="#ffd48a"><path class="t-tw" d="M58 44l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z"/><path class="t-tw2" d="M112 26l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/><path class="t-tw" d="M286 52l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/></g>
  <g fill="#8f84cc"><circle cx="30" cy="150" r="26"/><circle cx="66" cy="160" r="30"/><circle cx="262" cy="156" r="30"/><circle cx="300" cy="148" r="26"/></g>
  <g fill="#c4b8ea"><circle cx="10" cy="172" r="26"/><circle cx="52" cy="180" r="24"/><circle cx="286" cy="178" r="26"/><circle cx="318" cy="170" r="24"/></g>
  <path class="t-ribbon" d="M96 176 L146 150 L122 138 L172 112 L154 102 L190 84" fill="none" stroke="#ffcf7a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="78" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  jasmine: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="j-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb8c0"/><stop offset=".62" stop-color="#ffe2c0"/><stop offset=".63" stop-color="#8fbcae"/><stop offset="1" stop-color="#4f8a80"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#j-sky)"/>
  <circle class="t-rise" cx="196" cy="62" r="15" fill="#fff4dc"/>
  <path fill="#a9c0ba" d="M0 96 C40 50 70 60 104 92 C140 48 176 58 214 96 C250 60 290 62 320 88 V113 H0Z"/>
  <path fill="#6f9890" opacity=".85" d="M0 112 C30 78 60 88 92 112 C200 92 262 78 320 106 V114 H0Z"/>
  <g><path fill="#f4f1e6" d="M18 88h58v34H18zM250 84h56v38h-56z"/><path fill="#46525a" d="M10 90 Q26 84 32 70 H62 Q68 84 84 90ZM242 86 Q258 80 264 66 H292 Q298 80 314 86Z"/><path fill="#8a4a38" d="M42 102h11v20H42zM272 100h11v22h-11z"/></g>
  <path fill="none" stroke="#f4f1e6" stroke-width="9" d="M124 128 A38 38 0 1 1 196 128"/><path fill="none" stroke="#46525a" stroke-width="2.5" d="M130 126 A32 32 0 1 1 190 126"/>
  <g fill="#fff"><g class="t-sway"><circle cx="30" cy="150" r="5"/><circle cx="38" cy="145" r="5"/><circle cx="40" cy="154" r="5"/><circle cx="58" cy="164" r="5"/><circle cx="66" cy="158" r="5"/></g><g class="t-sway2"><circle cx="276" cy="150" r="5"/><circle cx="284" cy="145" r="5"/><circle cx="288" cy="154" r="5"/><circle cx="258" cy="166" r="5"/></g></g>
  <path class="t-ribbon" d="M100 176 L152 154 L130 142 L176 124 L158 116" fill="none" stroke="#e2583c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="153" y="111" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  sleighbell: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="b-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a56a0"/><stop offset=".6" stop-color="#ffc09a"/><stop offset="1" stop-color="#ffd9b8"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#b-sky)"/>
  <circle cx="226" cy="84" r="13" fill="#fff0d0"/>
  <path fill="#9a92c0" d="M0 116 L46 56 L78 92 L120 40 L170 100 L212 66 L262 108 L300 70 L320 90 V130 H0Z"/>
  <path fill="#fff" opacity=".85" d="M46 56 L58 70 L48 74 L36 70ZM120 40 L136 60 L122 66 L106 60ZM212 66 L224 77 L212 82 L202 76ZM300 70 L310 80 L300 84 L292 79Z"/>
  <path fill="#e6ebff" d="M0 122 C60 104 120 128 180 114 C240 102 290 116 320 110 V180 H0Z"/>
  <g fill="#23483f"><path d="M34 82 L52 112 H16ZM34 98 L58 134 H10ZM290 78 L308 108 H272ZM290 94 L314 132 H266Z"/></g><g fill="#fff"><path d="M34 82 L42 95 H26ZM34 100 L43 112 H25ZM290 78 L298 91 H282ZM290 96 L299 108 H281Z"/></g>
  <path fill="#8a5038" d="M218 116h42v24h-42z"/><path fill="#fff" d="M212 118 L239 98 L266 118Z"/><rect class="t-tw" x="226" y="122" width="9" height="10" fill="#ffd27a"/><rect class="t-tw" x="243" y="122" width="9" height="10" fill="#ffd27a"/>
  <path class="t-ribbon" d="M96 176 L148 154 L124 142 L170 124 L154 116" fill="none" stroke="#ff5a4a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="149" y="111" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
};
