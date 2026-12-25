/* =====================================================================
   icons.js — FLAT LINE ICONS (drawn for this game, free to use)
   ---------------------------------------------------------------------
   Each icon is a tiny drawing on a 24×24 grid, written in SVG "path"
   language: M = move pen to x,y · L/l = line to · h/v = horizontal /
   vertical line · a/A = arc · z = close the shape. Lowercase letters
   mean "relative to where the pen is".
   The icon takes the text colour of whatever it sits in
   (stroke="currentColor"), so CSS decides its colour.

   Use:  Icon('truck')  →  an <svg> string you can put in HTML.
   ===================================================================== */

const Icon = (() => {
  const P = {
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
    'trending-up': '<path d="M3 17l6-6 4 4 8-8M14 7h7v7"/>',
    gem: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20M10 3 8 9l4 12 4-12-2-6"/>',
    anchor: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M8 11h8M5 14a7 7 0 0 0 14 0"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    'arrow-left': '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    'chevron-right': '<path d="M9 6l6 6-6 6"/>',
    'chevron-down': '<path d="M6 9l6 6 6-6"/>',
    store: '<path d="M4 4h16l1.5 5h-19z"/><path d="M5 9v11h14V9M10 20v-6h4v6"/>',
    car: '<path d="M5 11l1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><rect x="3" y="11" width="18" height="6" rx="2"/><path d="M6 17v2M18 17v2"/><circle cx="7.5" cy="14" r=".8"/><circle cx="16.5" cy="14" r=".8"/>',
    taxi: '<path d="M10 2.5h4v2.5"/><path d="M5 12l1.5-4.5A2 2 0 0 1 8.4 6h7.2a2 2 0 0 1 1.9 1.5L19 12"/><rect x="3" y="12" width="18" height="6" rx="2"/><path d="M6 18v2M18 18v2"/><circle cx="7.5" cy="15" r=".8"/><circle cx="16.5" cy="15" r=".8"/>',
    robot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M1.5 13v3M22.5 13v3M9 16.5h6"/><circle cx="12" cy="3" r="1"/><circle cx="9" cy="12.5" r=".8"/><circle cx="15" cy="12.5" r=".8"/>',
    train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M12 3v8M8 17l-2.5 4M16 17l2.5 4"/><circle cx="8.8" cy="14" r=".6"/><circle cx="15.2" cy="14" r=".6"/>',
    truck: '<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
    factory: '<path d="M3 21V10l5 3v-3l5 3v-3l5 3V4h3v17z"/><path d="M7 17h2M12 17h2"/>',
    crane: '<path d="M4 21h8M7 21V3l13 4H7M18 7v5"/><rect x="16" y="12" width="4" height="3"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    laptop: '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>',
    bank: '<path d="M3 10l9-6 9 6M5 10v8M9.7 10v8M14.3 10v8M19 10v8M3 21h18"/>',
    droplet: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    plane: '<path d="M21 15.5l-8-4.5V5a1 1 0 0 0-2 0v6l-8 4.5v2l8-2.5V19l-2 1.5V22l3-1 3 1v-1.5L13 19v-4z"/>',
    barrel: '<ellipse cx="12" cy="5" rx="6" ry="2"/><path d="M6 5v14c0 1.1 2.7 2 6 2s6-.9 6-2V5M6 10c0 1.1 2.7 2 6 2s6-.9 6-2M6 15c0 1.1 2.7 2 6 2s6-.9 6-2"/>',
    flame: '<path d="M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 1.5 1 2.5 2.5 3 4 .5-3-1-6 0-8z"/>',
    'map-pin': '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    merge: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 8v8M6 8c0 4 4 4 10 4"/>',
    watch: '<circle cx="12" cy="12" r="6"/><path d="M12 9.5V12l1.8 1.2M8.8 6.9L9.5 2h5l.7 4.9M8.8 17.1l.7 4.9h5l.7-4.9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    coins: '<circle cx="9" cy="9" r="6"/><path d="M14.5 6.6A6 6 0 1 1 6.6 14.5"/>',
    receipt: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c.9 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.8.7-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.4-4-7.8-9-7.8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    checklist: '<path d="M3.5 6l1.7 1.7L8.5 4.5M3.5 13l1.7 1.7 3.3-3.2M12 6.5h8.5M12 13.5h8.5M12 20h8.5M4.5 20h3"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    alert: '<path d="M12 3.5l9.5 17h-19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    wrench: '<path d="M15 4a5 5 0 0 0-4.6 6.9L3 18.3 5.7 21l7.4-7.4A5 5 0 0 0 20 9l-3 3-3-1-1-3 3-3a5 5 0 0 0-1-1z"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-9 8"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    shirt: '<path d="M8 3L3 6l2 5 3-1v11h8V10l3 1 2-5-5-3c0 2-1.5 3-4 3S8 5 8 3z"/>',
    rocket: '<path d="M12 2c4 2 6 6 6 10l-3 4H9l-3-4c0-4 2-8 6-10z"/><circle cx="12" cy="9" r="2"/><path d="M9 16l-2 5 3-1M15 16l2 5-3-1"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4a3.5 3.5 0 0 0 4 4.5M16 6h4a3.5 3.5 0 0 1-4 4.5M12 13v4M9 21h6M10 17h4v4"/>',
    activity: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="M9 14.2L7.5 21l4.5-2.5 4.5 2.5-1.5-6.8"/>',
    pencil: '<path d="M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4"/>',
    news: '<path d="M4 4h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v9a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3M4 4v4h4M4 13a8 8 0 0 0 14.9 3M20 20v-4h-4"/>',
    hash: '<path d="M5 9h14M5 15h14M10 3L8 21M16 3l-2 18"/>',
    parking: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9.5 17V7h3.5a3 3 0 0 1 0 6H9.5"/>',
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
    'bar-chart': '<path d="M4 20V11M10 20V4M16 20v-7M2 20h20"/>',
    external: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    pin: '<path d="M9 3h6l-1 6 4 4H6l4-4z"/><path d="M12 13v8"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    cog: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    zap: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    seat: '<path d="M8 3h5a2 2 0 0 1 2 2v8H8zM5 13h12l2 5H5zM7 18v3M17 18v3"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="7.5" r="1.2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
    box: '<path d="M12 3l9 4.5v9L12 21l-9-4.5v-9z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    // Mining, Power company, Chip maker, AI lab
    pickaxe: '<path d="M5 6c5-3.5 11-2 15 4M4 20L14 7.5"/><path d="M5 6c3.500 0 6 .5 8.500 1.800M20 10c-1.500-1.200-3-2-5-2.300"/>',
    atom: '<circle cx="12" cy="12" r="1.3"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(120 12 12)"/>',
    cloud: '<path d="M7 18.500a4.500 4.500 0 0 1-.500-9 6 6 0 0 1 11.500 1.500 3.800 3.800 0 0 1-.500 7.500z"/>',
    wind: '<path d="M3 9h11a2.500 2.500 0 1 0-2.500-2.500M3 13h15a2.500 2.500 0 1 1-2.500 2.500M3 17h8a2 2 0 1 1-2 2"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4" rx=".5"/><path d="M9.500 3v3M14.500 3v3M9.500 18v3M14.500 18v3M3 9.500h3M3 14.500h3M18 9.500h3M18 14.500h3"/>',
    brain: '<path d="M12 5a3 3 0 0 0-5.800-.5A3.200 3.200 0 0 0 4 10a3.500 3.500 0 0 0 1 6 3.200 3.200 0 0 0 7 2zM12 5a3 3 0 0 1 5.800-.5A3.200 3.200 0 0 1 20 10a3.500 3.500 0 0 1-1 6 3.200 3.200 0 0 1-7 2zM8.500 10.500c1.200 0 2 .8 2 2M15.500 10.500c-1.200 0-2 .8-2 2"/>',
    // Ride-hailing app
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    megaphone: '<path d="M4 10v4h3l9 4V6L7 10zM7 14l1.5 6h2.5l-1.5-5M19 9.5a3.5 3.5 0 0 1 0 5"/>',
    // Real estate: categories and improvements
    utensils: '<path d="M6 3v6a2 2 0 0 0 4 0V3M8 3v18M17 21V3c-2 1.5-3 4-3 7s1 4 3 4"/>',
    sofa: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM5 18v2M19 18v2"/>',
    wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r=".8"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    bed: '<path d="M3 6v14M3 16h18v4M21 16v-4a3 3 0 0 0-3-3h-8v7"/><circle cx="6.5" cy="11.5" r="1.8"/>',
    tower: '<path d="M12 2v3M9 21V8l3-3 3 3v13M5 21V12h4M15 12h4v9M3 21h18M11.5 10h1M11.5 13.5h1M11.5 17h1"/>',
    // Farm and Food giant
    sprout: '<path d="M12 21v-9M12 12C12 8 9 5 4 5c0 4 3 7 8 7zM12 14c0-4 3-7 8-7 0 4-3 7-8 7zM7 21h10"/>',
    leaf: '<path d="M5 19C5 10 10 4 20 4c0 10-6 15-15 15zM5 19l8-8"/>',
    wheat: '<path d="M12 22V8M12 8c-2-1-3-3-3-5 2 1 3 3 3 5zM12 8c2-1 3-3 3-5-2 1-3 3-3 5zM12 13c-2.500-.5-4-2.500-4-4.500 2.500.5 4 2.500 4 4.500zM12 13c2.500-.5 4-2.500 4-4.500-2.500.5-4 2.500-4 4.500zM12 18c-2.500-.5-4-2.500-4-4.500 2.500.5 4 2.500 4 4.500zM12 18c2.500-.5 4-2.500 4-4.500-2.500.5-4 2.500-4 4.500z"/>',
    circle: '<ellipse cx="12" cy="13" rx="8" ry="6.500"/><path d="M9 11h.01M14 14h.01M11 16h.01"/>',
    heart: '<path d="M12 20s-8-4.800-8-10.500A4.500 4.500 0 0 1 12 7a4.500 4.500 0 0 1 8 2.500C20 15.200 12 20 12 20z"/>',
    grapes: '<path d="M12 6V3l3-1"/><circle cx="9" cy="9" r="2.500"/><circle cx="15" cy="9" r="2.500"/><circle cx="12" cy="13.500" r="2.500"/><circle cx="7.500" cy="14" r="2.200"/><circle cx="16.500" cy="14" r="2.200"/><circle cx="12" cy="18.500" r="2.300"/>',
    // Resort group
    palm: '<path d="M13 8c0-2.760-2.460-5-5.500-5S2 5.240 2 8h2l1-1 1 1h4M13 7.140A5.820 5.820 0 0 1 16.500 6c3.040 0 5.500 2.240 5.500 5h-3l-1-1-1 1h-3M5.890 9.710c-2.150 2.150-2.300 5.470-.350 7.430l7.770-7.780c-1.950-1.960-5.270-1.800-7.420.350M11 15.500c.500 2.500-.170 4.500-1 6.500h4c2-5.500-.500-12-1-14"/>',
    mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
    // Theme park and Hospital group
    ferris: '<circle cx="12" cy="10" r="7.500"/><circle cx="12" cy="10" r="1.500"/><path d="M12 2.500v6M12 11.500v6M4.500 10h6M13.500 10h6M11 11.500 7.500 21.500M13 11.500l3.500 10M5.500 21.500h13"/>',
    carousel: '<path d="M3 9l9-6 9 6zM12 9v11M6 9v7M18 9v7M4 20h16"/><circle cx="6" cy="14.500" r="1.500"/><circle cx="18" cy="12.500" r="1.500"/>',
    coaster: '<path d="M2 19c4 0 4-14 8-14 4 0 3 9 6 9s3-4 6-4M6 13v7M10 5v15M14 12v8M18 13v7M2 21h20"/>',
    castle: '<path d="M4 21V9h3v3h3V6h4v6h3V9h3v12zM10 21v-4a2 2 0 0 1 4 0v4M12 6V2l3 1.500-3 1.500"/>',
    hospital: '<path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16M3 21h18M12 6.500v6M9 9.500h6M10 21v-4h4v4"/>',
    stethoscope: '<path d="M6 3H4v5a5 5 0 0 0 10 0V3h-2M9 13v2a5 5 0 0 0 10 0v-2"/><circle cx="19" cy="11" r="2"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 7.700 20 17M8.500 16.300 20 7"/>',
    baby: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500c-1.500 1.500-.5 3.500 1.500 3M9 11.500h.01M15 11.500h.01M9 15.500c1.800 1.500 4.200 1.500 6 0"/>',
    ribbon: '<path d="M7 21 14.500 9c1.500-2.500.5-6-2.500-6S8 6.500 9.500 9L17 21"/>',
    // Pharma company and Media group
    pill: '<path d="M10.500 20.500a5 5 0 0 1-7-7l10-10a5 5 0 0 1 7 7zM8.500 8.500l7 7"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5"/>',
    // TV network and Telecom
    tv: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 2.500 12 7l4-4.500M8 21.500h8"/>',
    moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500z"/>',
    antenna: '<path d="M12 9v12M8 21h8M8.500 12.500a5 5 0 0 1 0-7M15.500 5.500a5 5 0 0 1 0 7M5.500 15.500a9 9 0 0 1 0-13M18.500 2.500a9 9 0 0 1 0 13"/><circle cx="12" cy="9" r="1"/>',
    basket: '<path d="M3 10h18l-2 10H5zM7 10l4-6M17 10l-4-6M9 14v3M12 14v3M15 14v3"/>',
    cart: '<path d="M2.5 4h2.6l2.3 11h10.4l2.2-8H6"/><circle cx="9" cy="19" r="1.4"/><circle cx="16.5" cy="19" r="1.4"/>',
    selfdrive: '<path d="M5 14l1.4-3.6A2 2 0 0 1 8.3 9h7.4a2 2 0 0 1 1.9 1.4L19 14"/><rect x="3" y="14" width="18" height="5" rx="2"/><path d="M6 19v2M18 19v2M9.5 5.5a3.6 3.6 0 0 1 5 0M7.5 3a6.6 6.6 0 0 1 9 0"/>',
  };

  // Icon('truck') or Icon('truck', 28) for a bigger one.
  return function Icon(name, size = 22) {
    const body = P[name] || P.info;
    return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };
})();
