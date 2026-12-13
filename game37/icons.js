// 手帳と地図で共通の小さな図章
'use strict';
const Icon=(()=>{
 const defs={
  0:'<path fill="#eb9336" d="M5 21 18 4M6 21Q4 17 5 12Q10 14 9 17Q10 13 16 14Q14 19 9 19Z"/><path fill="#ffcf54" d="M10 15Q6 13 9 7Q13 10 12 12Q16 9 20 10Q17 15 10 15Z"/><path fill="#ffed87" d="M13 10Q10 6 12 3Q16 4 15 8Q16 2 21 2Q22 9 13 10Z"/>',
  1:'<path fill="#995234" d="m2 11 11-8q7-2 8 5v5L10 21Z"/><path fill="#ed9742" d="M3 10 14 3q5-1 6 3L9 14Z"/><path d="m12 16 6-4m-6-1 5-4"/><ellipse fill="#ffcf77" cx="6.7" cy="15.5" rx="5.2" ry="5.7"/><path d="M4 15q1-4 4-1t-1 4" stroke="#c0703e"/>',
  2:'<circle cx="12" cy="12" r="10" fill="#e48b21"/><circle cx="11.5" cy="10.8" r="8.5" fill="#ffdb40"/><circle cx="11.5" cy="11" r="6" stroke="#eb9426"/><path fill="#ffffa4" stroke="none" d="M11 5 13 9 17 11 13 13 11 17 9 13 6 11 10 9Z"/>',
  3:'<path fill="#9768da" d="M13 1 21 10 11 23 3 13Z"/><path fill="#aedcff" d="M13 1 9 12 3 13Z"/><path fill="#fceaff" d="M13 1 16 10 9 12Z"/><path fill="#6c50cf" d="M16 10 11 23 9 12Z"/><path d="M16 10H21"/>',
  crown:'<path fill="#ea8e2a" d="M4 18 1 6 8 10 12 3 16 10 23 6 20 18Z"/><path fill="#ffdc5b" stroke="none" d="M4 9 9 12 12 5 16 12 21 9 19 15H5Z"/><path fill="#fff390" d="M4 17H20V20H4Z"/><path fill="#d3443c" d="m12 9 2 3-2 3-2-3Z"/>',
  bell:'<circle cx="12" cy="4" r="2" fill="#ffd04e"/><circle cx="12" cy="19" r="3" fill="#e8a340"/><path fill="#ffb832" d="M3 17C8 13 2 5 12 5S16 13 21 17V19H3Z"/><path d="M8 13Q8 7 11 8M5 17H18" stroke="#fff79e" stroke-width="2.5"/>',
  hammer:'<path d="m3 18 12-12 4 4L6 22H3Z" fill="#bc6639"/><path fill="#a2c8d2" d="m9 5 4-4 10 10-5 5-4-6Z"/><path d="M12 5 14 3 20 9" stroke="#fffeed" stroke-width="2"/>',
  mail:'<path fill="#e4a45a" d="M2 5H22V19H2Z"/><path fill="#ffebb1" d="M2 19 12 10 22 19Z"/><path fill="#fff7d4" d="M2 5H22L12 14Z"/><circle cx="12" cy="13" r="3" fill="#e14d33"/>',
  flag:'<path d="M5 22V2M6 3C12 1 14 7 21 4L19 9 21 13Q17 15 13 13T6 12Z" fill="#e55047"/><path d="M8 5v4" stroke="#fff1a3"/>',
  people:'<circle fill="#f9ce78" cx="15.5" cy="8" r="4"/><path d="M11 19Q10 11 16 11T22 19Z" fill="#ce8d43"/><circle fill="#ffdf94" cx="8" cy="7" r="4.6"/><path d="M1 20Q1 12 8 12T15 20Z" fill="#ffcb67"/>',
  wind:'<path d="M2 9H15Q22 8 19 4T13 5M3 13H19Q24 13 21 17M6 17H12Q16 17 14 20T10 20"/>',
  view:'<path d="M1 12Q12 -3 23 12Q12 27 1 12Z"/><circle cx="12" cy="12" r="4"/>',
  sound:'<path d="M3 9H7L13 4V20L7 15H3ZM17 8Q21 12 17 16M20 5Q26 12 20 19"/>',
  off:'<path d="M3 9H7L13 4V20L7 15H3ZM17 9L22 15M22 9L17 15"/>',
  menu:'<path d="M3 5H21M3 12H21M3 19H21"/>',
  back:'<path d="M4 9H16A5 5 0 0 1 16 19H10M9 3 3 9 9 15"/>',
  cross:'<path d="m5 5 14 14M5 19 19 5"/>',arrow:'<path d="M9 5 16 12 9 19"/>',
  repeat:'<path d="M5 10Q10 -1 20 8H15M20 8V3M19 14Q14 25 4 16H9M4 16V21"/>',
  tick:'<path d="M3 12 9 18 21 5"/>',
  plus:'<path d="M4 12H20M12 4V20"/>',
  pin:'<path d="M12 22Q-4 3 12 2T12 22Z"/><circle cx="12" cy="9" r="2"/>',
  book:'<path d="M2 4Q7 3 12 6Q17 3 22 4V19Q17 18 12 21Q7 18 2 19ZM12 6V21"/>'
 };
 return id=>'<svg class="ico" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" '+(Object.keys(defs).indexOf(String(id))<10?'stroke="#4a3040" stroke-width="1.35"':'stroke="currentColor" stroke-width="2.25"')+'>'+defs[id]+'</svg>';
})();
