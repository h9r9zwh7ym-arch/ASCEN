// ================= INTERFACE : coquille =================
const TABS = [
  { id:"today",    n:"Aujourd'hui", icon:"rings" },
  { id:"history",  n:"Historique",  icon:"clock", bar:false }, // pas de bouton : « Toutes les séances », ouvert depuis Progrès
  { id:"progress", n:"Progrès",     icon:"chart" },
  { id:"profil",   n:"Profil",      icon:"user" },
];

const ICONS = {
  rings:'<g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.2"/></g>',
  heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" fill="currentColor"/>',
  leaf:'<path d="M19.8 4.2C10.2 4.2 5 8.8 5 15c0 1.7.5 3.1 1.2 4.2 1-4.1 4-7.6 8.4-9.7-3.7 2.7-6.1 6.2-6.9 10C17.2 20.4 20.4 13 19.8 4.2Z" fill="currentColor"/>',
  lock:'<rect x="6" y="10.5" width="12" height="9.5" rx="2.2" fill="currentColor"/><path d="M8.6 10.5V8a3.4 3.4 0 0 1 6.8 0v2.5" stroke="currentColor" stroke-width="2" fill="none"/>',
  bolt:'<path d="M13.2 2.8 5.5 13.3h5.6l-.9 7.9 7.9-10.8h-5.7Z" fill="currentColor"/>',
  target:'<circle cx="12" cy="12" r="8" stroke="currentColor" stroke-width="1.9" fill="none"/><circle cx="12" cy="12" r="4.2" stroke="currentColor" stroke-width="1.9" fill="none"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  warn:'<path d="M12 4 21 19.5H3Z" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linejoin="round"/><path d="M12 10v4.2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16.9" r="1.1" fill="currentColor"/>',
  ban:'<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6.4 6.4 17.6 17.6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  star:'<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8Z" fill="currentColor"/>',
  sparkle:'<path d="m10 3.5 1.7 4.6 4.6 1.7-4.6 1.7L10 16.1l-1.7-4.6-4.6-1.7 4.6-1.7Z" fill="currentColor"/><path d="m17.5 13 .8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8Z" fill="currentColor"/>',
  home:'<path d="M3 11.5 12 4l9 7.5" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M5.5 10v9a1 1 0 0 0 1 1H10v-6h4v6h3.5a1 1 0 0 0 1-1v-9" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
  clock:'<circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 7.5V12l3.2 2" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  chart:'<path d="M4 20V10M12 20V4M20 20v-7" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  trendUp:'<path d="m4 17 5.2-5.2 3.4 3.4L20 7.8M14.6 7.8H20v5.4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  user:'<circle cx="12" cy="8" r="3.6" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M4.5 20c1.4-4 4-6 7.5-6s6.1 2 7.5 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  check:'<path d="M5 13l4.5 4.5L19 8" stroke="currentColor" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  chev:'<path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  chevL:'<path d="M15 4.5 7.5 12l7.5 7.5" stroke="currentColor" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  close:'<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  plus:'<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  trophy:'<path d="M7 4h10v5a5 5 0 0 1-10 0V4Z" stroke="currentColor" stroke-width="1.7" fill="none"/><path d="M7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round"/><path d="M12 14v3M9 20h6M9.5 17h5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>',
  flame:'<path d="M12 3s4 3.5 4 7.5a4 4 0 1 1-8 0c0-1 .4-1.8 1-2.5-.1 1 .3 1.6.9 1.9C9.6 7 10.5 5 12 3Z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
  edit:'<path d="M4 20l.9-3.6L16.4 5 19 7.6 7.6 19 4 20Z" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linejoin="round"/>',
  timer:'<circle cx="12" cy="13" r="7.5" stroke="currentColor" stroke-width="1.8" fill="none"/><path d="M12 9.5V13l2.5 1.5M9.5 2.5h5M12 2.5v2.6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  undo:'<path d="M9 14 4 9l5-5" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" stroke-width="1.9" fill="none" stroke-linecap="round"/>',
  swap:'<path d="M6 8h11l-3-3M18 16H7l3 3" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  play:'<path d="M8 5.5v13l10.5-6.5L8 5.5Z" fill="currentColor"/>',
  bookmark:'<path d="M7 4h10v16l-5-3.6L7 20V4Z" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
  list:'<path d="M9 6.5h11M9 12h11M9 17.5h11M4.6 6.5h.01M4.6 12h.01M4.6 17.5h.01" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  repeat:'<path d="M17 3l3 3-3 3M20 6H8a4 4 0 0 0-4 4v1M7 21l-3-3 3-3M4 18h12a4 4 0 0 0 4-4v-1" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  search:'<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="1.9" fill="none"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>',
  trash:'<path d="M5 7h14M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M7 7l1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
};

// ---------- icônes façon Réglages d'iOS : glyphe blanc sur pastille colorée ----------
const IOS_COL = { orange:"#F2622F", red:"#FF3B30", yellow:"#FFCC00", green:"#34C759", mint:"#00C7BE", teal:"#30B0C7", blue:"#007AFF", indigo:"#5856D6", purple:"#AF52DE", pink:"#FF2D55", gray:"#8E8E93", brown:"#A2845E" };
const S_ = 'stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const GLYPHS = {
  dumbbell:`<path d="M6.5 7.5v9M17.5 7.5v9M3.8 10v4M20.2 10v4M6.5 12h11" ${S_} stroke-width="2.4"/>`,
  flame:'<path d="M12 21c-3.4 0-6-2.5-6-5.9 0-3.4 2.4-5.3 3.6-7.8.3 1.7 1.2 2.8 2.2 3.2.2-3 1.4-5.6 3.6-7.5-.2 3.1 3.1 5.3 3.1 9.9 0 4.9-2.6 8.1-6.5 8.1Z" fill="#fff"/>',
  star:'<path d="m12 3.3 2.7 5.4 5.9.9-4.3 4.2 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.3-4.2 5.9-.9Z" fill="#fff"/>',
  calPlan:`<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" ${S_}/><path d="M4 10.2h16M8.5 3.5v3.6M15.5 3.5v3.6" ${S_}/><path d="m9 15 2 2 4-4" ${S_}/>`,
  // ---- v2.4 : glyphes des trophées ----
  heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" fill="#fff"/>',
  anvil:'<path d="M3.5 7.5h11.5c.6 2.2 2.5 3.2 5.5 3.2v1.6h-5l-1.3 2.7h1.8v3.5H8v-3.5h1.8L8.5 12.3C5.2 12 3.5 10.2 3.5 7.5Z" fill="#fff"/>',
  trendUp:`<path d="m4 17 5.2-5.2 3.4 3.4L20 7.8" ${S_} stroke-width="2.4"/><path d="M14.6 7.8H20v5.4" ${S_} stroke-width="2.4"/>`,
  cap:`<path d="M12 5 2.5 9.4 12 13.8l9.5-4.4Z" fill="#fff"/><path d="M6.5 11.6v3.9c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-3.9M20.6 10v5" ${S_}/>`,
  plate:`<circle cx="12" cy="12" r="8" ${S_} stroke-width="2.4"/><circle cx="12" cy="12" r="3.2" ${S_}/><circle cx="12" cy="12" r=".9" fill="#fff"/>`,
  hourglass:`<path d="M6.5 3.8h11M6.5 20.2h11" ${S_}/><path d="M8 3.8c0 4.4 8 4.8 8 8.2s-8 3.8-8 8.2M16 3.8c0 4.4-8 4.8-8 8.2s8 3.8 8 8.2" ${S_}/><path d="M9.6 18.6 12 16.4l2.4 2.2Z" fill="#fff"/>`,
  compass:`<circle cx="12" cy="12" r="8.3" ${S_}/><path d="m15.8 8.2-2.4 5.2-5.2 2.4 2.4-5.2Z" fill="#fff"/>`,
  gauge:`<path d="M4.2 16.5a7.8 7.8 0 1 1 15.6 0" ${S_} stroke-width="2.4"/><path d="m12 16.2 4-5.4" ${S_} stroke-width="2.4"/><circle cx="12" cy="16.2" r="1.6" fill="#fff"/>`,
  sunrise:`<path d="M3.5 18.5h17M7 18.5a5 5 0 0 1 10 0M12 5.5v3M5.4 9.4l2 2M18.6 9.4l-2 2" ${S_}/>`,
  moon:'<path d="M15.8 4.2a8 8 0 1 0 4 13.2 6.8 6.8 0 0 1-4-13.2Z" fill="#fff"/>',
  sun:`<circle cx="12" cy="12" r="4" fill="#fff"/><path d="M12 3.2v2.2M12 18.6v2.2M3.2 12h2.2M18.6 12h2.2M5.8 5.8l1.5 1.5M16.7 16.7l1.5 1.5M5.8 18.2l1.5-1.5M16.7 7.3l1.5-1.5" ${S_}/>`,
  shield:'<path d="M12 3.2 19.5 6v5.6c0 4.6-3.2 7.9-7.5 9.3-4.3-1.4-7.5-4.7-7.5-9.3V6Z" fill="#fff"/>',
  leg:`<path d="M9.2 3.5v7.2L7.6 17c-.3 1.2.5 2.4 1.8 2.4h7" ${S_} stroke-width="2.8"/>`,
  ruler:`<path d="M4.5 19.5V4.5l15 15Z" ${S_}/><path d="M8.5 15.5h3v-3" ${S_}/><path d="M4.5 9h2M4.5 13h2" ${S_}/>`,
  gift:`<rect x="4.5" y="10.2" width="15" height="9.6" rx="1.6" ${S_}/><path d="M3.5 7h17v3.2h-17ZM12 7v12.8" ${S_}/><path d="M12 7c-1.8-3.6-5.2-3-4.2-.1M12 7c1.8-3.6 5.2-3 4.2-.1" ${S_}/>`,
  leaf:'<path d="M19.8 4.2C10.2 4.2 5 8.8 5 15c0 1.7.5 3.1 1.2 4.2 1-4.1 4-7.6 8.4-9.7-3.7 2.7-6.1 6.2-6.9 10C17.2 20.4 20.4 13 19.8 4.2Z" fill="#fff"/>',
  lock:`<rect x="6" y="10.5" width="12" height="9.5" rx="2.2" fill="#fff"/><path d="M8.6 10.5V8a3.4 3.4 0 0 1 6.8 0v2.5" ${S_} stroke-width="2.2"/>`,
  cup:`<path d="M7.5 4h9v5.6a4.5 4.5 0 0 1-9 0Z" fill="#fff"/><path d="M7.5 6H4.8c0 2.6 1.3 4.2 3.2 4.6M16.5 6h2.7c0 2.6-1.3 4.2-3.2 4.6M12 14.2v3.3M8.5 20h7M9.8 17.5h4.4" ${S_}/>`,
  phoenix:'<path d="M12 21c-3 0-5.2-2.2-5.2-5.1 0-2.2 1.3-3.6 2.6-5 .2 1.4 1 2.2 1.9 2.5-.4-2.6.6-5.2 3.2-7.4-.4 2.6 3.3 4.4 3.3 8.6 0 3.8-2.4 6.4-5.8 6.4Z" fill="#fff"/><path d="M4 9.5c1.5.3 2.6 1 3.3 2M20 9.5c-1.5.3-2.6 1-3.3 2M6 5.5c1.2.6 2 1.4 2.4 2.5M18 5.5c-1.2.6-2 1.4-2.4 2.5" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
  storage:`<ellipse cx="12" cy="6.5" rx="7" ry="2.8" ${S_}/><path d="M5 6.5v11c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8v-11M5 12c0 1.5 3.1 2.8 7 2.8s7-1.3 7-2.8" ${S_}/>`,
  bookmarkG:'<path d="M7 3.8h10a1 1 0 0 1 1 1V20l-6-4-6 4V4.8a1 1 0 0 1 1-1Z" fill="#fff"/>',
  search:`<circle cx="10.5" cy="10.5" r="5.5" ${S_}/><path d="m15 15 4.5 4.5" ${S_}/>`,
  chart:`<path d="M5 19V11M10 19V6M15 19v-5M20 19V9" ${S_} stroke-width="2.6"/>`,
  flag:`<path d="M6 20V4.5" ${S_}/><path d="M6 5h10.5l-2 3.2 2 3.3H6Z" fill="#fff"/>`,
  history:`<circle cx="12" cy="12" r="7.5" ${S_}/><path d="M12 8v4.2l2.8 1.8" ${S_}/>`,
  calendar:`<rect x="4" y="5.5" width="16" height="14.5" rx="2.5" ${S_}/><path d="M4 10.2h16M8.5 3.5v3.6M15.5 3.5v3.6" ${S_}/>`,
  stopwatch:`<circle cx="12" cy="13.5" r="7" ${S_}/><path d="M12 13.5V9.8M9.8 3h4.4M18 6.8l1.4-1.4" ${S_}/>`,
  trophy:`<path d="M8 4h8v5.2a4 4 0 0 1-8 0Z" fill="#fff"/><path d="M8 6H5.2c0 2.3 1.2 3.8 3 4M16 6h2.8c0 2.3-1.2 3.8-3 4M12 13.3v3.7M8.5 20h7" ${S_}/>`,
  mountain:'<path d="m2.8 19.5 6.6-11.2 4.1 6.6 2.6-3.6 5.1 8.2Z" fill="#fff"/>',
  postcard:`<rect x="3" y="5.5" width="18" height="13" rx="2.2" ${S_}/><path d="M12 9v6.2M6 10.5h3.4M6 13.4h2.6" ${S_} stroke-width="1.7"/><rect x="14.6" y="8.4" width="3.6" height="4.1" rx=".7" fill="#fff"/>`,
  bolt:'<path d="M13.4 2.5 5 13.6h6.1l-1.1 7.9 8.3-11.2h-6.1Z" fill="#fff"/>',
  toolbox:`<rect x="3.5" y="8.5" width="17" height="11" rx="2" ${S_}/><path d="M9 8.5V6h6v2.5M3.5 13.2h17M12 12v2.5" ${S_}/>`,
  scale:`<rect x="4.2" y="4.2" width="15.6" height="15.6" rx="4.2" ${S_}/><path d="M8.6 10a4.6 4.6 0 0 1 6.8 0" ${S_}/><path d="m12 12 1.3-2.2" ${S_}/>`,
  target:`<circle cx="12" cy="12" r="8" ${S_}/><circle cx="12" cy="12" r="4.4" ${S_}/><circle cx="12" cy="12" r="1.4" fill="#fff"/>`,
  list:`<path d="M9.5 7h10M9.5 12h10M9.5 17h10" ${S_}/><circle cx="5.2" cy="7" r="1.3" fill="#fff"/><circle cx="5.2" cy="12" r="1.3" fill="#fff"/><circle cx="5.2" cy="17" r="1.3" fill="#fff"/>`,
  plus:'<path d="M12 5.5v13M5.5 12h13" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>',
  sparkles:'<path d="m10.5 3 1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9Z" fill="#fff"/><path d="m18 13.5.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9Z" fill="#fff"/>',
  contrast:`<circle cx="12" cy="12" r="8" ${S_}/><path d="M12 4a8 8 0 0 1 0 16Z" fill="#fff"/>`,
  speaker:`<path d="M4 9.3h3.6L12 5.3v13.4l-4.4-4H4Z" fill="#fff"/><path d="M15.3 9a4.2 4.2 0 0 1 0 6M17.8 6.6a7.6 7.6 0 0 1 0 10.8" ${S_}/>`,
  tap:`<circle cx="12" cy="12" r="3" fill="#fff"/><circle cx="12" cy="12" r="7" ${S_} opacity=".55"/>`,
  trash:`<path d="M4.8 7h14.4M10 4h4M7 7l.9 12.2a1.5 1.5 0 0 0 1.5 1.3h5.2a1.5 1.5 0 0 0 1.5-1.3L17 7M10.3 10.5v6M13.7 10.5v6" ${S_}/>`,
  info:'<circle cx="12" cy="7" r="1.5" fill="#fff"/><path d="M12 10.8v7" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>',
  person:'<circle cx="12" cy="7.5" r="3.6" fill="#fff"/><path d="M4.8 20.5c.5-4.2 3.4-6.4 7.2-6.4s6.7 2.2 7.2 6.4Z" fill="#fff"/>',
  barbell:`<path d="M2.8 12h18.4M6 7.8v8.4M8.8 9.5v5M15.2 9.5v5M18 7.8v8.4" ${S_}/>`,
  kettlebell:`<path d="M8.8 9a3.2 3.2 0 0 1 6.4 0" ${S_}/><circle cx="12" cy="14.8" r="5.4" fill="#fff"/>`,
  bench:`<path d="M3.5 11h17M6 11v7.5M18 11v7.5M9 11V7.5h6V11" ${S_}/>`,
  bar:`<path d="M3 4.8h18M8.2 4.8l2.4 4.8M15.8 4.8l-2.4 4.8M12 13.2v6.3" ${S_}/><circle cx="12" cy="11.4" r="1.9" fill="#fff"/>`,
  band:`<path d="M3.5 12c2.2-6 6.3-6 8.5 0s6.3 6 8.5 0" ${S_}/>`,
  mat:`<path d="M3.5 16.5h11.5a3.2 3.2 0 0 0 0-6.4H6.5a2 2 0 0 0 0 4h8.2" ${S_}/>`,
  wrench:'<path d="M15.2 3.8a4.6 4.6 0 0 0-4.3 6.3L4.3 16.7a1.9 1.9 0 0 0 2.7 2.7l6.6-6.6a4.6 4.6 0 0 0 6.3-4.3l-2.8 2.8-2.6-.6-.6-2.6Z" fill="#fff"/>',
  medal:`<path d="M8 3.5 10.2 9M16 3.5 13.8 9" ${S_}/><circle cx="12" cy="14.5" r="5.5" fill="#fff"/>`,
  repeat:`<path d="M5 11V9.5A3.5 3.5 0 0 1 8.5 6H19m-3-3 3 3-3 3M19 13v1.5a3.5 3.5 0 0 1-3.5 3.5H5m3 3-3-3 3-3" ${S_}/>`,
  pencil:'<path d="m15.8 4.2 4 4L9 19l-5 1 1-5Z" fill="#fff"/>',
  benchIncline:`<path d="M3.5 17h10M5.5 17v3M11.5 17v3M9.5 17l7-9.5" ${S_}/>`,
  benchPress:`<path d="M3.5 14.5h11M5.5 14.5v5M12.5 14.5v5M18 4.5v15M2.5 8.5h19" ${S_}/>`,
  rack:`<path d="M6 3.5v17M18 3.5v17M3.5 20.5h17M2.5 9h19M4 7v4M20 7v4" ${S_}/>`,
  dips:`<path d="M4.5 20V9.5h5M19.5 20V9.5h-5" ${S_}/><path d="M9.5 9.5v2.5M14.5 9.5v2.5" ${S_}/>`,
  straps:`<path d="M12 3v3.5M12 6.5 7.5 16M12 6.5l4.5 9.5M5 16h5M14 16h5" ${S_}/>`,
  wheel:`<circle cx="12" cy="12" r="5.6" ${S_}/><circle cx="12" cy="12" r="1.7" fill="#fff"/><path d="M2.8 12h3.6M17.6 12h3.6" ${S_}/>`,
  rope:`<path d="M6.5 17c0-10 11-10 11 0" ${S_}/><path d="M6.5 16.5v4M17.5 16.5v4" ${S_} stroke-width="3"/>`,
  download:`<path d="M12 3.8v11M7.6 10.6 12 15l4.4-4.4M5 19.6h14" ${S_}/>`,
  restore:`<path d="M12 20.2v-11M7.6 13.4 12 9l4.4 4.4M5 4.4h14" ${S_}/>`,
  phone:`<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6" ${S_}/><path d="M12 8.6v5.6M9.2 11.4h5.6" ${S_}/>`,
};
function sfIcon(name, color, extra){
  return `<span class="sfi ${extra||""}" style="--c:${IOS_COL[color]||color}" aria-hidden="true"><svg viewBox="0 0 24 24">${GLYPHS[name]||""}</svg></span>`;
}

function icon(name){ return `<svg viewBox="0 0 24 24">${ICONS[name]||""}</svg>`; }
// état vide, comme sur iOS : grand symbole gris, titre, une ou deux lignes d'explication, une action au plus
const EMPTY_GO = `<button class="btn sm es-cta" data-a="tab" data-id="today">Commencer une séance</button>`;
function emptyHTML(ic, t, s, cta, style){
  return `<div class="empty-state"${style?` style="${style}"`:""}>${ic?`<span class="em">${sfIcon(ic,"gray","lg")}</span>`:""}<div class="es-t">${t}</div>${s?`<div class="es-s">${s}</div>`:""}${cta||""}</div>`;
}
// ---------- logotype ASCEN ----------
// Mot dessiné au trait (une seule épaisseur, bouts arrondis) ; la barre du A est relevée près du
// sommet et porte l'orange. ASCEN_MONO = ce A seul (icône d'app, petites tailles).
const ASCEN_LETTERS = "M4 52L21 12L38 52M69.66 17A10 10 0 1 0 61 32A10 10 0 1 1 52.34 47M118.55 19.79A19 19 0 1 0 118.55 44.21M160 12H132V52H160M132 32H156M171 52V12L199 52V12";
const ASCEN_BAR = "M8 20H34";
function ascenMark(cls, withBar){
  return `<svg class="ascen-mark ${cls||""}" viewBox="0 5 206 56" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="ASCEN"><path d="${ASCEN_LETTERS}"/>${withBar===false?"":`<path class="bar" d="${ASCEN_BAR}"/>`}</svg>`;
}
// petite icône alignée sur le texte (remplace les emojis dans les libellés)
function ii(name, cls){ return `<svg class="ii ${cls||""}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]||""}</svg>`; }

function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function qs(sel,root){ return (root||document).querySelector(sel); }
function qsa(sel,root){ return Array.from((root||document).querySelectorAll(sel)); }

// ---------- tabbar ----------
function buildShell(){
  qs("#app").innerHTML = TABS.map(t=>`<div class="view" id="v-${t.id}"></div>`).join("");
  if(!qs("#charttip")){ const t = document.createElement("div"); t.id = "charttip"; t.setAttribute("role","tooltip"); document.body.appendChild(t); }
  renderTabbar();
  // défilement : barre de navigation translucide et grand titre qui se replie façon iOS
  // (une seule écriture par image, uniquement des propriétés composées par le GPU)
  qsa(".view").forEach(v=>{
    let pending = false;
    v.addEventListener("scroll", ()=>{
      if(pending) return; pending = true;
      requestAnimationFrame(()=>{
        pending = false;
        const y = v.scrollTop;
        if(v.classList.contains("scrolled")!==(y>4)){ v.classList.toggle("scrolled", y>4); if(v.id==="v-"+currentTab && !statusDim) syncStatusBar(); }
        const lt = v.querySelector(".lt");
        if(lt){ const k = Math.max(0, Math.min(1, y/70)); lt.style.opacity = (1-k*0.9).toFixed(2); lt.style.transform = k ? `translateY(${(k*6).toFixed(1)}px) scale(${(1-k*0.06).toFixed(3)})` : ""; }
      });
    }, { passive:true });
  });
}

let currentTab = "today";
const TAB_ORDER = ["today","progress","history","profil"];
// Toutes les séances (« history ») vit sous l'onglet Progrès : trois onglets
const tabOf = id=>id==="history" ? "progress" : id;
// Changement d'onglet (v4.0) : comme sur iOS, immédiat et léger. L'écran d'arrivée apparaît en
// fondu court avec un petit glissement dans le sens de l'onglet ; son contenu n'est reconstruit
// que si les données ont changé, et les animations d'entrée (cartes en cascade, compteurs) ne se
// jouent qu'à la première visite. Avant : capture de toute la page (View Transitions) + cascade
// rejouée à chaque visite, ce qui donnait l'impression d'un rechargement.
const BAR_TABS = TABS.filter(t=>t.bar!==false).map(t=>t.id);
function renderTabbar(){
  const bar = qs(".tabbar"); placeDrop();
  bar.innerHTML = TABS.filter(t=>t.bar!==false).map(t=>`<button class="tabbtn" data-a="tab" data-id="${t.id}">${icon(t.icon)}<span class="tl">${t.n}</span></button>`).join("")+'<i class="tab-l" aria-hidden="true"></i>';
  qsa(".tabbtn").forEach(b=>{ const on = b.dataset.id===tabOf(currentTab); b.classList.toggle("on", on); if(on) b.setAttribute("aria-current", "page"); });
  tabDots();
}
// La goutte de la barre (.tab-l) se tient sous l'onglet ouvert (--i) et se comporte comme celle d'iOS 26 : sous le doigt
// elle se soulève et déborde un peu de la barre, elle s'étire en filant, s'écrase et tremblote en se posant, grossit ce
// qu'elle survole ; tirée au-delà d'un bout, elle entraîne la barre. Quatre ressorts, un seul état :
// p, sa place (0 à 2) ; s, son étirement ; l, sa hauteur (0 posée, 1 soulevée) ; b, le tirage de la barre en px.
const DROP_IN = .024;   // ce qu'elle mord sur la marge de 4 px aux bouts, en largeur d'onglet : elle ne sort jamais de la barre
const dropRest = p=>({ p, v:0, s:0, vs:0, l:0, vl:0, b:0, vb:0 });
function dropStep(D, to, lift, pull, held, dt){
  const h = dt/4, kp = held ? 1100 : 300, cp = held ? 56 : 25;   // posée : elle dépasse à peine, le reste est de la gelée
  for(let n = 4; n--;){
    D.v += (kp*(to-D.p)-cp*D.v)*h; D.p += D.v*h;
    D.vs += (560*(Math.min(.26, Math.abs(D.v)*.034)-D.s)-15*D.vs)*h; D.s += D.vs*h;
    D.vl += ((lift ? 620 : 300)*(lift-D.l)-(lift ? 34 : 19)*D.vl)*h; D.l += D.vl*h;
    D.vb += (420*(pull-D.b)-22*D.vb)*h; D.b += D.vb*h;
  }
}
// ce qu'on peint : la goutte, la barre, et ce que la lentille fait aux onglets. Safari ne sait pas courber l'image derrière
// un élément : ce sont l'icône et le nom eux-mêmes qui grossissent au centre, et que le bord tire, écrase et penche au passage.
function dropLook(D){
  const n = BAR_TABS.length, x = (1+.1*D.l)*(1+D.s), y = (1+.2*D.l)*(1-D.s*.6), a = Math.abs(D.b), o = DROP_IN*Math.max(0, 1-a/7), c = Math.max(x/2-o, Math.min(n-x/2+o, D.p+.5)), L = Math.max(0, D.l);
  return { drop:`translateX(${((c-.5)*100).toFixed(2)}%) scale(${x.toFixed(4)},${y.toFixed(4)})`, tr:`${(D.b*.32).toFixed(2)}px`, sc:`${(1+.01*D.l+a*.0005).toFixed(4)} ${(1+.03*D.l-a*.003).toFixed(4)}`,
    glyph:BAR_TABS.map((_, k)=>{ const u = (k+.5-c)/(x/2), side = Math.sign(u), rim = L*Math.exp(-(((Math.abs(u)-1)/.38)**2)), z = 1+.17*L*Math.max(0, 1-Math.abs(k+.5-c));
      return `translateX(${(-side*rim*6).toFixed(2)}px) skewX(${(side*rim*10).toFixed(2)}deg) scale(${(z*(1-.26*rim)).toFixed(4)},${(z*(1+.1*rim)).toFixed(4)})`; }) };
}
const dropGlyphs = bar=>qsa(".tabbtn", bar).map(b=>[qs("svg", b), qs(".tl", b)]);
// Lâchée ou envoyée vers un onglet : tout le trajet est calculé d'avance, il reste fluide pendant que l'écran se dessine.
let dropAnim = null;
const dropNow = i=>dropAnim ? { ...dropAnim.path[Math.min(dropAnim.path.length-1, Math.round((dropAnim.all[0].currentTime||0)*.06))] } : dropRest(i);
function dropStop(){ if(!dropAnim) return; const A = dropAnim; dropAnim = null; clearTimeout(A.fly); A.all.forEach(a=>a.cancel()); }
function dropGo(d, D, to){
  dropStop(); const bar = d.parentElement; bar.classList.remove("fly");
  if(reducedMotion() || !d.animate) return;
  const path = [{ ...D }]; let up = 0;
  for(let i = 1; i<=66; i++){ const far = Math.abs(to-D.p)>.3; if(far) up = i; dropStep(D, to, far ? 1 : 0, 0, false, 1/60); path.push({ ...D });
    if(!far && Math.abs(to-D.p)+Math.abs(D.s)+Math.abs(D.l)<.006 && Math.abs(D.v)+Math.abs(D.vs)+Math.abs(D.vl)<.08 && Math.abs(D.b)<.1) break; }
  if(path.length<3) return; path[path.length-1] = dropRest(to);
  const looks = path.map(dropLook), o = { duration:(path.length-1)*1000/60, easing:"linear" };
  const all = [d.animate(looks.map(k=>({ transform:k.drop })), o), bar.animate(looks.map(k=>({ translate:k.tr, scale:k.sc })), o), ...dropGlyphs(bar).flatMap((g, n)=>{ const k = looks.map(q=>({ transform:q.glyph[n] })); return g.map(e=>e.animate(k, o)); })];
  const A = dropAnim = { path, all }; all[0].onfinish = ()=>{ if(dropAnim===A) dropAnim = null; };
  if(up){ bar.classList.add("fly"); A.fly = setTimeout(()=>bar.classList.remove("fly"), up*1000/60+40); }
}
function placeDrop(){
  const bar = qs(".tabbar"), i = BAR_TABS.indexOf(tabOf(currentTab)), d = qs(".tab-l", bar), was = bar.style.getPropertyValue("--i"); if(was!=="" && +was===i) return;
  // repartir d'où elle est vraiment, avec son élan, même au milieu d'un trajet
  const D = was==="" ? null : dropNow(+was); bar.style.setProperty("--i", i); if(d && D) dropGo(d, D, i);
}
// Le doigt : un toucher simple passe par l'action « tab » ; traînée, la goutte ouvre l'onglet sur lequel on la lâche.
(function tabDrop(){
  const bar = qs(".tabbar"); if(!bar) return;
  let g = null, swallow = false;
  const drop = ()=>qs(".tab-l", bar);
  const end = ()=>{ cancelAnimationFrame(g.raf); g = null; bar.classList.remove("held", "drag"); drop().style.transform = bar.style.translate = bar.style.scale = ""; dropGlyphs(bar).flat().forEach(e=>e.style.transform = ""); };
  const paint = D=>{ const k = dropLook(D); drop().style.transform = k.drop; bar.style.translate = k.tr; bar.style.scale = k.sc; dropGlyphs(bar).forEach((g, n)=>g.forEach(e=>e.style.transform = k.glyph[n])); };
  const step = t=>{ if(!g) return;
    if(reducedMotion()) g.D = dropRest(g.i); else dropStep(g.D, g.i, 1, g.pull, true, Math.min(34, Math.max(0, t-g.t))/1000);
    g.t = t; paint(g.D); g.raf = requestAnimationFrame(step); };
  bar.addEventListener("pointerdown", e=>{
    if(e.pointerType==="mouse" && e.button || !drop() || g && e.isPrimary===false) return;
    if(g) end();
    const r = qs(".tabbtn", bar).getBoundingClientRect(), i = BAR_TABS.indexOf(tabOf(currentTab)), D = dropNow(i);
    dropStop(); bar.classList.remove("fly");
    swallow = false; g = { x:e.clientX, x0:r.left+r.width/2, w:r.width, i, D, pull:0, t:performance.now() };
    bar.classList.add("held"); paint(D); g.raf = requestAnimationFrame(step);
  });
  document.addEventListener("pointermove", e=>{
    if(!g) return;
    if(!g.on){ if(Math.abs(e.clientX-g.x)<10) return; g.on = true; bar.classList.add("drag"); }
    const n = BAR_TABS.length-1, i = (e.clientX-g.x0)/g.w; g.i = Math.max(0, Math.min(n, i));
    const over = (i-g.i)*g.w; g.pull = Math.sign(over)*14*(1-Math.exp(-Math.abs(over)/60));   // au bout, la barre résiste
  }, { passive:true });
  document.addEventListener("pointerup", ()=>{
    if(!g) return;
    const { on, i, D } = g, k = on ? Math.round(i) : BAR_TABS.indexOf(tabOf(currentTab)), id = BAR_TABS[k];
    if(on){ swallow = true; setTimeout(()=>{ swallow = false; }, 60); }
    bar.style.setProperty("--i", k); end(); dropGo(drop(), D, k);
    if(on && id!==tabOf(currentTab)) switchTab(id);
  });
  const cancel = ()=>{ if(!g) return; const D = g.D, k = BAR_TABS.indexOf(tabOf(currentTab)); end(); dropGo(drop(), D, k); };
  document.addEventListener("pointercancel", cancel); document.addEventListener("ascen:suspend", cancel);
  bar.addEventListener("click", e=>{ if(swallow){ swallow = false; e.stopPropagation(); } }, true);
})();
// un point sur l'onglet Profil : une sauvegarde est conseillée (ligne Sauvegarde)
function tabDots(){
  const b = qs('.tabbtn[data-id="profil"]'); if(!b) return;
  const on = backupDue(), d = qs(".tb-dot", b); if(on===!!d) return;
  if(on){ b.insertAdjacentHTML("beforeend", '<i class="tb-dot" aria-hidden="true"></i>'); b.setAttribute("aria-label", "Profil, sauvegarde conseillée"); } else { d.remove(); b.removeAttribute("aria-label"); }
}
function switchTab(id){ switchTabNow(id); }
function switchTabNow(id){
  const from = TAB_ORDER.indexOf(currentTab), to = TAB_ORDER.indexOf(id);
  const v = qs("#v-"+id); if(!v) return;
  const changed = currentTab!==id;
  v.dataset.dir = !changed || from<0 ? "" : to>from ? "r" : "l";
  currentTab = id;
  qsa(".tabbtn").forEach(b=>{ const on = b.dataset.id===tabOf(id); b.classList.toggle("on", on); if(on) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
  placeDrop();
  qsa(".view").forEach(x=>x.classList.toggle("active", x===v));
  const upToDate = v._ver===DATA_VER && v._day===todayISO() && v.firstChild;
  if(!upToDate){
    const first = !v._seen; v._seen = true;
    if(first) markEnter(v);
    renderView(id);
    if(first) animateCounts(v);
  } else settleSegs(v);
  if(id==="history" && typeof markFreshHistory==="function") markFreshHistory(v);
  // fondu d'arrivée par l'API Web Animations : aucune mise en page forcée, rien à nettoyer
  if(changed && v.animate && !reducedMotion() && !navQuiet){
    const dx = v.dataset.dir==="r" ? 12 : v.dataset.dir==="l" ? -12 : 0;
    try{ v.animate([{ opacity:0, transform:`translateX(${dx}px)` }, { opacity:1, transform:"none" }], { duration:220, easing:"cubic-bezier(.2,.8,.2,1)" }); }catch(e){}
  }
  if(typeof renderRestBar==="function") renderRestBar();
  syncLiveChrome();
  if(typeof syncStatusBar==="function" && !statusDim) syncStatusBar();
  prerenderStaleViews();
}
// Onglets déjà visités dont les données ont changé : reconstruits pendant les temps morts (un à la
// fois), pour que le prochain changement d'onglet soit instantané au lieu de reconstruire au toucher.
// Rien pendant une séance en cours (barre d'onglets masquée, batterie).
let prerenderQueued = false;
function prerenderStaleViews(){
  if(prerenderQueued) return;
  const idle = window.requestIdleCallback || (f=>setTimeout(()=>f({ timeRemaining:()=>12, didTimeout:false }), 400));
  const stale = ()=>(S.draft && S.draft.startedAt) ? [] : TAB_ORDER.filter(id=>id!==currentTab).map(id=>qs("#v-"+id))
    .filter(v=>v && v._seen && !(v._ver===DATA_VER && v._day===todayISO()));
  prerenderQueued = true;
  idle(function step(dl){
    const list = stale();
    if(!list.length){ prerenderQueued = false; return; }
    if(dl && !dl.didTimeout && dl.timeRemaining()<10){ idle(step, { timeout:3000 }); return; }
    try{ renderView(list[0].id.slice(2)); }catch(e){}
    if(list.length>1) idle(step, { timeout:3000 }); else prerenderQueued = false;
  }, { timeout:3000 });
}
// onglet déjà affiché touché à nouveau : retour en haut en douceur (convention iOS) ; déjà en
// haut de Progrès sur un sous-onglet : retour au résumé. Jamais de reconstruction de la page.
function reselectTab(){
  const v = qs("#v-"+currentTab); if(!v) return;
  if(v.scrollTop>4){ try{ v.scrollTo({ top:0, behavior:reducedMotion() ? "auto" : "smooth" }); }catch(e){ v.scrollTop = 0; } return; }
  if(currentTab==="progress" && typeof progressTab!=="undefined" && progressTab!=="overview" && ACT.progressTab) ACT.progressTab({ v:"overview" });
}
// séance en cours à l'écran : la barre d'onglets s'efface (toute la hauteur pour l'effort, rien
// ne passe dessous) ; « Terminer » et la croix restent en haut pour sortir
function syncLiveChrome(){
  const on = currentTab==="today" && !!(S.draft && S.draft.startedAt), was = document.body.classList.contains("live-focus");
  document.body.classList.toggle("live-focus", on);
  if(typeof applyTheme==="function") applyTheme(true);
  if(on!==was && typeof syncStatusBar==="function") syncStatusBar();   // fond sous le trait d'accueil
}

const VIEWS = {};
function renderView(id){
  if(id==="today" && typeof syncWakeLock==="function") syncWakeLock();
  const el = qs("#v-"+id);
  if(!el || !VIEWS[id]) return;
  const scrollTop = el.scrollTop;
  hideTip();
  // un écran qui échoue (donnée inattendue) ne doit ni rester vide ni bloquer l'app : message
  // sobre et bouton pour réessayer, les autres onglets restent utilisables
  let html;
  try{ html = VIEWS[id](); }catch(err){ appError("écran "+id, err); html = viewErrorHTML(id); }
  el.innerHTML = html;
  if(id==="today") syncLiveChrome();
  el._ver = DATA_VER; el._day = todayISO(); // rendu à jour pour ces données
  el.classList.toggle("scrolled", scrollTop>4);
  // rétablir la position force une mise en page immédiate : inutile en haut de page (cas courant)
  if(scrollTop>0) el.scrollTop = scrollTop;
  settleSegs(el);
  if(typeof afterRenderView==="function") try{ afterRenderView(id, el); }catch(err){ appError("après "+id, err); }
  tabDots();
}
function viewErrorHTML(id){
  return `<div class="content"><div class="empty-state view-err"><span class="em">${ii("warn")}</span>
    Cet écran n'a pas pu s'afficher.<br>Tes données ne sont pas touchées.
    <div class="btnrow" style="justify-content:center"><button class="btn secondary sm" data-a="retryView" data-v="${id}">Réessayer</button></div></div></div>`;
}
// rendu avec entrée animée (apparition décalée des éléments .stagger, compteurs)
// — réservé aux changements d'onglet ou de section, pas aux rendus après chaque action.
// Un minuteur par écran : avec un seul minuteur partagé, deux onglets visités coup sur coup
// laissaient le premier en « .enter » pour de bon, et chacun de ses rendus suivants (séance
// modifiée, « Afficher plus »…) rejouait toute la cascade d'entrée.
function markEnter(el){
  el.classList.add("enter"); clearTimeout(el._enterT);
  el._enterT = setTimeout(()=>{ el.classList.remove("enter"); el.dataset.dir = ""; }, 1200);
}
function renderViewAnimated(id, reuse){
  const el = qs("#v-"+id);
  if(!el) return;
  // changement d'onglet sans modification des données : on réutilise le rendu existant
  // (ni reconstruction du HTML ni nouvelle mise en page complète) ; il faut alors relancer
  // les animations d'entrée. Un rendu neuf les joue de lui-même (éléments nouveaux).
  if(reuse && el._ver===DATA_VER && el._day===todayISO() && el.firstChild){
    el.classList.remove("enter"); void el.offsetWidth;
    markEnter(el); settleSegs(el);
  } else { markEnter(el); renderView(id); }
  animateCounts(el);
}

// une ligne de liste qui ouvre quelque chose : le nom, la valeur (facultative), la flèche
function kvRow(at, t, val, cls){ return `<button class="row tap kv" ${at}><span class="grow t">${t}</span>${val!=null && val!=="" ? `<span class="val${cls||""}">${val}</span>` : ""}<span class="chev">${icon("chev")}</span></button>`; }

// ---------- contrôle segmenté avec indicateur glissant ----------
const SEG_PREV = {};
function segHTML(key, options, cur, action){
  const idx = Math.max(0, options.findIndex(o=>o[0]===cur));
  return `<div class="seg" data-seg="${key}" data-cur="${idx}" style="--n:${options.length}" role="tablist">
    <span class="seg-ind"></span>
    ${options.map(([id,label])=>`<button role="tab" aria-selected="${id===cur}" class="${id===cur?"on":""}" data-a="${action}" data-v="${id}"><span>${label}</span></button>`).join("")}
  </div>`;
}
// L'indicateur glisse de l'ancienne à la nouvelle position. Web Animations plutôt qu'une
// transition relancée par lecture de offsetWidth : cette lecture forçait la mise en page
// complète de l'écran qu'on venait de construire (≈ 20 ms par rendu sur téléphone).
function settleSegs(root){
  qsa(".seg", root).forEach(sg=>{
    const key = sg.dataset.seg, cur = +sg.dataset.cur, ind = qs(".seg-ind", sg);
    const prev = SEG_PREV[key]==null ? cur : SEG_PREV[key];
    SEG_PREV[key] = cur;
    ind.style.transition = "none";
    ind.style.transform = `translateX(${cur*100}%)`;
    // en glissant, l'indicateur s'étire un peu puis se pose (comme une goutte, iOS 26)
    if(prev!==cur && ind.animate && !reducedMotion()) try{ ind.animate([{ transform:`translateX(${prev*100}%)` }, { transform:`translateX(${(prev+cur)*50}%) scaleX(${Math.min(1.25, 1+Math.abs(cur-prev)*.08).toFixed(3)})`, offset:.4 }, { transform:`translateX(${cur*100}%)` }], { duration:360, easing:"cubic-bezier(.32,.72,0,1)" }); }catch(e){}
  });
}

// après chaque rendu d'onglet : les animations signatures qui dépendent de l'écran affiché
function afterRenderView(id, el){
  if(id==="progress") pgDraw(el);
  if(id==="today"){ homeRingDraw(el); liveRingDraw(); wkClimb(el); }
}
// ---------- compteurs animés (animation signature n° 1 : les gros chiffres défilent jusqu'à leur valeur) ----------
// data-from : point de départ (sinon 0) ; un élément déjà en cours repart proprement (une seule boucle par élément)
function animateCounts(root){
  const els = qsa("[data-count]", root);
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  els.forEach(el=>{
    const target = parseFloat(el.dataset.count), from = parseFloat(el.dataset.from)||0, dec = +(el.dataset.dec||0), unit = el.dataset.unit, pre = el.dataset.pre||"";
    const fmt = v => pre + (dec ? v.toLocaleString("fr-FR",{minimumFractionDigits:dec,maximumFractionDigits:dec}) : fmtNum(v)) + (unit?(el.dataset.thin?"\u202f":" "):"");
    // l'unité, plus petite (.u), est posée une fois ; seul le nombre change à chaque image
    let num = el.firstChild;
    if(unit){ el.textContent = ""; num = document.createTextNode(""); const u = document.createElement("span"); u.className = "u"; u.textContent = unit; el.append(num, u); }
    else if(!num || num.nodeType!==3 || el.childNodes.length!==1){ el.textContent = ""; num = el.appendChild(document.createTextNode("")); }
    if(reduce || !(target>0) || target===from){ num.data = fmt(target||0); return; }
    const t0 = performance.now(), dur = 800, run = el._count = {};
    (function step(t){
      if(el._count!==run) return; // relancé entre-temps
      const p = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-p,3);
      num.data = fmt(from+(target-from)*e);
      if(p<1) requestAnimationFrame(step);
    })(t0);
  });
}

// ---------- info-bulle des graphiques (appui ou focus clavier) ----------
let tipOn = null;
function showTip(target){
  const tip = qs("#charttip");
  if(!tip) return;
  if(tipOn) tipOn.classList.remove("tip-on");
  tipOn = target; target.classList.add("tip-on");
  tip.textContent = target.dataset.tip;
  clearTimeout(tip._park); tip.style.top = "0px"; // rangée au-dessus de l'écran quand elle est cachée (voir #sbar)
  tip.classList.add("show");
  // graphiques : la bulle se pose en haut du graphique, au-dessus de la colonne ou du point touché
  // (avant, elle montait au-dessus de toute la colonne et recouvrait le titre et les onglets) ;
  // si la barre ou le point monte jusque-là, elle se décale à côté
  const bar = target.classList.contains("cc-col") && qs(".cc-bar", target);
  const r = (bar || target).getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
  const plot = target.closest(".cc-plot, .linechart");
  let x = r.left + r.width/2 - tw/2; x = Math.max(8, Math.min(innerWidth-tw-8, x));
  let y = r.top - th - 8;
  if(plot){
    y = Math.max(8, plot.getBoundingClientRect().top - 4);
    const cy = lineHitCenter(target, r);
    if(cy < y + th + 6 && r.left < x + tw && r.right > x) x = r.right + 8 + tw <= innerWidth - 8 ? r.right + 8 : Math.max(8, r.left - 8 - tw);
  } else if(y<8) y = r.bottom + 8;
  tip.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
}
// haut de ce qui est montré : sommet de la barre, ou centre du point d'une courbe (zone de toucher plus large)
function lineHitCenter(target, r){ return target.classList.contains("lc-hit") ? r.top + r.height/2 - 5 : r.top; }
function hideTip(){
  const tip = qs("#charttip");
  if(tip && tip.classList.contains("show")){ tip.classList.remove("show"); clearTimeout(tip._park); tip._park = setTimeout(()=>{ tip.style.top = ""; }, 200); }
  qsa(".lc-cursor.on,.lc-cdot.on").forEach(x=>x.classList.remove("on"));
  if(tipOn){ tipOn.classList.remove("tip-on"); tipOn = null; }
}
document.addEventListener("click", e=>{
  const t = e.target.closest ? e.target.closest("[data-tip]") : null;
  // pas de bascule : le focus (qui précède le clic) a déjà pu afficher la bulle
  if(t) showTip(t); else hideTip();
});
document.addEventListener("focusin", e=>{ const t = e.target.closest && e.target.closest("[data-tip]"); if(t) showTip(t); });
document.addEventListener("scroll", hideTip, true);

// ---------- saisie d'une valeur numérique ----------
function changed(){
  save();
  const sheetOpen = qs("#overlay").classList.contains("open");
  if(!sheetOpen) renderView(currentTab);
  else { dirtyOnClose = true; tabDots(); }
}
let dirtyOnClose = false;

// ---------- sheets / overlay ----------
// _gen : chaque ouverture incrémente le compteur, pour qu'une fermeture en cours
// (nettoyage différé de 300 ms) n'efface pas une sheet ouverte entre-temps.
let overlayGen = 0;
// feuille ouverte : elle seule est lue par VoiceOver et reçoit le focus ; le reste de l'app est inerte
let ovReturnFocus = null;
function overlayInert(on){ ["#app",".tabbar","#restbar"].forEach(s=>{ const e = qs(s); if(e) e.inert = on; }); }
function overlayA11y(ov, wasOpen){
  const dlg = ov.querySelector(".sheet:not(.sheet-kept):not(.nav-ghost),.center-modal"); if(!dlg) return;
  dlg.setAttribute("aria-modal", "true"); dlg.tabIndex = -1;
  const t = dlg.querySelector(".sheet-hd .t, .ob-t2");
  if(t){ t.id = "ovTitle"; dlg.setAttribute("aria-labelledby", "ovTitle"); }
  if(!wasOpen) ovReturnFocus = document.activeElement;
  overlayInert(true);
  // le focus attend l'image suivante : la feuille vient d'être mise en page pour s'afficher, le donner tout
  // de suite forçait une mise en page complète en plein script (≈ 40 ms sur une page de fin de séance)
  requestAnimationFrame(()=>{ if(dlg.isConnected && ov.classList.contains("open")) try{ dlg.focus({ preventScroll:true }); }catch(e){} });
}
function showOverlay(inner, kind, keep){
  const ov = qs("#overlay");
  const gen = ++overlayGen;
  const wasOpen = ov.classList.contains("open");
  hideTip(); celDark(inner.includes('center-modal cel-page'));
  // feuille ouverte depuis une autre (ou retour) : la nouvelle glisse par-dessus l'ancienne, comme une page
  const dir = navSheetDir; navSheetDir = null;
  // sous-écran poussé : l'écran d'avant reste dans la page, caché dessous (voir sheetKeep)
  if(keep && keep.isConnected && kind==="sheet"){
    const tpl = document.createElement("template"); tpl.innerHTML = inner.trim();
    const cur = tpl.content.firstElementChild;
    keep.before(cur); keep.inert = true; keep.setAttribute("aria-hidden", "true");
    ov.dataset.kind = kind; overlayA11y(ov, true); smilKick(cur);
    if(dir && !navQuiet && !reducedMotion() && cur.animate){ if(navRun) navRun(); navSlideLive(cur, keep, "push", ()=>sheetHideKept(keep, cur)); }
    else sheetHideKept(keep, cur);
    return;
  }
  const prev = dir && !navQuiet && kind==="sheet" && ov.dataset.kind==="sheet" && ov.classList.contains("show") ? ov.querySelector(".sheet") : null;
  const snap = prev && !reducedMotion() ? navSnap(prev) : null;
  if(snap && navRun) navRun();
  ov.innerHTML = `<div class="scrim" data-a="dismisssheet"></div>${inner}`;
  if(snap){
    const cur = ov.querySelector(".sheet");
    ov.classList.add("open"); ov.dataset.kind = kind;
    overlayA11y(ov, wasOpen);
    navSlide(snap, cur, dir, true);
    return;
  }
  ov.classList.add("open");
  overlayA11y(ov, wasOpen);   // une fois affichée : le focus n'est pas donné à un élément masqué
  if(typeof syncStatusBar==="function") syncStatusBar(true);
  ov.dataset.kind = kind;
  // contenu en courte cascade à l'ouverture (pas quand la feuille se redessine ensuite)
  const sh = ov.querySelector(".sheet"); if(sh && !reducedMotion() && !navQuiet){ sh.classList.add("sh-in"); setTimeout(()=>sh.classList.remove("sh-in"), 800); }
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(gen===overlayGen) ov.classList.add("show"); }));
  smilKick(ov);
}
// Chromium ne fait pas avancer le premier cycle d'une animation SVG (SMIL) insérée pendant que la feuille était
// encore masquée : on la relance une fois affichée (Safari n'a pas ce défaut ; sans effet pour lui)
function smilKick(root){
  setTimeout(()=>{ if(root) root.querySelectorAll("svg.exo-anim").forEach(s=>{ try{ if(s.setCurrentTime) s.setCurrentTime(0); }catch(e){} }); }, 60);
}
// ---------- pile de feuilles ----------
// Une feuille ouverte DEPUIS une autre (fiche d'un exercice depuis la liste, liste depuis
// l'éditeur de séance) garde le chemin du retour : glisser vers le bas, toucher le fond ou ✕
// reviennent à la feuille précédente au lieu de tout fermer (et de perdre l'édition en cours).
// opts.restore : comment redessiner CETTE feuille si on y revient ; opts.child : empiler la
// feuille courante ; opts.onBack : quoi faire au lieu de fermer (ex. liste → éditeur).
let sheetStack = [], sheetRestore = null, sheetOnBack = null, sheetRestoring = false, sheetRefresh = null;
function sheetShown(){ const ov = qs("#overlay"); return ov.classList.contains("show") && ov.dataset.kind==="sheet"; }
function sheetCanGoBack(){ return sheetStack.length>0 || !!sheetOnBack; }
// une feuille ouverte depuis une autre : « Retour » à gauche à la place de la croix (même geste que la croix,
// qui revient déjà à la feuille d'avant ; le libellé le dit)
function sheetBackHead(){
  const hd = qs(".sheet .sheet-hd"); if(!hd || !sheetCanGoBack()) return;
  const t = hd.querySelector(".t"), title = t ? t.textContent : "";
  hd.classList.add("te-hd");
  hd.innerHTML = `<button class="te-cancel" data-a="sheetBack">${icon("chev")}<span>Retour</span></button><span class="t">${esc(title)}</span><span class="te-spacer"></span>`;
}
// Comme la pile de navigation d'iOS, l'écran d'avant est GARDÉ quand on pousse un sous-écran (`_el` sur sa
// fonction de restauration) : au retour il est remis tel quel, sans être reconstruit (pas de scène qui se
// redessine ni de calcul au milieu du geste : c'était la saccade du retour par glissement). Il n'est
// reconstruit que si des données ont changé entre-temps (`DATA_VER`), ou s'il porte un canvas (3D).
function sheetActive(){ return qs("#overlay .sheet:not(.nav-ghost):not(.sheet-kept):not(.nav-leaving)"); }
function sheetKeep(r, el){
  const cur = el || sheetActive(), bd = cur && cur.querySelector(".sheet-body");
  r._st = bd ? bd.scrollTop : 0;
  // un écran avec un canvas se reconstruit : son rendu ne doit pas tourner caché
  r._el = cur && !cur.querySelector("canvas") ? cur : null; r._ver = DATA_VER; r._back = sheetOnBack; r._refresh = sheetRefresh;
  return r._el;
}
// retirer une entrée sans y revenir : son écran gardé quitte la page
function sheetStackPop(){
  const r = sheetStack.pop();
  if(r && r._el && r._el.isConnected && r._el.classList.contains("sheet-kept")) r._el.remove();
  if(r) r._el = null;
  return r;
}
function sheetStackClear(){ sheetStack.forEach(f=>{ if(f) f._el = null; }); sheetStack = []; }
// l'écran gardé : sous le sous-écran (déjà peint, prêt pour le retour), animations en pause ; s'il dépasse
// du sous-écran (feuille plus haute), il est masqué
function sheetHideKept(keep, cur){
  keep.classList.add("sheet-kept");
  keep.classList.toggle("kept-off", cur.offsetTop > keep.offsetTop + 1);
  // animations en boucle mises en pause par l'API (pas de règle CSS sur tout le sous-arbre : rien à recalculer au retour)
  try{ keep._paused = keep.getAnimations({ subtree:true }).filter(a=>a.playState==="running"); keep._paused.forEach(a=>a.pause()); }catch(e){ keep._paused = null; }
}
function sheetWakeKept(el){
  el.classList.remove("sheet-kept", "kept-off"); el.inert = false; el.removeAttribute("aria-hidden");
  if(el._paused){ el._paused.forEach(a=>{ try{ a.play(); }catch(e){} }); el._paused = null; }
}
let sheetGestureLeave = false;
// le sous-écran qui part glisse lui-même (aucune copie) ; pendant le geste (navQuiet), c'est le geste qui
// l'anime et le retire (navDragEnd), ou le remet en place s'il est annulé
function sheetReveal(r, el){
  const ov = qs("#overlay"), cur = sheetActive();
  ++overlayGen; navSheetDir = null; hideTip();
  sheetRestore = r; sheetOnBack = r._back || null; sheetRefresh = r._refresh || null;
  sheetWakeKept(el);
  if(cur){
    cur.classList.add("nav-leaving");
    if(sheetGestureLeave){}   // le glissement depuis le bord s'en charge (il l'anime, puis le retire ou le remet)
    else if(navQuiet) cur.remove();
    else if(!reducedMotion() && cur.animate){ if(navRun) navRun(); navSlideLive(cur, el, "pop", ()=>cur.remove()); }
    else cur.remove();
  }
  // le focus attend la fin du mouvement (il forcerait un calcul de style au premier instant du geste)
  setTimeout(()=>{ if(sheetActive()===el) overlayA11y(ov, true); }, navQuiet ? NAV_MS : 0);
}
function sheetBack(){
  if(sheetStack.length){
    const r = sheetStack.pop(), st = r._st, el = r._el;
    // gardé et à jour (ou capable de se mettre à jour seul) : révélé tel quel ; sinon reconstruit
    const kept = el && el.isConnected && (r._ver===DATA_VER || r._refresh);
    r._el = null;
    sheetRestoring = true;
    try{
      if(kept){ if(r._ver!==DATA_VER) try{ r._refresh(el); }catch(e){} sheetReveal(r, el); }
      else r();
    } catch(e){ sheetStackClear(); closeSheet(); } finally{ sheetRestoring = false; }
    if(kept) return true;
    // l'écran d'avant revient là où on l'avait laissé (sinon il repart du haut : un saut au retour)
    const bd = st && qs("#overlay .sheet:not(.nav-ghost) .sheet-body"); if(bd) bd.scrollTop = st;
    return true;
  }
  if(sheetOnBack){ const f = sheetOnBack; sheetOnBack = null; f(); return true; }
  return false;
}
function openSheet(html, opts){
  opts = opts||{}; let keep = null;
  // un sous-écran garde au moins la hauteur de l'écran d'où il part : pas de feuille qui rétrécit en plein glissement
  const from = opts.child && !sheetRestoring && sheetShown() ? sheetActive() : null, fromH = from ? from.offsetHeight : 0;
  if(!sheetRestoring){
    if(!sheetShown()) sheetStackClear();
    else if(opts.child && sheetRestore){ keep = sheetKeep(sheetRestore); sheetStack.push(sheetRestore); }
    // écran ouvert sans moyen de le rouvrir (Mes exercices, Défis…) : on le garde tel qu'il est, pour
    // y revenir au lieu de tout fermer
    else if(opts.child){
      const cur = sheetActive();
      // (pas pour un écran dessiné sur canvas : sa copie serait vide)
      if(cur && !cur.querySelector("canvas")){
        const snap = cur.innerHTML.replace(/^<div class="sheet-grab"><\/div>/, ""), tall = cur.classList.contains("tall");
        const r = ()=>openSheet(snap, { tall, restore:r });
        keep = sheetKeep(r); sheetStack.push(r);
      }
    }
  }
  navSheetDir = sheetRestoring ? "pop" : opts.child && sheetStack.length ? "push" : null;
  sheetRestore = opts.restore || null;
  sheetOnBack = opts.onBack || null; sheetRefresh = opts.refresh || null;
  showOverlay(`<div class="sheet ${opts.tall?"tall":""}" role="dialog">${opts.noGrab?"":'<div class="sheet-grab"></div>'}${html}${opts.footer?`<div class="sheet-ft">${opts.footer}</div>`:""}</div>`, "sheet", keep);
  // le bouton du bas flotte sur la liste : elle garde dessous la place exacte qu'il prend
  const ft = opts.footer && qs(".sheet-ft", sheetActive()), fit = ()=>{ if(ft.offsetHeight) ft.parentElement.style.setProperty("--ft", ft.offsetHeight+"px"); };
  if(ft){ fit(); if(window.ResizeObserver) new ResizeObserver(fit).observe(ft); }
  if(fromH){ const sh = sheetActive(); if(sh && sh!==from) sh.style.minHeight = Math.min(fromH, innerHeight)+"px"; }
}
function openModal(html, cls){
  // une confirmation remplace la feuille : « Annuler » ferme tout, comme avant
  sheetStackClear(); sheetRestore = null; sheetOnBack = null; sheetRefresh = null;
  showOverlay(`<div class="center-modal${cls ? " "+cls : ""}" role="dialog">${html}</div>`, "modal");
}
// feuille d'actions iOS (en bas de l'écran) : un message, des actions, et « Continuer » à part
// une action est { t, a } (action existante) ou { t, run } (fonction, appelée après fermeture)
function actionSheet({ msg, label, actions, cancel, cancelA, cancelId, cancelDanger, onYes }){
  openModal(`<div class="as-group">${msg ? `<div class="as-msg">${msg}</div>` : ""}${actions.map((a,i)=>`<button class="as-btn${a.danger?" danger":""}" data-a="${a.run ? "asRun" : a.a}" data-i="${i}">${esc(a.t)}</button>`).join("")}</div>
    <button class="as-btn as-cancel${cancelDanger ? " danger" : ""}" data-a="${cancelA||"closesheet"}"${cancelId?` data-id="${esc(cancelId)}"`:""}>${esc(cancel||"Annuler")}</button>`, "action-sheet");
  const ov = qs("#overlay"), m = qs(".center-modal", ov);
  if(m && label) m.setAttribute("aria-label", label);
  ov._onYes = onYes || null; ov._asActs = actions;
}
// La page elle-même ne doit jamais défiler (#app est fixé, chaque onglet défile seul). Sur iPhone, un geste
// qui s'échappe d'une feuille qui se ferme pouvait pourtant la décaler : barre d'onglets remontée, haut de
// l'écran descendu. On la remet en place, sauf pendant une saisie (iOS la déplace alors exprès pour le clavier).
function resetDocScroll(){
  const a = document.activeElement;
  if(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
  const se = document.scrollingElement || document.documentElement;
  if(se.scrollTop || se.scrollLeft) se.scrollTop = se.scrollLeft = 0;
  if(window.scrollY || window.scrollX) window.scrollTo(0, 0);
}
window.addEventListener("scroll", ()=>{ if(window.scrollY || window.scrollX) requestAnimationFrame(resetDocScroll); }, { passive:true });
document.addEventListener("focusout", ()=>setTimeout(resetDocScroll, 120));
function closeSheet(){
  const ov = qs("#overlay");
  if(!ov.classList.contains("open")) return;
  ov.classList.remove("show"); celDark(false);
  if(typeof syncStatusBar==="function") syncStatusBar(false);
  sheetStackClear(); sheetRestore = null; sheetOnBack = null;
  overlayInert(false);
  const rf = ovReturnFocus; ovReturnFocus = null;
  // le focus revient au bouton qui a ouvert la feuille (jamais à un champ : le clavier ressortirait)
  if(rf && rf.isConnected && rf.focus && !/^(INPUT|TEXTAREA|SELECT)$/.test(rf.tagName)) try{ rf.focus({ preventScroll:true }); }catch(e){}
  const gen = overlayGen;
  setTimeout(()=>{
    if(gen!==overlayGen) return;
    ov.classList.remove("open"); ov.innerHTML="";
    resetDocScroll();
    if(dirtyOnClose){ dirtyOnClose=false; renderView(currentTab); }
  },300);
}
// ---------- glisser vers le bas pour fermer (comme les feuilles d'iOS) ----------
// Depuis la poignée ou l'en-tête, ou depuis le contenu quand il est déjà tout en haut.
// Une séance en cours d'édition avec des changements demande confirmation au lieu de fermer.
function sheetDismissGuard(){
  if(typeof tplEdit!=="undefined" && tplEdit && tplEdit.dirty && qs("#tplEdBody")){ ACT.tplEdCancel(); return true; }
  if(typeof histEdit!=="undefined" && histEdit && histEdit.dirty && qs("#heBody")){ ACT.heCancel(); return true; }
  if(typeof picker!=="undefined" && picker && picker.multi && picker.selected.length && qs("#pickerList")){ ACT.pickerAsk(); return true; }
  return false;
}
function dismissSheet(){ if(sheetBack()) return; if(!sheetDismissGuard()) closeSheet(); }
(function(){
  let drag = null;
  function scrollerOf(el, sheet){
    for(let n = el; n && n!==sheet; n = n.parentElement){
      if(n.scrollHeight>n.clientHeight+1 && /auto|scroll/.test(getComputedStyle(n).overflowY)) return n;
    }
    return null;
  }
  function start(x, y, target){
    const ov = qs("#overlay");
    if(!ov.classList.contains("show") || ov.dataset.kind!=="sheet") return;
    const sheet = target.closest && target.closest(".sheet");
    if(!sheet || !qs(".sheet-grab", sheet) || target.closest("input,textarea,select")) return;
    const onHandle = !!target.closest(".sheet-grab,.sheet-hd");
    drag = { sheet, x0:x, y0:y, active:false, scroller: onHandle ? null : scrollerOf(target, sheet), dy:0, lastY:y, lastT:performance.now(), v:0 };
  }
  function move(x, y, e){
    if(!drag) return;
    if(sortDrag && sortDrag.on && !drag.active){ drag = null; return; }   // une ligne est soulevée : le doigt la déplace, elle seule
    const dy = y-drag.y0, dx = x-drag.x0;
    if(!drag.active){
      if(Math.abs(dx)>10 && Math.abs(dx)>Math.abs(dy)){ drag = null; return; }  // défilement horizontal (puces)
      if(dy<-4 || (drag.scroller && drag.scroller.scrollTop>0)){ drag = null; return; }
      if(dy<8) return;
      drag.active = true; drag.y0 = y; drag.sheet.style.transition = "none";
      document.activeElement && document.activeElement.blur && document.activeElement.blur();
    }
    if(e && e.cancelable) e.preventDefault();
    const d = Math.max(0, y-drag.y0), now = performance.now();
    drag.v = (y-drag.lastY)/Math.max(1, now-drag.lastT); drag.lastY = y; drag.lastT = now; drag.dy = d;
    drag.sheet.style.transform = `translateY(${d}px)`;
    const sc = qs("#overlay .scrim"); if(sc) sc.style.opacity = String(Math.max(0, 1-d/(drag.sheet.offsetHeight*0.9)));
  }
  // cancel : geste interrompu par iOS (centre de contrôle, sélecteur d'apps, appel) : la feuille
  // revient toujours à sa place, jamais fermée par erreur
  function end(cancel){
    if(!drag) return;
    const g = drag; drag = null;
    if(!g.active) return;
    const sc = qs("#overlay .scrim");
    const far = cancel!==true && (g.dy > Math.min(140, g.sheet.offsetHeight*0.28) || (g.v>0.45 && g.dy>30));
    g.sheet.style.transition = "transform .26s cubic-bezier(.32,.72,0,1)";
    if(far && sheetCanGoBack()){
      // feuille empilée : elle s'en va, la précédente revient à sa place
      g.sheet.style.transform = "translateY(calc(100% + 20px))";
      if(sc) sc.style.opacity = "";
      suppressSheetClick = Date.now()+350;
      setTimeout(()=>{ if(g.sheet.isConnected){ navQuiet = true; try{ sheetBack(); } finally{ navQuiet = false; } } }, 200);
    } else if(far && !sheetDismissGuard()){
      g.sheet.style.transform = "translateY(calc(100% + 20px))";
      if(sc) sc.style.opacity = "";
      suppressSheetClick = Date.now()+350;
      closeSheet();
    } else {
      g.sheet.style.transform = ""; if(sc) sc.style.opacity = "";
      setTimeout(()=>{ if(g.sheet.style.transform==="") g.sheet.style.transition = ""; }, 280);
    }
  }
  document.addEventListener("touchstart", e=>{ if(e.touches.length===1) start(e.touches[0].clientX, e.touches[0].clientY, e.target); else drag = null; }, { passive:true });
  document.addEventListener("touchmove", e=>{ if(drag) move(e.touches[0].clientX, e.touches[0].clientY, e); }, { passive:false });
  document.addEventListener("touchend", ()=>end(), { passive:true });
  document.addEventListener("touchcancel", ()=>end(true), { passive:true });
  document.addEventListener("ascen:suspend", ()=>end(true));
  // à la souris : uniquement depuis la poignée ou l'en-tête
  document.addEventListener("mousedown", e=>{ if(e.button===0 && e.target.closest && e.target.closest(".sheet-grab,.sheet-hd") && !e.target.closest("button")) start(e.clientX, e.clientY, e.target); });
  document.addEventListener("mousemove", e=>{ if(drag) move(e.clientX, e.clientY, e); });
  document.addEventListener("mouseup", ()=>end());
})();
let suppressSheetClick = 0;

// une liste repliée (<details>) s'ouvre et se referme avec le même mouvement que les autres
document.addEventListener("click", e=>{
  const sm = e.target.closest && e.target.closest("details>summary"); if(!sm || reducedMotion()) return;
  const D = sm.parentElement, box = sm.nextElementSibling; if(!box) return;
  e.preventDefault(); if(D.dataset.busy) return; D.dataset.busy = 1;
  if(D.open){ D.classList.add("shutting"); fold(box, false, ()=>{ D.open = false; box.getAnimations().forEach(a=>a.cancel()); box.style.cssText = ""; D.classList.remove("shutting"); delete D.dataset.busy; }); }
  else { D.open = true; fold(box, true, ()=>{ delete D.dataset.busy; }); }
});
// ---------- glisser pour changer l'ordre d'une liste ([data-sort]) ----------
// Maintenir une ligne (≈ ¼ s) la soulève ; elle suit le doigt, les autres s'écartent pour lui faire place ;
// au lâcher elle se pose dans son créneau, puis la liste est réordonnée (SORTS[nom](de, vers)). Près du bord,
// la liste défile. Les contrôles de la ligne (séries, retirer…) gardent leur rôle ; un toucher bref reste un toucher.
const SORTS = {};
// sous une liste qu'on peut réordonner : le geste, dit une fois (jusqu'au premier déplacement)
let sortDrag = null, sortDropAt = 0;
function sortScroller(el){ return el.closest(".sheet-body") || el.closest(".view") || document.scrollingElement; }
function sortEnd(cancel){
  const st = sortDrag; sortDrag = null; if(!st) return;
  clearTimeout(st.timer); cancelAnimationFrame(st.raf);
  if(!st.on) return;
  sortDropAt = Date.now();
  const R = st.rects, i = st.i, to = cancel ? i : st.to;
  const off = to>i ? (R[to].top+R[to].h) - (R[i].top+R[i].h) : to<i ? R[to].top - R[i].top : 0;
  st.row.classList.add("landing");
  st.row.style.transform = `translateY(${off}px)`; st.row.classList.remove("lifted");
  if(cancel) st.rows.forEach(r=>{ if(r!==st.row) r.style.transform = ""; });
  setTimeout(()=>{
    st.rows.forEach(r=>{ r.style.transform = ""; r.style.transition = ""; });
    st.list.classList.remove("sorting"); st.row.classList.remove("landing");
    if(to!==i && SORTS[st.list.dataset.sort]) SORTS[st.list.dataset.sort](i, to);
  }, reducedMotion() ? 0 : 340);
}
function sortUpdate(st){
  const dy = st.y - st.y0 + (st.sc.scrollTop - st.s0), R = st.rects, i = st.i;
  st.row.style.transform = `translateY(${dy}px)`;
  const c = R[i].top + R[i].h/2 + dy; let to = i;
  for(let k=i+1; k<R.length; k++) if(c > R[k].top + R[k].h/2) to = k;
  for(let k=i-1; k>=0; k--) if(c < R[k].top + R[k].h/2) to = k;
  if(to!==st.to){ st.to = to; haptic(6); }
  st.rows.forEach((r, k)=>{ if(k===i) return; const sh = k>i && k<=to ? -R[i].h : k<i && k>=to ? R[i].h : 0; r.style.transform = sh ? `translateY(${sh}px)` : ""; });
}
function sortTick(){
  const st = sortDrag; if(!st || !st.on) return;
  const b = st.sc===document.scrollingElement ? { top:0, bottom:innerHeight } : st.sc.getBoundingClientRect();
  const v = st.y < b.top+56 ? -Math.ceil((b.top+56-st.y)/6) : st.y > b.bottom-56 ? Math.ceil((st.y-b.bottom+56)/6) : 0;
  if(v){ st.sc.scrollTop += v; sortUpdate(st); }
  st.raf = requestAnimationFrame(sortTick);
}
document.addEventListener("pointerdown", e=>{
  if(sortDrag || e.button>0) return;
  const row = e.target.closest && e.target.closest("[data-sort] > .row"); if(!row) return;
  if(!e.target.closest || e.target.closest("input, select, textarea, .mini-step, .icon-btn, .chip")) return;
  const list = row.parentElement, rows = [...list.children].filter(r=>r.classList.contains("row"));
  if(rows.length<2) return;
  const st = sortDrag = { list, row, rows, x0:e.clientX, y0:e.clientY, y:e.clientY, on:false };
  st.timer = setTimeout(()=>{
    if(sortDrag!==st) return;
    st.on = true; st.i = st.to = rows.indexOf(row);
    st.rects = rows.map(r=>{ const b = r.getBoundingClientRect(); return { top:b.top, h:b.height }; });
    st.sc = sortScroller(list); st.s0 = st.sc.scrollTop;
    list.classList.add("sorting"); row.classList.add("lifted"); haptic(12); sfx("tick");
    try{ const sel = getSelection(); if(sel) sel.removeAllRanges(); }catch(err){}
    st.raf = requestAnimationFrame(sortTick);
  }, 260);
}, true);
document.addEventListener("pointermove", e=>{
  const st = sortDrag; if(!st) return;
  if(!st.on){ if(Math.hypot(e.clientX-st.x0, e.clientY-st.y0)>8){ clearTimeout(st.timer); sortDrag = null; } return; }
  st.y = e.clientY; sortUpdate(st);
}, true);
document.addEventListener("pointerup", ()=>sortEnd(false), true);
document.addEventListener("pointercancel", ()=>sortEnd(true), true);
// pendant le glissement, le doigt ne fait pas défiler la page (iOS) ; après le lâcher, pas de « toucher »
document.addEventListener("touchmove", e=>{ if(sortDrag && sortDrag.on && e.cancelable) e.preventDefault(); }, { passive:false });
document.addEventListener("click", e=>{ if(Date.now()-sortDropAt<400){ e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener("contextmenu", e=>{ if(sortDrag) e.preventDefault(); });

// ---------- navigation poussée, façon iOS ----------
// Un écran poussé entre par la droite par-dessus le précédent, qui recule d'un tiers sous un voile ; le
// retour fait l'inverse, au bouton ou en glissant depuis le bord gauche (le doigt mène l'écran, on relâche
// passé un tiers ou d'un geste vif ; sinon tout revient en place). L'écran qui s'en va est figé dans un
// calque (copie, animations arrêtées à leur état final) et le vrai conteneur reçoit le nouvel écran :
// rien n'est calculé deux fois. Pour les sous-écrans de Progrès et les feuilles ouvertes depuis une autre.
const NAV_MS = 440, NAV_EASE = "cubic-bezier(.32,.72,0,1)", NAV_UNDER = .3, NAV_EDGE = 24;
let navRun = null, navQuiet = false, navSheetDir = null;
// copie figée d'un écran, avec ses positions de défilement (posée plus tard, l'original peut disparaître)
function navSnap(el){
  const g = el.cloneNode(true), body = el.querySelector(".sheet-body"), st = el.scrollTop, bst = body ? body.scrollTop : 0;
  g.removeAttribute("id"); g.classList.remove("enter", "sh-in");
  g.querySelectorAll(".pane-in").forEach(x=>x.classList.remove("pane-in"));   // état final sans recréer d'animations
  if(el.id) g.classList.add("vg-"+el.id.replace(/^v-/, ""));
  g.classList.add("nav-ghost"); g.setAttribute("aria-hidden", "true"); g.inert = true;
  // toujours APRÈS le vrai écran dans le document : qs(".sheet"), qs("#id")… trouvent le vrai d'abord ;
  // l'empilement visuel passe par les classes nav-top / nav-under (z-index)
  return { g, st, bst, place(ref){
    ref.parentNode.insertBefore(g, ref.nextSibling);
    g.scrollTop = st; const b = g.querySelector(".sheet-body"); if(b) b.scrollTop = bst;
  } };
}
// calques : top (glisse à droite de p × largeur), under (recule d'un tiers), voile entre les deux
function navLayers(top, under, dim){
  top.classList.add("nav-top"); under.classList.add("nav-under");
  return { top, under, dim, w:under.getBoundingClientRect().width || innerWidth };
}
function navDim(ref, sheet){
  if(sheet) return null;   // dans une feuille, le fond est déjà voilé
  const d = document.createElement("div"); d.className = "nav-dim"; ref.parentNode.insertBefore(d, ref.nextSibling); return d;
}
function navPose(L, p){
  L.top.style.transform = `translate3d(${p*L.w}px,0,0)`;
  L.under.style.transform = `translate3d(${-(1-p)*NAV_UNDER*L.w}px,0,0)`;
  if(L.dim) L.dim.style.opacity = String(1-p);
}
function navTween(L, p0, p1, ms, done){
  const T = p=>`translate3d(${p*L.w}px,0,0)`, U = p=>`translate3d(${-(1-p)*NAV_UNDER*L.w}px,0,0)`, o = { duration:ms, easing:NAV_EASE, fill:"forwards" };
  const anims = [L.top.animate([{ transform:T(p0) }, { transform:T(p1) }], o), L.under.animate([{ transform:U(p0) }, { transform:U(p1) }], o)];
  if(L.dim) anims.push(L.dim.animate([{ opacity:1-p0 }, { opacity:1-p1 }], o));
  // sous l'animation, l'écran est déjà à sa place finale : à la fin, il ne reste aucune ancienne position à rejouer. Safari
  // repartait de l'endroit où le doigt avait lâché, et la feuille retrouvée sautait puis glissait une deuxième fois
  navPose(L, p1);
  let over = false;
  const end = ()=>{ if(over) return; over = true; if(navRun===end) navRun = null; done(); anims.forEach(a=>{ try{ a.cancel(); }catch(e){} }); };
  navRun = end; anims[0].finished.then(end, end);
}
function navClean(L, ghost){
  // transitions coupées le temps de rendre la main (.sheet a sa propre transition de transform)
  const both = [L.top, L.under]; both.forEach(x=>{ x.style.transition = "none"; x.classList.remove("nav-top", "nav-under"); x.style.transform = ""; });
  both.forEach(x=>void getComputedStyle(x).transform);
  requestAnimationFrame(()=>requestAnimationFrame(()=>both.forEach(x=>{ if(x.style.transition==="none" || x.style.transition.startsWith("none")) x.style.transition = ""; })));
  if(ghost) ghost.remove(); if(L.dim) L.dim.remove();
}
// aller (push : cur entre par la droite) ou retour (pop : la copie de l'ancien repart à droite)
function navSlide(snap, cur, dir, sheet){
  snap.place(cur);
  const dim = navDim(cur, sheet);
  const L = dir==="push" ? navLayers(cur, snap.g, dim) : navLayers(snap.g, cur, dim);
  navTween(L, dir==="push" ? 1 : 0, dir==="push" ? 0 : 1, NAV_MS, ()=>navClean(L, snap.g));
}
// même glissement entre deux écrans réels (sans copie) : before() s'exécute avant le nettoyage
function navSlideLive(top, under, dir, before){
  const L = navLayers(top, under, null);
  navTween(L, dir==="push" ? 1 : 0, dir==="push" ? 0 : 1, NAV_MS, ()=>{ if(before) before(); navClean(L, null); });
}
// un conteneur (onglet) qui change d'écran : render() y dessine le nouvel écran
// shared : l'écran d'arrivée porte un élément partagé avec celui de départ (transition partagée, navVT)
function navGo(el, render, dir, shared){
  if(navRun) navRun();
  if(!dir || reducedMotion() || !el.animate || !el.classList.contains("active")){ render(); return; }
  if(shared && navVT(el, render, dir)) return;
  const snap = navSnap(el);
  render();
  navSlide(snap, el, dir, false);
}
// d'une vue à une autre du même onglet (Progrès ↔ Toutes les séances) ; before() prépare l'écran d'arrivée
function viewQuiet(id){ navQuiet = true; try{ switchTab(id); } finally{ navQuiet = false; } }
function navView(id, dir, before){
  const from = qs("#v-"+currentTab), to = qs("#v-"+id); if(navRun) navRun();
  const still = reducedMotion() || !from.animate, snap = still ? null : navSnap(from);
  if(dir==="push") to.scrollTop = 0;
  viewQuiet(id); if(before) before();
  if(snap) navSlide(snap, to, dir, false);
}
// Transitions partagées (View Transitions, Safari 18 et Chrome) : un élément marqué data-vt="nom" dans
// l'écran de départ et dans celui d'arrivée passe de l'un à l'autre (place, taille) pendant le glissement,
// comme la carte « Ta force » qui devient l'écran Ta force. L'écran glisse lui-même par la même API
// (CSS : ::view-transition-*(vt-screen)). Sans élément partagé visible, ou sans l'API : glissement habituel.
function navVT(el, render, dir){
  if(typeof document.startViewTransition!=="function") return false;
  const vis = x=>{ const r = x.getBoundingClientRect(); return r.width>0 && r.bottom>0 && r.top<innerHeight; };
  const pick = ()=>{ const m = new Map(); qsa("[data-vt]", el).forEach(x=>{ if(!m.has(x.dataset.vt) && vis(x)) m.set(x.dataset.vt, x); }); return m; };
  const olds = pick(); if(!olds.size) return false;
  const root = document.documentElement, named = [];
  const name = (x, n)=>{ x.style.viewTransitionName = n; named.push(x); };
  const clear = ()=>{ named.splice(0).forEach(x=>{ x.style.viewTransitionName = ""; x.style.animation = ""; }); };
  // la barre d'onglets reste au-dessus de l'écran qui glisse (sinon dessinée dessous, avec la page)
  const bar = qs(".tabbar");
  name(el, "vt-screen"); olds.forEach((x, k)=>name(x, "vt-"+k)); if(bar) name(bar, "vt-bar");
  root.classList.add("vt-nav", "vt-"+dir);
  let t;
  try{
    t = document.startViewTransition(()=>{
      clear(); render();
      name(el, "vt-screen"); if(bar) name(bar, "vt-bar");
      pick().forEach((x, k)=>{ if(olds.has(k)){ name(x, "vt-"+k); x.style.animation = "none"; } });
    });
  }catch(e){ clear(); root.classList.remove("vt-nav", "vt-"+dir); return false; }
  const end = ()=>{ if(navRun===skip) navRun = null; clear(); root.classList.remove("vt-nav", "vt-push", "vt-pop"); };
  const skip = ()=>{ try{ t.skipTransition(); }catch(e){} end(); };
  navRun = skip;
  t.finished.then(end, end);
  return true;
}
// retour en glissant depuis le bord gauche. Chaque fournisseur : host() → élément qui glisse (ou null),
// go() → affiche l'écran précédent sans animation et rend l'élément qui le porte, back() → annule
const NAV_BACKS = [];
let navDrag = null;
// Le geste remplace l'écran sous le doigt : les événements tactiles suivants visent alors un élément
// retiré du document et ne remontent plus jusqu'à lui (iOS comme les autres). On les écoute donc sur
// l'élément touché lui-même, le temps du geste.
document.addEventListener("touchstart", e=>{
  if(navDrag || e.touches.length!==1) return;
  const t = e.touches[0]; if(t.clientX>NAV_EDGE || e.target.closest && e.target.closest(".tabbar")) return; // sur la barre, on traîne la goutte
  for(const b of NAV_BACKS){ const h = b.host(); if(!h) continue;
    const tg = e.target;
    navDrag = { b, h, tg, x0:t.clientX, y0:t.clientY, on:false, pts:[], p:0, t0:e.timeStamp };
    tg.addEventListener("touchmove", navMove, { passive:false });
    tg.addEventListener("touchend", navEndEv); tg.addEventListener("touchcancel", navCancelEv);
    return;
  }
}, { passive:true, capture:true });
function navUnlisten(d){ d.tg.removeEventListener("touchmove", navMove, { passive:false }); d.tg.removeEventListener("touchend", navEndEv); d.tg.removeEventListener("touchcancel", navCancelEv); }
function navMove(e){
  const d = navDrag; if(!d) return;
  const t = e.touches[0], dx = t.clientX-d.x0, dy = t.clientY-d.y0;
  if(!d.on){
    if(Math.abs(dy)>8 && Math.abs(dy)>Math.abs(dx)){ navDrag = null; navUnlisten(d); return; }   // défilement vertical
    // geste de côté : le réclamer dès le premier mouvement, sinon iOS peut le prendre pour un défilement et l'interrompre
    if(dx>0 && dx>=Math.abs(dy) && e.cancelable) e.preventDefault();
    if(dx<6) return;
    if(navRun) navRun();
    // fournisseur « vivant » : l'écran touché glisse lui-même (pas de copie à créer au premier mouvement)
    const live = d.b.live && d.b.live();
    const snap = live ? { g:d.h, live:true, st:d.h.scrollTop, bst:(d.h.querySelector(".sheet-body")||{}).scrollTop||0, place(){} } : navSnap(d.h);
    const under = d.b.go();
    if(!under){ navDrag = null; navUnlisten(d); return; }
    snap.place(under);
    d.snap = snap; d.L = navLayers(snap.g, under, navDim(under, d.b.sheet)); d.on = true; hideTip();
  }
  if(e.cancelable) e.preventDefault();
  e.stopPropagation();
  d.p = Math.max(0, Math.min(1, dx/d.L.w)); navPose(d.L, d.p);
  d.pts.push([dx, e.timeStamp]); if(d.pts.length>12) d.pts.shift();
}
function navEndEv(e){ navDragEnd(e); }
function navCancelEv(e){ navDragEnd(e); }
function navDragEnd(e, cancel){
  const d = navDrag; navDrag = null; if(!d) return;
  navUnlisten(d);
  if(!d.on) return;
  if(e) e.stopPropagation();
  // vitesse sur les 100 dernières ms ; le petit recul du doigt qui se soulève (iOS en envoie souvent un) ne
  // compte pas : sans ça, un retour bien engagé repartait en arrière au lâcher
  const last = d.pts[d.pts.length-1], win = d.pts.filter(q=>last && last[1]-q[1]<=100), a = win[0] || d.pts[0], b = last;
  let v = a && b && b[1]>a[1] ? (b[0]-a[0])/(b[1]-a[1]) : 0;   // px/ms
  // glissé court et vif : un ou deux points seulement, la vitesse se lit depuis le premier contact
  if(win.length<2 && b && b[1]>d.t0) v = Math.max(v, b[0]/(b[1]-d.t0));
  const peak = Math.max(...win.map(q=>q[0]), 0); if(b && peak - b[0] < 14 && v<0) v = 0;
  // là où l'élan porterait l'écran : passé un quart de la largeur, le retour se fait. Un glissé normal, même interrompu
  // par iOS (touchcancel), va donc au bout ; à peine tiré, ou ramené vers la gauche, l'écran reste.
  const done = cancel!==true && !!b && (v>.3 || d.p>.6 || b[0]+v*150 > d.L.w*.25);
  const ms = Math.max(180, Math.round(NAV_MS*(done ? 1-d.p : d.p)));
  if(done) haptic(8);
  navTween(d.L, d.p, done ? 1 : 0, ms, ()=>{
    navClean(d.L, null);
    if(!done){
      const el = d.b.back();   // l'écran poussé revient, à la même position de défilement
      if(el && !d.snap.live){ el.scrollTop = d.snap.st; const bd = el.querySelector(".sheet-body"); if(bd) bd.scrollTop = d.snap.bst; }
      if(d.snap.live && el===d.snap.g) return;   // c'est l'écran lui-même : il reste
    }
    d.snap.g.remove();
  });
}
document.addEventListener("ascen:suspend", ()=>navDragEnd(null, true));
// feuilles ouvertes depuis une autre : même geste pour revenir à la précédente
NAV_BACKS.push({ sheet:true,
  host(){ return sheetShown() && sheetStack.length && sheetRestore ? sheetActive() : null; },
  // le sous-écran est gardé lui aussi : si le geste est annulé, il revient tel quel (rien n'est reconstruit)
  // l'écran d'avant est gardé (sheetKeep) : le sous-écran glisse lui-même, sans copie, et revient s'il est annulé
  live(){ const r = sheetStack[sheetStack.length-1]; return !!(r && r._el && r._el.isConnected && (r._ver===DATA_VER || r._refresh)); },
  go(){ this.again = sheetRestore; this.againBack = sheetOnBack; this.againRefresh = sheetRefresh; this.child = sheetActive();
    navQuiet = true; sheetGestureLeave = true; try{ sheetBack(); } finally{ navQuiet = false; sheetGestureLeave = false; } return sheetActive(); },
  back(){
    if(!this.again) return null;
    const child = this.child; this.child = null;
    const parent = sheetRestore, pel = sheetActive();
    if(child && child.isConnected && parent && pel){
      sheetKeep(parent, pel); sheetStack.push(parent);
      child.classList.remove("nav-leaving");
      pel.inert = true; pel.setAttribute("aria-hidden", "true"); sheetHideKept(pel, child);
      sheetRestore = this.again; sheetOnBack = this.againBack || null; sheetRefresh = this.againRefresh || null;
      overlayA11y(qs("#overlay"), true);
      return child;
    }
    navQuiet = true; try{ this.again(); } finally{ navQuiet = false; } return sheetActive();
  },
});
function confirmSheet({title,html,ok,onOk,danger}){
  openModal(`<div style="font-weight:700;font-size:calc(17rem/17);margin-bottom:6px">${esc(title)}</div>
    <div style="color:var(--label2);font-size:var(--fs-sub);line-height:1.4;margin-bottom:18px">${html||""}</div>
    <div style="display:flex;flex-direction:column;gap:8px">
      <button class="btn ${danger?"danger":""}" data-a="confirmYes">${esc(ok||"OK")}</button>
      <button class="btn ghost" data-a="closesheet" style="height:40px">Annuler</button>
    </div>`);
  qs("#overlay")._onYes = onOk;
}

// ---------- toast ----------
let toastTimer=null;
// undo (facultatif) : le message porte un bouton « Annuler » pendant 5 s (Nielsen : pouvoir revenir en arrière)
let toastUndoFn = null;
function toast(msg, ic, undo){
  const t = qs("#toast");
  t.innerHTML = (ic ? ii(ic, "t-ic") : "")+esc(msg)+(undo ? `<button class="t-undo" data-a="toastUndo">Annuler</button>` : "");
  toastUndoFn = typeof undo==="function" ? undo : null;
  t.classList.toggle("has-act", !!toastUndoFn);
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ t.classList.remove("show","has-act"); toastUndoFn = null; }, toastUndoFn ? 5000 : 2200);
}

// ---------- délégation d'actions ----------
const ACT = {
  toastUndo(){ const f = toastUndoFn; toastUndoFn = null; clearTimeout(toastTimer); qs("#toast").classList.remove("show","has-act"); if(f){ f(); sfx("seg"); } },
  retryView(d){ renderViewAnimated(d.v||currentTab); },
  // re-toucher l'onglet de l'écran affiché (Historique compris, sous Progrès) remonte en haut
  tab(d){ if(currentTab===d.id) reselectTab(); else switchTab(d.id); },
  closesheet(){ if(!sheetBack()) closeSheet(); },
  sheetBack(){ if(!sheetBack()) closeSheet(); },
  dismisssheet(){ if(Date.now()>suppressSheetClick) dismissSheet(); },
  confirmYes(){ const fn = qs("#overlay")._onYes; closeSheet(); if(fn) fn(); },
  asRun(d){ const ov = qs("#overlay"), act = ov._asActs && ov._asActs[+d.i]; closeSheet(); if(act && act.run) act.run(); },
};

// ---------- exécution des actions ----------
// Une action qui échoue (donnée inattendue, cas non prévu) ne doit ni figer l'écran ni perdre de
// données : l'erreur est notée (dernières 20, en mémoire), l'utilisateur est prévenu sobrement et
// la vue est redessinée depuis l'état enregistré. Les actions qui enregistrent quelque chose sont
// protégées contre le double appui (une série validée deux fois, une séance terminée deux fois).
const ERR_LOG = [];
let errToastAt = 0;
function appError(where, err){
  ERR_LOG.push({ at:new Date().toISOString(), where, msg:String(err && err.message || err).slice(0,200) });
  if(ERR_LOG.length>20) ERR_LOG.shift();
  if(typeof console!=="undefined") console.warn("[ASCEN]", where, err);
  if(Date.now()-errToastAt>5000){ errToastAt = Date.now(); try{ toast("Un problème est survenu. L'écran a été rechargé, aucune donnée n'est perdue.", "warn"); }catch(e){} }
}
const ONCE_ACTS = new Set(["startExpress","validateSet","finishSession","startSession","startCustom","startTemplate","pickerDone","infoAdd","addToCustom","tplEdSave","saveTemplate","saveTemplateNew","backupData","obFinish","confirmYes","holdStop","histEditSave"]);
let lastAct = { name:"", el:null, t:0 };
function runAction(name, el, e){
  const fn = ACT[name]; if(!fn) return;
  const now = Date.now();
  if(ONCE_ACTS.has(name) && lastAct.name===name && lastAct.el===el && now-lastAct.t<450){ if(e) e.preventDefault(); return; }
  lastAct = { name, el, t:now };
  try{
    const r = fn.call(ACT, el.dataset, el);
    if(r && typeof r.catch==="function") r.catch(err=>{ appError(name, err); recoverView(); });
  }catch(err){ appError(name, err); recoverView(); }
}
function recoverView(){ try{ if(typeof renderView==="function") renderView(currentTab); }catch(e){} }
window.addEventListener("error", e=>{ if(e && e.message && !/ResizeObserver|Script error/.test(e.message)) appError("window", e.error || e.message); });
window.addEventListener("unhandledrejection", e=>{ const r = e && e.reason; if(r && !/AbortError|NotAllowedError/.test(String(r.name||r))) appError("promise", r); });

document.addEventListener("click", e=>{
  // un glissement de carte ne doit pas déclencher le bouton sous le doigt
  if(typeof suppressClicksUntil!=="undefined" && Date.now()<suppressClicksUntil){ e.preventDefault(); return; }
  // bouton haptique : le libellé a déjà lancé l'action, le clic qu'il transmet à son interrupteur est ignoré
  if(e.target.classList && e.target.classList.contains("hx")) return;
  const el = e.target.closest ? e.target.closest("[data-a]") : null;
  if(!el) return;
  runAction(el.dataset.a, el, e);
  // interrupteurs : l'état lu par VoiceOver suit l'état affiché
  if(el.classList.contains("switch") && el.isConnected){ el.setAttribute("aria-checked", el.classList.contains("on")); el.removeAttribute("aria-pressed"); }
});
document.addEventListener("keydown", e=>{
  if((e.key==="Enter" || e.key===" ") && e.target && e.target.tagName==="LABEL" && /^(button|switch)$/.test(e.target.getAttribute("role")) && e.target.dataset.a){ e.preventDefault(); runAction(e.target.dataset.a, e.target, e); return; }
  // champs sans bouton propre : Entrée ferme le clavier ; recherche : idem (la liste est déjà filtrée)
  if(e.key==="Enter" && e.target && /^(tplEdName|obName|obWhy|pickerSearch)$/.test(e.target.id||"")){ e.preventDefault(); e.target.blur(); }
  if(e.key==="Enter" && e.target && e.target.id==="obDbAdd"){ e.preventDefault(); ACT.obDbAdd(); }
  if(e.key==="Enter" && e.target && e.target.id==="customEquipName"){ e.preventDefault(); ACT.addCustomEquip(); }
  if(e.key==="Enter" && e.target && e.target.id==="bodyIn"){ e.preventDefault(); ACT.bodyAdd(); }
  if(e.key==="Enter" && e.target && /^wadd-/.test(e.target.id||"")){ e.preventDefault(); ACT.addWeight({ id:e.target.id.slice(5) }); }
  if(e.key==="Enter" && e.target && (e.target.id==="nameInput" || e.target.id==="whyInput" || e.target.id==="tplName")){
    e.preventDefault(); const b = qs('.center-modal [data-a^="save"]'); if(b) b.click();
  }
});
document.addEventListener("change", e=>{
  const el = e.target.closest ? e.target.closest("[data-c]") : null;
  if(!el) return;
  runAction(el.dataset.c, el, e);
});
