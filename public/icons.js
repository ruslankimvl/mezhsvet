// Рисованные значки: умения, вещи, кнопки
const S=(p,f='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}${f}</svg>`;
const F=(d,c,o=1)=>`<path d="${d}" fill="${c}" stroke="none" opacity="${o}"/>`,P=(d,c)=>`<path d="${d}"${c?` stroke="${c}"`:''}/>`;
export const ICON={
 guard:[S(F('M19 3l-1 4-9 9-2-2 9-9z','#e8edf2')+P('M5 13l6 6M8 16l-4 4','#ffce7a')),
  S(P('M20 12a8 8 0 1 1-3-6.2','#ffce7a')+F('M20 2v6h-6z','#ffce7a')+P('M12 8v8M8 12h8','#ffe9c0')),
  S(F('M9 4l7 2v6c0 4-3 6-7 8-3-1.500-5-4-5-8V6z','#d98a4e')+P('M18 8l4 4-4 4','#ffe9c0')),
  S(F('M12 2l8 3v7c0 5-4 8-8 10-4-2-8-5-8-10V5z','#ffb14a')+P('M12 6v11M8 10h8','#fff3dc')),
  S(P('M4 18h16M6 18a6 6 0 0 1 12 0','#ffce7a')+P('M12 3v5M4.500 7l3 3.500M19.500 7l-3 3.500','#fff3dc'))],
 mage:[S(F('M13 2L6 13h5l-1 9 8-12h-5z','#ffe08a')),
  S(F('M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 2-5 1-9z','#ff8a3a')+F('M12 13c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z','#ffe08a')),
  S(P('M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M9 4l3 3 3-3M9 20l3-3 3 3','#a8e4ff')),
  S(F('M12 21C4 15 3 11 3 8.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 9 1.500C21 11 20 15 12 21z','#8fe08a')+P('M12 9v7M8.500 12.500h7','#f4ffe8')),
  S(F('M15 9l2 4 4 .5-3 3 1 4.500-4-2-4 2 1-4.500-3-3 4-.5z','#ffe9a8')+P('M3 3l7 7M9 2l4 5M2 9l5 4','#a9c4ff'))],
 blade:[S(F('M20 3l-1 4-7 7-2-2 7-7z','#e8edf2')+F('M4 3l1 4 4 4 1.500-1.500-4-4z','#e8edf2',.7)+P('M8 13l3 3M9.500 14.500L5 19','#d9b8ff')),
  S(F('M15 3a9 9 0 1 0 6 12A8 8 0 0 1 15 3z','#a47be0')+P('M15 10h6M18 7l3 3-3 3','#f0e4ff')),
  S(P('M12 21L4 8M12 21L8 5M12 21V3M12 21l4-16M12 21l8-13','#e8edf2')),
  S(F('M12 2c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12z','#8fd06a')+P('M10 17a3 3 0 0 0 3 1','#f0ffe0')),
  S(P('M3 6l15 3M3 11l18-3M4 16l16-2M8 20l12-9','#e2ccff'))],
 dodge:S(P('M4 17c3-8 8-10 15-9M15 4l5 4-5 4','#ffe9c0')+P('M3 21h9','#ffe9c0')),pot:S(P('M9 2h6M10 2v5l-4 8a5 5 0 0 0 4.500 7h3A5 5 0 0 0 18 15l-4-8V2')+F('M7.500 14h9l.8 2a4 4 0 0 1-3.800 5h-3a4 4 0 0 1-3.800-5z','#e8604a')),
 horse:S(P('M5 21c0-6 1-8 4-10L7 8l3-1 1-4 3 3c4 1 6 4 6 8l-3 1-3-2c-1 3 0 5 1 8','#ffe9c0')+'<circle cx="13.500" cy="8.500" r=".6" fill="#ffe9c0"/>'),bag:S(P('M5 9h14l1 11H4zM8 9V7a4 4 0 0 1 8 0v2M9 13h6')),map:S(P('M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15')),chat:S(P('M4 4h16v12H10l-5 4v-4H4z')),gear:S(P('M4 7h9M17 7h3M4 17h3M11 17h9')+'<circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>'),
 w_guard:S(P('M20 3l-1 4-9 9-2-2 9-9zM5 13l6 6M8 16l-4 4')),w_mage:S(P('M5 21L15 9')+'<circle cx="17" cy="6.500" r="3.500"/>'),w_blade:S(P('M20 3l-1 4-7 7-2-2 7-7zM8 13l3 3M9 15l-5 5')),i1:S(P('M8 3l4 2 4-2 5 4-3 4v10H6V11L3 7z')),i2:S('<circle cx="12" cy="15" r="6"/>'+P('M9 5l3-3 3 3-3 4z'))};
export const itemIcon=i=>i.s===0?ICON['w_'+i.c]:ICON['i'+i.s];
