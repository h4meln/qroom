/* Icone dell'interfaccia, disegnate su griglia 24 × 24. */
(() => {
  const paths={
    folder:'M3 19V5q0-2 2-2h5l2 3h7q2 0 2 2v2M3 19l3-9h16l-3 10H4Z',
    save:'M5 3h11l5 5v11q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM7 3v6h9V3M7 21v-8h10v8',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9.1 9a3 3 0 1 1 4.7 2.45Q12 12.6 12 14m0 3h.01',
    undo:'m8 5-5 5 5 5M3 10h11q7 0 7 8',
    redo:'m16 5 5 5-5 5m5-5H10q-7 0-7 8',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    link:'m10 7 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3m1 8 8-8',
    text:'M4 7V4h16v3M12 4v16m-4 0h8',
    wifi:'M2 8q10-8 20 0M5.5 12q6.5-5.5 13 0M9 16q3-2.6 6 0M12 20h.01',
    contact:'M6 3h13q2 0 2 2v14q0 2-2 2H6q-2 0-2-2V5q0-2 2-2ZM2 8h4m-4 8h4m10-6a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0Zm-7 7c1-3.5 8-3.5 9 0',
    email:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM2 7l10 7 10-7',
    sms:'M5 3h14q2 0 2 2v11q0 2-2 2H9l-6 4V5q0-2 2-2ZM8 9h8m-8 4h5',
    globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-6 0a4 10 0 1 1-8 0 4 10 0 1 1 8 0ZM2 12h20',
    dice:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM8 8h.1m3.9 4h.1m3.9 4h.1M8 16h.1m7.9-8h.1',
    style:'M3 3h7v7H3Zm0 11h7v7H3Zm11 0h7v7h-7Zm7-7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
    paint:'M12 2a10 10 0 1 0 0 20c4 0 2.5-3 2-4.5-1-3 1-3.5 4-3.5 6 0 5-12-6-12ZM7 10h.2M11 6.7h.2M16 8h.2M7 15h.2',
    image:'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l6-6 5 5 3-3 4 4M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
    frame:'M2 8V3h5m10 0h5v5m0 8v5h-5m-10 0H2v-5m5-8h10v8H7Z',
    sliders:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0Zm6 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM7 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0Z',
    lock:'M7 10V7a5 5 0 0 1 10 0v3M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM12 14v3',
    expand:'M3 9V3h6m6 0h6v6m0 6v6h-6M9 21H3v-6',
    eye:'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    check:'m5 12 4 4 10-10',
    ok:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM8 12l3 3 5-6',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
    upload:'M12 15V3m-5 5 5-5 5 5M4 16v3q0 2 2 2h12q2 0 2-2v-3',
    copy:'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1',
    shield:'m12 2 8 3v6q0 7-8 11-8-4-8-11V5Zm-4 10 3 3 5-6',
    x:'M6 6l12 12M6 18 18 6',
    warn:'M12 3 2 21h20ZM12 9v5m0 3h.01',
    plus:'M4 12h16M12 4v16',blank:'M3 3l18 18M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Z'
  };
  Qroom.icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name==='check'?2.7:1.85}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=Qroom.icon(i.dataset.icon));
})();
