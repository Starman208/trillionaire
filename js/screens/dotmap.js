/* =====================================================================
   screens/dotmap.js — A MAP MADE OF DOTS (Railway, Delivery giant)
   ---------------------------------------------------------------------
   View.dotMap(map, lines, spots)
     map    from the data file: { lon, lat, dLon, dLat, rows }
     lines  [{ a, b, on }]   a, b = things with lon and lat; on = finished
     spots  [{ at, on, text }]  on = yours; text = a label under it ('' = none)
   One dot is one unit wide, so a place's spot is just (degrees from the
   edge) ÷ (degrees per dot).
   ===================================================================== */
View.dotMap = (map, lines, spots) => {
  const W = map.rows[0].length, H = map.rows.length;
  const x = p => ((p.lon - map.lon) / map.dLon).toFixed(2), y = p => ((map.lat - p.lat) / map.dLat).toFixed(2);
  // All land in one path: "move there, draw a line of no length" = a round dot.
  const land = map.rows.map((r, j) => [...r].map((k, i) => (k === '#' ? `M${i + 0.5} ${j + 0.5}h0` : '')).join('')).join('');
  const k = W / 31;                    // the world has more dots, so its spots must be bigger
  return `<svg class="dotmap" viewBox="0 0 ${W} ${H}" aria-hidden="true">
    <path class="land" d="${land}"/>
    ${lines.map(l => `<line class="${l.on ? 'on' : ''}" x1="${x(l.a)}" y1="${y(l.a)}" x2="${x(l.b)}" y2="${y(l.b)}"/>`).join('')}
    ${spots.map(p => `<circle class="${p.on ? 'on' : ''}" cx="${x(p.at)}" cy="${y(p.at)}" r="${0.5 * k}"/>${p.text ? `<text x="${x(p.at)}" y="${(Number(y(p.at)) + 1.5 * k).toFixed(2)}" font-size="${k}">${p.text}</text>` : ''}`).join('')}</svg>`;
};
