import type { IllustrationId } from './catalog';

/* Crisp handcrafted SVG stationery illustrations shared between the live React UI
   and the downloadable single-file HTML catalog. */
export const PRODUCT_SVG_MARKUP: Record<IllustrationId, string> = {
  spiral_notebook: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="44" y="16" width="96" height="104" rx="8" fill="#EFE7D8"/>
      <rect x="40" y="12" width="96" height="104" rx="8" fill="#14233C"/>
      <rect x="50" y="12" width="86" height="104" rx="6" fill="#1B3154"/>
      <rect x="64" y="34" width="56" height="28" rx="3" fill="#FAF7F2" stroke="#B88A3E" stroke-width="1.5"/>
      <line x1="72" y1="45" x2="112" y2="45" stroke="#14233C" stroke-width="2" stroke-linecap="round"/>
      <line x1="78" y1="53" x2="106" y2="53" stroke="#B88A3E" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="40" cy="26" r="3" fill="#FAF7F2"/>
      <circle cx="40" cy="40" r="3" fill="#FAF7F2"/>
      <circle cx="40" cy="54" r="3" fill="#FAF7F2"/>
      <circle cx="40" cy="68" r="3" fill="#FAF7F2"/>
      <circle cx="40" cy="82" r="3" fill="#FAF7F2"/>
      <circle cx="40" cy="96" r="3" fill="#FAF7F2"/>
      <path d="M33 26C33 23.8 35.5 22 39 22M33 40C33 37.8 35.5 36 39 36M33 54C33 51.8 35.5 50 39 50M33 68C33 65.8 35.5 64 39 64M33 82C33 79.8 35.5 78 39 78M33 96C33 93.8 35.5 92 39 92" stroke="#B88A3E" stroke-width="2.4" stroke-linecap="round"/>
    </svg>
  `,
  school_copybooks: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="34" y="28" width="84" height="90" rx="6" fill="#C99D4E"/>
      <rect x="46" y="21" width="84" height="90" rx="6" fill="#1E355B"/>
      <rect x="58" y="14" width="84" height="90" rx="6" fill="#14233C"/>
      <rect x="58" y="14" width="12" height="90" rx="3" fill="#B88A3E"/>
      <rect x="82" y="34" width="46" height="24" rx="3" fill="#FAF7F2"/>
      <line x1="89" y1="43" x2="121" y2="43" stroke="#14233C" stroke-width="2" stroke-linecap="round"/>
      <line x1="94" y1="50" x2="116" y2="50" stroke="#526075" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="82" y1="74" x2="128" y2="74" stroke="#FAF7F2" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round"/>
      <line x1="82" y1="84" x2="118" y2="84" stroke="#FAF7F2" stroke-opacity="0.35" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `,
  leather_journal: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="50" y="14" width="84" height="106" rx="7" fill="#14233C"/>
      <rect x="50" y="14" width="14" height="106" rx="4" fill="#0D182B"/>
      <rect x="128" y="18" width="8" height="98" rx="2" fill="#EFE7D8"/>
      <line x1="115" y1="14" x2="115" y2="120" stroke="#B88A3E" stroke-width="3"/>
      <path d="M98 118V128L104 123L110 128V118" fill="#B88A3E"/>
      <rect x="74" y="42" width="32" height="32" rx="4" stroke="#B88A3E" stroke-width="1.5"/>
      <path d="M90 50L95 58L90 66L85 58L90 50Z" fill="#B88A3E"/>
    </svg>
  `,
  ballpoint_pack: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="rotate(-12 62 70)">
        <rect x="52" y="22" width="12" height="78" rx="3" fill="#14233C"/>
        <path d="M52 100L58 116L64 100H52Z" fill="#EFE7D8"/>
        <path d="M56.5 112L58 116L59.5 112H56.5Z" fill="#14233C"/>
        <rect x="52" y="22" width="12" height="16" rx="2" fill="#B88A3E"/>
        <rect x="64" y="26" width="3" height="24" rx="1.5" fill="#B88A3E"/>
      </g>
      <g transform="rotate(0 90 68)">
        <rect x="84" y="20" width="12" height="78" rx="3" fill="#1E3A66"/>
        <path d="M84 98L90 114L96 98H84Z" fill="#EFE7D8"/>
        <path d="M88.5 110L90 114L91.5 110H88.5Z" fill="#14233C"/>
        <rect x="84" y="20" width="12" height="16" rx="2" fill="#B88A3E"/>
        <rect x="96" y="24" width="3" height="24" rx="1.5" fill="#B88A3E"/>
      </g>
      <g transform="rotate(12 118 70)">
        <rect x="114" y="22" width="12" height="78" rx="3" fill="#14233C"/>
        <path d="M114 100L120 116L126 100H114Z" fill="#EFE7D8"/>
        <path d="M118.5 112L120 116L121.5 112H118.5Z" fill="#14233C"/>
        <rect x="114" y="22" width="12" height="16" rx="2" fill="#B88A3E"/>
        <rect x="126" y="26" width="3" height="24" rx="1.5" fill="#B88A3E"/>
      </g>
    </svg>
  `,
  pastel_highlighters: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="40" y="34" width="20" height="78" rx="4" fill="#E8C97E"/>
      <rect x="40" y="22" width="20" height="16" rx="2" fill="#14233C"/>
      <path d="M44 22L46 14L56 17V22H44Z" fill="#E8C97E"/>

      <rect x="68" y="34" width="20" height="78" rx="4" fill="#9EC1B0"/>
      <rect x="68" y="22" width="20" height="16" rx="2" fill="#14233C"/>
      <path d="M72 22L74 14L84 17V22H72Z" fill="#9EC1B0"/>

      <rect x="96" y="34" width="20" height="78" rx="4" fill="#A6BDD8"/>
      <rect x="96" y="22" width="20" height="16" rx="2" fill="#14233C"/>
      <path d="M100 22L102 14L112 17V22H100Z" fill="#A6BDD8"/>

      <rect x="124" y="34" width="20" height="78" rx="4" fill="#DFB2A6"/>
      <rect x="124" y="22" width="20" height="16" rx="2" fill="#14233C"/>
      <path d="M128 22L130 14L140 17V22H128Z" fill="#DFB2A6"/>
    </svg>
  `,
  mechanical_pencil: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <g transform="rotate(35 90 68)">
        <rect x="83" y="18" width="14" height="76" rx="2" fill="#14233C"/>
        <rect x="83" y="72" width="14" height="22" fill="#B88A3E"/>
        <line x1="83" y1="77" x2="97" y2="77" stroke="#14233C" stroke-width="1.2"/>
        <line x1="83" y1="82" x2="97" y2="82" stroke="#14233C" stroke-width="1.2"/>
        <line x1="83" y1="87" x2="97" y2="87" stroke="#14233C" stroke-width="1.2"/>
        <path d="M83 94L90 112L97 94H83Z" fill="#D8CFC0"/>
        <line x1="90" y1="112" x2="90" y2="119" stroke="#14233C" stroke-width="2" stroke-linecap="round"/>
        <rect x="85" y="11" width="10" height="7" rx="1.5" fill="#B88A3E"/>
        <rect x="97" y="24" width="3" height="24" rx="1.5" fill="#B88A3E"/>
      </g>
      <rect x="34" y="82" width="18" height="36" rx="3" fill="#FAF7F2" stroke="#14233C" stroke-width="2"/>
      <rect x="34" y="82" width="18" height="10" rx="2" fill="#B88A3E"/>
      <line x1="39" y1="100" x2="47" y2="100" stroke="#14233C" stroke-width="1.8" stroke-linecap="round"/>
      <line x1="39" y1="107" x2="47" y2="107" stroke="#526075" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `,
  geometry_set: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="26" y="88" width="128" height="24" rx="4" fill="#EFE7D8" stroke="#14233C" stroke-width="2"/>
      <path d="M38 88V96M50 88V94M62 88V96M74 88V94M86 88V96M98 88V94M110 88V96M122 88V94M134 88V96M146 88V94" stroke="#14233C" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M40 78L94 24V78H40Z" fill="#B88A3E" fill-opacity="0.22" stroke="#B88A3E" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M62 68L82 48V68H62Z" fill="#FAF7F2" stroke="#B88A3E" stroke-width="1.5" stroke-linejoin="round"/>
      <circle cx="122" cy="30" r="6" fill="#14233C"/>
      <rect x="119" y="18" width="6" height="8" rx="2" fill="#B88A3E"/>
      <path d="M119 35L102 82M125 35L142 82" stroke="#14233C" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M108 62H136" stroke="#B88A3E" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `,
  school_backpack: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M74 28C74 18 106 18 106 28" stroke="#14233C" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="48" y="28" width="84" height="90" rx="24" fill="#14233C"/>
      <path d="M48 64C48 48 60 38 90 38C120 38 132 48 132 64" stroke="#B88A3E" stroke-width="2" stroke-dasharray="4 3"/>
      <rect x="58" y="66" width="64" height="42" rx="12" fill="#1E355B" stroke="#B88A3E" stroke-width="1.5"/>
      <line x1="68" y1="78" x2="112" y2="78" stroke="#B88A3E" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="85" y="75" width="10" height="6" rx="2" fill="#FAF7F2"/>
      <rect x="82" y="47" width="16" height="10" rx="2" fill="#B88A3E"/>
    </svg>
  `,
  canvas_pencil_case: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="30" y="44" width="120" height="58" rx="14" fill="#14233C"/>
      <rect x="30" y="72" width="120" height="30" rx="12" fill="#1E355B"/>
      <line x1="40" y1="54" x2="140" y2="54" stroke="#B88A3E" stroke-width="3" stroke-linecap="round"/>
      <rect x="128" y="49" width="14" height="10" rx="3" fill="#B88A3E"/>
      <circle cx="148" cy="54" r="5" fill="#FAF7F2" stroke="#B88A3E" stroke-width="2"/>
      <rect x="66" y="79" width="48" height="14" rx="3" fill="#FAF7F2"/>
      <line x1="76" y1="86" x2="104" y2="86" stroke="#14233C" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `,
  colored_pencils: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="32" y="48" width="116" height="68" rx="6" fill="#14233C"/>
      <rect x="38" y="54" width="104" height="56" rx="3" fill="#EFE7D8"/>
      <g>
        <path d="M46 48L51 24L56 48H46Z" fill="#FAF7F2"/>
        <path d="M49.5 31L51 24L52.5 31H49.5Z" fill="#C94A38"/>
        <rect x="46" y="48" width="10" height="56" fill="#C94A38"/>

        <path d="M62 48L67 24L72 48H62Z" fill="#FAF7F2"/>
        <path d="M65.5 31L67 24L68.5 31H65.5Z" fill="#D99B26"/>
        <rect x="62" y="48" width="10" height="56" fill="#D99B26"/>

        <path d="M78 48L83 24L88 48H78Z" fill="#FAF7F2"/>
        <path d="M81.5 31L83 24L84.5 31H81.5Z" fill="#2F7D5B"/>
        <rect x="78" y="48" width="10" height="56" fill="#2F7D5B"/>

        <path d="M94 48L99 24L104 48H94Z" fill="#FAF7F2"/>
        <path d="M97.5 31L99 24L100.5 31H97.5Z" fill="#245B9E"/>
        <rect x="94" y="48" width="10" height="56" fill="#245B9E"/>

        <path d="M110 48L115 24L120 48H110Z" fill="#FAF7F2"/>
        <path d="M113.5 31L115 24L116.5 31H113.5Z" fill="#7D4E9D"/>
        <rect x="110" y="48" width="10" height="56" fill="#7D4E9D"/>

        <path d="M126 48L131 24L136 48H126Z" fill="#FAF7F2"/>
        <path d="M129.5 31L131 24L132.5 31H129.5Z" fill="#B88A3E"/>
        <rect x="126" y="48" width="10" height="56" fill="#B88A3E"/>
      </g>
      <rect x="32" y="76" width="116" height="40" rx="5" fill="#14233C"/>
      <rect x="62" y="88" width="56" height="16" rx="2" fill="#B88A3E"/>
    </svg>
  `,
  sketchbook_pad: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="44" y="16" width="92" height="104" rx="5" fill="#FFFFFF" stroke="#14233C" stroke-width="2"/>
      <rect x="44" y="16" width="92" height="20" rx="4" fill="#14233C"/>
      <line x1="56" y1="26" x2="124" y2="26" stroke="#B88A3E" stroke-width="2" stroke-linecap="round"/>
      <path d="M62 88C74 68 88 54 102 74C110 85 118 76 124 64" stroke="#B88A3E" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="76" cy="56" r="7" stroke="#14233C" stroke-width="2"/>
      <line x1="60" y1="102" x2="120" y2="102" stroke="#E4DDD0" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `,
  watercolor_palette: `
    <svg viewBox="0 0 180 135" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="30" y="34" width="120" height="72" rx="10" fill="#14233C"/>
      <rect x="38" y="42" width="104" height="56" rx="6" fill="#FAF7F2"/>
      <circle cx="56" cy="58" r="9" fill="#C94A38"/>
      <circle cx="79" cy="58" r="9" fill="#D99B26"/>
      <circle cx="102" cy="58" r="9" fill="#2F7D5B"/>
      <circle cx="125" cy="58" r="9" fill="#245B9E"/>
      <circle cx="56" cy="82" r="9" fill="#7D4E9D"/>
      <circle cx="79" cy="82" r="9" fill="#E07A3D"/>
      <circle cx="102" cy="82" r="9" fill="#3D8D9E"/>
      <circle cx="125" cy="82" r="9" fill="#14233C"/>
      <g transform="rotate(-12 90 22)">
        <rect x="34" y="18" width="90" height="7" rx="3.5" fill="#B88A3E"/>
        <rect x="122" y="17.5" width="12" height="8" rx="1" fill="#D8CFC0"/>
        <path d="M134 18C144 17 150 21.5 150 21.5C150 21.5 144 26 134 25V18Z" fill="#14233C"/>
      </g>
    </svg>
  `,
};
