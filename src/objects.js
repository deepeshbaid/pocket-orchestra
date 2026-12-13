// Screen-printed desk objects drawn directly in SVG.
const art = [
  `<path d="M106 48C156 34 151 92 106 89L104 76C130 80 134 54 106 62Z" fill="#ffecd0"/>
<path d="M36 39H112L107 95Q75 121 43 97Z" fill="#fff4df"/>
<path d="M44 94Q64 103 73 97L71 49 39 41Z" fill="#ffbd95" stroke="none"/>
<ellipse cx="74" cy="40" rx="38" ry="12" fill="#fff1d4"/>
<ellipse cx="74" cy="42" rx="30" ry="7" fill="#29232b"/>
<path d="M61 67L66 86M76 65L81 84M91 63L96 82M66 22q-8-5 0-13M83 23q-7-7 1-16"/>`,
  `<g transform="rotate(-13 80 60)"><path fill="#28232f" d="M32 26L107 16L132 91L50 107L32 99Z"/>
<path fill="#fff8e4" d="M41 87L123 74L126 90L48 102Z"/>
<path fill="#eee3ff" d="M26 23L108 11L127 77L44 92Z"/>
<path d="M38 22L55 90M51 31L98 23L104 44L57 51Z" fill="#c2a0fb"/>
<path d="M63 38L93 33M65 61L102 54M68 70L95 65"/>
<path fill="#ff884e" d="M103 83L111 81L117 106L111 102L107 108Z"/></g>`,
  `<path fill="#fff8de" d="M56 55l16 5-15 51-16-5 3-12 7 1 2-8-6-3Z"/>
<circle cx="65" cy="53" r="20" fill="#fff4da"/><circle cx="65" cy="48" r="7" fill="#ffe094"/>
<g transform="rotate(-44 94 51)"><path fill="#fff6de" d="M87 56H102V111L95 116L87 110V101L94 99V88L87 86Z"/>
<rect x="74" y="34" width="41" height="35" rx="9" fill="#ff905d"/><circle cx="95" cy="47" r="6" fill="#ffdd74"/></g>
<path d="M64 46C38 -5 127 -2 97 48M125 20h16M120 10l6-7M131 31l6 4"/>`,
  `<path d="M67 20L63 37Q43 46 45 64L49 103Q79 118 113 103V59Q112 45 94 36L92 20Z" fill="#e0fff1"/>
<path d="M47 62L111 59L113 96L49 96Z" fill="#43a694"/>
<path d="M59 61V96M100 61V96M59 46L57 53M96 103H66"/>
<rect x="63" y="8" width="33" height="18" rx="4" fill="#f7f4dd"/>
<path d="M72 12v8M81 12v8M88 12v8"/>
<path fill="#ffed9f" d="M82 61L69 80H79L77 94L93 73H83Z"/>`,
  `<path d="M79 76V39M80 65Q79 50 110 38M78 63Q63 41 44 37"/>
<path d="M80 49Q52 29 81 5Q105 33 80 49Z" fill="#f5f6d6"/>
<path d="M65 51Q36 64 24 25Q65 19 65 51ZM94 48Q96 12 135 17Q129 55 94 48Z" fill="#5ad8a4"/>
<path d="M109 38L120 30M48 42L38 35M81 38V24"/>
<path d="M44 70L114 70L106 107Q79 115 53 107Z" fill="#fa844e"/>
<rect x="39" y="60" width="80" height="15" rx="6" fill="#fff2d6"/>
<path d="M60 86L69 97 79 86 90 97 100 86"/>`,
  `<path fill="#ffdf58" d="M68 91L72 46H89L94 91Q115 92 118 107H43Q48 92 68 91Z"/>
<circle cx="81" cy="54" r="16" fill="#fffce6"/>
<path fill="#fff7df" d="M36 49Q40 7 80 7T124 49Z"/>
<path d="M48 39Q53 24 65 22M102 50V74"/>
<circle cx="102" cy="75" r="5" fill="#2c2535"/>
<path d="M24 61l-10 6M38 74l-7 11M130 63l11 7M118 76l6 11"/>`,
];
export const illustration = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 160 124" stroke="#25202b" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"><ellipse cx="80" cy="109" rx="54" ry="7" fill="#251e30" opacity=".19" stroke="none"/>' +
  art[i] +
  "</svg>";
