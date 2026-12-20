// ボタンにも地図にも同じ形が現れるようにする
const Art=(()=>{
  const paths={
    next:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
    back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
    close:'<path d="M5 5l14 14M5 19 19 5"/>',
    tick:'<path stroke-width="3" d="m4 12 5 5L20 6"/>',
    tree:'<path d="M4 21q10-2 7-10M20 21q-9-1-7-11m-1 5L7 9m6 4 5-5M5 15C1 14 0 9 4 8Q4 4 8 4q4-6 8 0 5 0 5 5 4 4-2 6"/>',
    book:'<path d="M12 6Q7 3 2 4v15q5-1 10 2 5-3 10-2V4q-5-1-10 2v15M5 9l4 1m6 0 4-1"/>',
    map:'<path d="M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6 3V6"/>',
    home:'<path d="m2 11 10-9 10 9M5 10v11h14V10M10 21v-7h4v7"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 9a3.2 3.2 0 1 1 5 2.5q-2 1-2 2.5m0 3v.1" stroke-width="2.4"/>',
    audio:'<path d="M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12"/>',
    silent:'<path d="M3 9h4l6-5v16l-6-5H3zm13 0 6 6m-6 0 6-6"/>',
    menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
    leaf:'<path d="M6 17Q-1 7 21 3q0 20-14 15M3 21 15 10"/>',
    song:'<path d="M10 17V5l10-2v12M10 8l10-2"/><g fill="currentColor"><ellipse cx="7" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="15" rx="3" ry="2.5"/></g>',
    drop:'<path fill="#49bede" stroke="#167896" d="M12 2c1 4 7 8 7 13a7 7 0 0 1-14 0c0-5 6-9 7-13Z"/><path stroke="white" d="M8.5 15q0-2 2-4"/>',
    star:'<path fill="currentColor" d="M12 1Q13 11 22 12 13 13 12 23 11 13 2 12 11 11 12 1Z"/>',
    again:'<path d="M19 7A8.5 8.5 0 1 0 20 15M19 3v5h-5"/>',
    swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',
    plus:'<path d="M4 12h16m-8-8v16"/>',
    compass:'<circle cx="12" cy="12" r="10"/><path fill="currentColor" d="M17 6l-3 8-7 4 3-8Z"/>',
    flower:'<path d="M12 6C8-3 2 4 6 9c-8-1-5 9 2 6-4 8 7 9 6 1 7 6 11-4 3-5 7-6-2-11-5-5Z"/><circle cx="12" cy="11" r="2"/>'
  };
  const icon=(type,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[type]+'</svg>';
  const sprig='<g fill="currentColor"><path d="M0 30Q50 45 102 22Q53 42 0 27M11 31Q-1 21-15 24Q-6 34 11 31M33 34Q16 30 9 13Q24 14 33 34M43 34Q29 41 13 39Q25 47 43 34M51 33Q51 19 33 10Q34 27 51 33M68 32Q75 26 77 12Q62 19 68 32M85 30Q78 35 68 42Q80 44 85 30"/><circle cx="59" cy="26" r="3"/><circle cx="88" cy="19" r="2.5"/></g>';
  const crown='<svg viewBox="-20 0 250 60" class="crown" aria-hidden="true">'+sprig+'<g transform="translate(210) scale(-1,1)">'+sprig+'</g><path fill="#c18d32" d="M105 2Q86 25 105 37Q124 25 105 2M105 42l4 6-4 7-4-7Z"/><path d="M105 11Q97 25 104 29" fill="none" stroke="#fff8d6" stroke-width="2"/></svg>';
  return {icon,crown};
})();
