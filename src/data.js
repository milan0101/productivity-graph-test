// src/data.js
// Programmatic dummy data generator for the productivity graphs.
// Produces rawGraphA5Min (5-min buckets) and rawGraphBHours (hour segments).
//
// Tweak START_HOUR / END_HOUR to change day range. This file is deterministic.

function toISO(date) { return new Date(date).toISOString() }
function toTs(date) { return new Date(date).getTime() }

// deterministic pseudo-random (seeded) helper so results are repeatable
function makeRNG(seed = 12345) {
  let s = seed >>> 0
  return function() {
    s = (s + 0x6D2B79F5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967295
  }
}
const rand = makeRNG(424242)

// Day range to simulate
const START_HOUR = 7  // 7:00 AM
const END_HOUR = 23   // 11:00 PM

// produce 5-min buckets across the day
export const rawGraphA5Min = (() => {
  const buckets = []
  const start = new Date()
  start.setHours(START_HOUR, 0, 0, 0)
  const end = new Date()
  end.setHours(END_HOUR, 0, 0, 0)

  for (let t = start.getTime(); t < end.getTime(); t += 5 * 60 * 1000) {
    // create a realistic pattern:
    // - morning ramp & midday heavy activity
    // - some unproductive spikes and neutral mins
    // - idle buckets with 0 productive minutes (simulate offline)
    const hour = new Date(t).getHours()
    const r = rand()
    let productive = 0, unproductive = 0, neutral = 0, idle = 0

    // decide if this bucket is idle (long offline stretches near early morning, late night, and some breaks)
    const isIdle =
      hour < 9 || hour >= 20 || (r > 0.94 && hour >= 11 && hour <= 18 && rand() > 0.6)

    if (isIdle) {
      idle = 5
    } else {
      // productive heavier during typical hours
      const baseProdChance = (hour >= 9 && hour <= 12) ? 0.7 : (hour >= 13 && hour <= 18 ? 0.65 : 0.5)
      // allocate minutes (integers) summing to 5
      let remaining = 5
      // productive
      const prodShare = Math.round(baseProdChance * 5 * (0.7 + 0.6 * rand()))
      productive = Math.min(remaining, Math.max(0, prodShare))
      remaining -= productive
      // unproductive random spike sometimes
      if (rand() > 0.85) {
        const up = Math.min(remaining, 1 + Math.floor(rand() * 3))
        unproductive = up
        remaining -= up
      }
      // neutral fills rest
      neutral = remaining
    }

    buckets.push({
      ts: t,                              // numeric timestamp used by GraphA X axis
      timeLabel: new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      productive,
      unproductive,
      neutral,
      idle: idle || 0,
      // add simple apps for hover demo
      apps: {
        productive: productive ? ['VSCode', 'Terminal'].slice(0, 1 + Math.floor(rand() * 2)) : [],
        unproductive: unproductive ? ['YouTube', 'Twitter'].slice(0, 1 + Math.floor(rand() * 2)) : [],
        neutral: neutral ? ['Explorer'] : []
      }
    })
  }
  return buckets
})()

// produce hourly segments (each hour is broken into contiguous segments that look like the example)
export const rawGraphBHours = (() => {
  const hours = []
  const start = new Date()
  start.setHours(START_HOUR, 0, 0, 0)
  const end = new Date()
  end.setHours(END_HOUR, 0, 0, 0)
  let segIdCounter = 0

  for (let h = START_HOUR; h < END_HOUR; h++) {
    const hourStart = new Date()
    hourStart.setHours(h, 0, 0, 0)
    const hourEnd = new Date(hourStart.getTime() + 60 * 60 * 1000)

    // pattern: create 3-6 segments within the hour.
    // ensure some hours have leading or trailing idle segments for the "blue/gray" timeline
    const segCount = 3 + Math.floor(rand() * 4) // 3..6 segments
    const cutPoints = [hourStart.getTime()]
    // produce increasing cutpoints inside the hour
    for (let i = 1; i < segCount; i++) {
      // place cut roughly uniformly but add some jitter
      const frac = i / segCount + (rand() - 0.5) * 0.12
      const cp = Math.max(hourStart.getTime() + 1 * 60 * 1000, Math.min(hourEnd.getTime() - 1 * 60 * 1000, Math.round(hourStart.getTime() + frac * 60 * 60 * 1000)))
      cutPoints.push(cp)
    }
    cutPoints.push(hourEnd.getTime())

    const segments = []
    for (let s = 0; s < cutPoints.length - 1; s++) {
      const sTs = cutPoints[s]
      const eTs = cutPoints[s + 1]

      // assign a type using heuristics: more productive mid-day, idle outside, random unproductive spikes
      let type = 'productive'
      const midHour = new Date((sTs + eTs) / 2).getHours()
      const r = rand()
      if (midHour < 9 || midHour >= 20) {
        type = (r > 0.5) ? 'idle' : 'neutral'
      } else {
        if (r > 0.88) type = 'unproductive'
        else if (r > 0.15) type = 'productive'
        else type = 'neutral'
      }

      // increase chance of idle near edges of day or occasional breaks mid-day
      if ((s === 0 && rand() > 0.6) || (s === cutPoints.length - 2 && rand() > 0.6)) {
        if (rand() > 0.5) type = 'idle'
      }

      segments.push({
        id: `h${h}-s${segIdCounter++}`,
        start: toISO(new Date(sTs)),
        end: toISO(new Date(eTs)),
        type
      })
    }

    // merge tiny segments (< 2 minutes) into neighbors to avoid clutter
    const merged = []
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i]
      const dur = (new Date(seg.end) - new Date(seg.start)) / 60000
      if (dur < 2 && merged.length) {
        // append to previous
        merged[merged.length - 1].end = seg.end
      } else {
        merged.push({ ...seg })
      }
    }

    hours.push({
      hour: `${String(h).padStart(2, '0')}:00 - ${String(h + 1).padStart(2, '0')}:00`,
      segments: merged
    })
  }

  // small post-processing: create a few large idle blocks (simulate long offline stretches)
  // pick 2 random hours and force first/last segment to idle
  for (let i = 0; i < 2; i++) {
    const idx = Math.floor(rand() * hours.length)
    const hr = hours[idx]
    if (!hr) continue
    // force a long idle at start or end
    if (rand() > 0.5) {
      const first = hr.segments[0]
      if (first) { first.type = 'idle' }
    } else {
      const last = hr.segments[hr.segments.length - 1]
      if (last) { last.type = 'idle' }
    }
  }

  return hours
})()
