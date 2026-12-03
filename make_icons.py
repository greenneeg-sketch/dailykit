from pathlib import Path
icons={
'pdf-merge':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'pdf-split':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'pdf-delete':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'batch-images':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'id-photo':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'signature':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'vat':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'pay':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'business-days':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'text-diff':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'replace':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',
'metadata':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7 12h10M12 7v10"/>',

'pdf-jpg':'<path d="M6 2h8l4 4v16H6zM14 2v5h4M9 16l2-3 2 2 2-3M9 10h3"/>',
'timer':'<circle cx="12" cy="14" r="8"/><path d="M9 2h6M12 2v4M18 7l2-2M12 10v5l3 2"/>',
'stopwatch':'<circle cx="12" cy="14" r="8"/><path d="M9 2h6M12 10v4l-3 3M19 6l2 2"/>',
'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
'dday':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 15h3M8 18h6"/>',
'date':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M12 13v5M9.5 15.5h5"/>',
'age':'<path d="M4 12h16v8H4zM4 16c2 3 4-3 6 0s4-3 6 0 4 0 4 0M8 12V8M16 12V8M12 12V6M8 4v1M16 4v1M12 2v1"/>',
'world':'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6h14M5 18h14"/>',
'discount':'<circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M5 19L19 5"/>',
'unit':'<path d="M12 3v18M5 21h14M4 7h16M6 7l-4 8h8L6 7ZM18 7l-4 8h8l-4-8Z"/>',
'bundle':'<rect x="3" y="8" width="8" height="12" rx="1"/><path d="M7 8V5h10v5M14 15h8M18 11v8"/>',
'split':'<circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/><path d="M4 12h16"/>',
'compress':'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 5v3H5M16 5v3h3M8 19v-3H5M16 19v-3h3"/>',
'resize':'<path d="M9 3H3v6M15 21h6v-6M3 3l7 7M21 21l-7-7M14 3h7v7M3 14v7h7"/>',
'crop':'<path d="M7 2v15h15M2 7h15v15M10 3h11v11"/>',
'convert':'<path d="M4 7h16l-4-4M20 17H4l4 4M20 7v4M4 17v-4"/>',
'redact':'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h3M7 13h10M7 16h10"/>',
'wheel':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M6 6l4.5 4.5M13.5 13.5L18 18M6 18l4.5-4.5M13.5 10.5L18 6"/>',
'draw':'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
'teams':'<circle cx="8" cy="8" r="3"/><path d="M2 20v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6M18 14a5 5 0 0 1 4 5v1"/>',
'food':'<path d="M4 3v6a3 3 0 0 0 6 0V3M7 3v18M17 3v9h4M21 3v18M17 3c-3 4-3 9 0 9"/>',
'count':'<path d="M3 5h12M9 5v15M5 20h8M17 11h5M17 16h5M19 8v12"/>',
'clean':'<path d="M4 5h16M4 10h11M4 15h8M16 14l5 5M14 18l4-4 4 4-4 4h-4Z"/>',
'dedupe':'<path d="M4 5h16M4 10h16M4 15h8M4 20h8M16 15l5 5M21 15l-5 5"/>',
'compound':'<path d="M3 3v18h18M6 16l5-5 4 2 6-8M17 5h4v4"/>',
'exchange':'<path d="M3 7h17l-4-4M21 17H4l4 4"/><path d="M12 10v4M10 11h4M10 13h4"/>',
'gold':'<path d="M7 6h10l5 13H2L7 6ZM7 6l5 13M17 6l-5 13M5 12h14"/>',
'crypto':'<circle cx="12" cy="12" r="9"/><path d="M9 7h5a2.5 2.5 0 0 1 0 5H9h6a2.5 2.5 0 0 1 0 5H9V7ZM11 5v2M14 5v2M11 17v2M14 17v2"/>',
'morse':'<path d="M3 8h.01M7 8h.01M11 8h.01M15 8h6M3 16h6M13 16h.01M17 16h.01M21 16h.01" stroke-width="3"/>'}
icons.update({new:icons[old] for new,old in {'units':'exchange','qr':'draw','percent':'discount','savings':'compound','loan':'unit','photo-pdf':'convert','color':'redact','password':'count','interval':'timer','checklist':'clean'}.items()})
icons.update({new:icons[old] for new,old in {'pdf-merge': 'photo-pdf', 'pdf-split': 'crop', 'pdf-delete': 'dedupe', 'batch-images': 'convert', 'id-photo': 'crop', 'signature': 'count', 'vat': 'discount', 'pay': 'unit', 'business-days': 'date', 'text-diff': 'teams', 'replace': 'exchange', 'metadata': 'redact'}.items()})
icons.update({'stock-average':icons['compound'],'spelling':icons['count']})
icons['saju-lottery']=icons['wheel']
Path('dist/icons.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg">'+''.join('<symbol id="'+k+'" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+v+'</g></symbol>' for k,v in icons.items())+'</svg>')
