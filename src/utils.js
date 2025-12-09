
// src/utils.js
export function computeAggregatesFromSegments(segments) {
  const totals = { productive: 0, unproductive: 0, neutral: 0, idle: 0 }
  for (const s of segments) {
    const minutes = (new Date(s.end).getTime() - new Date(s.start).getTime()) / 60000
    totals[s.type] = (totals[s.type] || 0) + minutes
  }
  Object.keys(totals).forEach(k => totals[k] = Math.round(totals[k]))
  return totals
}



// NEW: compute global domain across graphA buckets and graphB segments
export function computeGlobalDomain(graphA5min = [], rawGraphBHours = [], paddingMinutes = 1) {
  const aTs = graphA5min.map(d => Number(d.ts)).filter(Boolean)
  const segStarts = rawGraphBHours.flatMap(h => h.segments.map(s => new Date(s.start).getTime()))
  const segEnds = rawGraphBHours.flatMap(h => h.segments.map(s => new Date(s.end).getTime()))

  const all = [...aTs, ...segStarts, ...segEnds].filter(Boolean)
  if (!all.length) {
    const now = Date.now()
    return { min: now - 60 * 60 * 1000, max: now + 60 * 60 * 1000 }
  }
  const min = Math.min(...all)
  const max = Math.max(...all)

  const pad = (paddingMinutes || 1) * 60 * 1000
  return { min: min - pad, max: max + pad }
}

export function prepareGraphAFromSegments(segments, bucketMinutes = 5) {
  // placeholder - not used in these patches
  return []
}
