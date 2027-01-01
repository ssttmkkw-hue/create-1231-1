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
  ode: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="o-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a8ad0"/><stop offset=".6" stop-color="#ffe6b8"/><stop offset="1" stop-color="#fff2d0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#o-sky)"/>
  <circle class="t-rise" cx="150" cy="104" r="26" fill="#fff6d8"/>
  <path fill="#a8d08a" d="M0 112 C60 86 120 104 180 96 C240 88 290 100 320 94 V180 H0Z"/>
  <path fill="#7cba62" d="M0 132 C70 112 150 136 220 122 C270 112 300 124 320 120 V180 H0Z"/>
  <g transform="translate(250 92)"><path fill="#f6ead8" d="M-12 40 L-8 0 H8 L12 40Z"/><path fill="#c8604a" d="M-11 0 L0 -14 L11 0Z"/><g class="t-spin"><path fill="#fff6e0" d="M-2 -30h4v60h-4zM-30 -2h60v4h-60z"/></g></g>
  <g fill="#4f9a5c"><circle cx="40" cy="112" r="16"/><circle cx="58" cy="104" r="11"/><rect x="38" y="122" width="4" height="16" fill="#8a6444"/><circle cx="296" cy="128" r="13"/></g>
  <g class="t-sway" fill="#f0d070"><path d="M92 170l3-18 3 18zM104 172l3-20 3 20zM116 170l3-17 3 17zM196 172l3-19 3 19zM208 170l3-17 3 17z"/></g>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#ff8a5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  farewell: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3a78"/><stop offset=".55" stop-color="#e0806a"/><stop offset="1" stop-color="#ffd0a0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#f-sky)"/>
  <circle class="t-rise" cx="118" cy="98" r="22" fill="#ffd890"/>
  <path fill="#8a6078" d="M0 110 L50 76 L96 104 L150 70 L210 106 L262 80 L320 104 V180 H0Z"/>
  <path fill="#b08a5a" d="M0 128 C80 112 160 132 240 120 C280 114 300 120 320 118 V180 H0Z"/>
  <g transform="translate(236 74)"><path fill="#3e4c4c" d="M-40 22 Q-16 16 0 -10 Q16 16 40 22Z"/><g fill="#b04a3a"><rect x="-26" y="22" width="5" height="34"/><rect x="-3" y="22" width="5" height="34"/><rect x="21" y="22" width="5" height="34"/></g><rect x="-34" y="56" width="68" height="6" fill="#e0d0b8"/></g>
  <g fill="#6a8a58"><path class="t-sway" d="M40 140 Q30 96 44 70 Q58 96 48 140Z"/><path class="t-sway2" d="M70 146 Q62 112 73 92 Q84 112 76 146Z"/></g>
  <path class="t-ribbon" d="M96 176 L150 154 L128 142 L176 122 L158 114 L196 98" fill="none" stroke="#ffb050" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="191" y="92" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  elise: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="l-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e0b24"/><stop offset=".7" stop-color="#3a2c5c"/><stop offset="1" stop-color="#6a4c80"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#l-sky)"/>
  <g fill="#fff"><circle class="t-tw" cx="44" cy="26" r="1.3"/><circle class="t-tw2" cx="120" cy="16" r="1"/><circle class="t-tw" cx="270" cy="30" r="1.3"/><circle class="t-tw2" cx="200" cy="40" r="1"/></g>
  <path fill="#2a2440" d="M0 120 H320 V180 H0Z"/><g fill="#3a3258"><path d="M0 120h40l-10 20h-30zM80 120h40l-6 20h-40zM160 120h40v20h-40zM240 120h40l8 20h-40z"/></g>
  <g fill="#e8e0f0"><rect x="30" y="50" width="10" height="72"/><rect x="26" y="46" width="18" height="6"/><rect x="282" y="50" width="10" height="72"/><rect x="278" y="46" width="18" height="6"/></g>
  <circle class="t-tw" cx="35" cy="40" r="6" fill="#ffd890"/><circle class="t-tw2" cx="287" cy="40" r="6" fill="#ffd890"/>
  <g transform="translate(232 96)"><rect x="-34" y="0" width="68" height="26" rx="3" fill="#7a3a34"/><rect x="-36" y="-3" width="72" height="5" fill="#c9a25e"/><g class="t-pulse"><rect x="-26" y="-16" width="52" height="12" rx="6" fill="#e8c070"/></g><path fill="#8a443c" d="M-36 -3 L-30 -34 H42 L36 -3Z" opacity=".9"/></g>
  <g><rect x="60" y="140" width="60" height="16" fill="#fff"/><path stroke="#bbb" d="M72 140v16M84 140v16M96 140v16M108 140v16"/><path fill="#20182c" d="M68 140h7v9h-7zM80 140h7v9h-7zM104 140h7v9h-7z"/></g>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#ffc850" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  mountain: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="m-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#08070f"/><stop offset=".7" stop-color="#1c1836"/><stop offset="1" stop-color="#3a3062"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#m-sky)"/>
  <g fill="#14121f"><path d="M0 0 H320 V22 L300 40 L284 20 L262 52 L240 18 L214 44 L190 16 L160 60 L132 20 L104 46 L80 18 L52 50 L30 22 L12 38 L0 24Z"/></g>
  <path fill="#262338" d="M0 124 H320 V180 H0Z"/>
  <g fill="#5a5474"><path d="M20 126 L30 70 L42 126Z"/><path d="M276 126 L288 62 L302 126Z"/><path d="M54 126 L60 96 L68 126Z"/></g>
  <g transform="translate(236 96)"><path fill="#b8a8ff" d="M-8 30 L-5 -34 L5 -34 L8 30Z"/><path fill="#8af0e0" d="M8 30 L16 -8 L24 -6 L22 30Z"/><path fill="#d8c8ff" d="M-24 30 L-20 -2 L-12 -4 L-8 30Z"/><circle class="t-tw" cx="0" cy="-40" r="5" fill="#f0e8ff"/></g>
  <g><rect x="88" y="128" width="3" height="10" fill="#d8d0c0"/><path class="t-tw" fill="#6af0d0" d="M80 130 A10 8 0 0 1 100 130Z"/><rect x="116" y="136" width="3" height="8" fill="#d8d0c0"/><path class="t-tw2" fill="#c0a0ff" d="M110 138 A8 6 0 0 1 126 138Z"/></g>
  <path d="M146 152 L200 128" fill="none" stroke="#d6d0e4" stroke-width="3.5" stroke-linecap="round" opacity=".45"/>
  <path class="t-ribbon" d="M96 176 L146 152 L124 140 L172 116 L154 106 L190 88" fill="none" stroke="#6af0d0" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="185" y="82" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
  bazaar: `
<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" class="thumb">
  <defs><linearGradient id="z-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a86d8"/><stop offset=".6" stop-color="#bcd8ec"/><stop offset="1" stop-color="#f0d8b0"/></linearGradient></defs>
  <rect width="320" height="180" fill="url(#z-sky)"/>
  <circle class="t-rise" cx="70" cy="44" r="16" fill="#fff0c0"/>
  <path fill="#d8b47c" d="M0 112 C60 100 120 116 180 106 C240 98 280 108 320 104 V180 H0Z"/>
  <g transform="translate(250 70)"><rect x="-26" y="10" width="8" height="46" fill="#e8d4b0"/><rect x="18" y="10" width="8" height="46" fill="#e8d4b0"/><rect x="-30" y="4" width="60" height="8" fill="#e8d4b0"/><path fill="#3a8ab8" d="M-14 4 A14 14 0 0 1 14 4Z"/><rect x="-1" y="-18" width="2" height="8" fill="#e8b84a"/></g>
  <g transform="translate(48 96)"><rect x="-2" y="0" width="4" height="40" fill="#9a7a54"/><g class="t-sway" fill="#4f9a5c"><path d="M0 0 Q-22 -10 -30 4 Q-14 -2 0 2Z"/><path d="M0 0 Q22 -10 30 4 Q14 -2 0 2Z"/><path d="M0 0 Q-8 -22 -20 -18 Q-8 -12 0 2Z"/><path d="M0 0 Q8 -22 20 -18 Q8 -12 0 2Z"/></g></g>
  <g transform="translate(120 108)"><path fill="#d8423c" d="M0 0 H56 L50 14 H-6Z"/><path fill="#f6ecd8" d="M8 0 h8 l-6 14 h-8zM24 0 h8 l-6 14 h-8zM40 0 h8 l-6 14 h-8z"/><rect x="-5" y="14" width="2" height="22" fill="#8a6444"/><rect x="48" y="14" width="2" height="22" fill="#8a6444"/></g>
  <path class="t-ribbon" d="M96 176 L150 154 L128 142 L176 122 L158 114 L196 98" fill="none" stroke="#e84a5a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
  <rect class="t-pulse" x="191" y="92" width="10" height="10" rx="2" fill="#fff"/>
</svg>`,
};
