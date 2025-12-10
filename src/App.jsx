// src/App.jsx
import React, { useState, useMemo } from 'react'
import GraphA from './components/GraphA'
import GraphB from './components/GraphB'
import RequestModal from './components/RequestModal'
import { rawGraphA5Min, rawGraphBHours } from './data'
import { computeAggregatesFromSegments, computeGlobalDomain } from './utils'
import Legend from './components/Legend'

// helper split (same as before)
function splitSegmentAndReplace(segments, targetId, reqStartISO, reqEndISO, newType) {
  const newSegments = []
  for (const seg of segments) {
    if (seg.id !== targetId) { newSegments.push(seg); continue }
    const segStart = new Date(seg.start).getTime()
    const segEnd = new Date(seg.end).getTime()
    const reqStart = new Date(reqStartISO).getTime()
    const reqEnd = new Date(reqEndISO).getTime()
    if (reqStart > segStart) {
      newSegments.push({
        ...seg,
        id: seg.id + '-a',
        start: seg.start,
        end: new Date(reqStart).toISOString(),
        type: seg.type
      })
    }
    newSegments.push({
      id: seg.id + '-req-' + Date.now(),
      start: new Date(reqStart).toISOString(),
      end: new Date(reqEnd).toISOString(),
      type: newType,
      pending: true
    })
    if (reqEnd < segEnd) {
      newSegments.push({
        ...seg,
        id: seg.id + '-b',
        start: new Date(reqEnd).toISOString(),
        end: seg.end,
        type: seg.type
      })
    }
  }
  newSegments.sort((a, b) => new Date(a.start) - new Date(b.start))
  return newSegments
}

export default function App() {
  // source data (demo)
  const [graphBHours, setGraphBHours] = useState(rawGraphBHours)
  const graphA5min = useMemo(() => rawGraphA5Min, [])

  // compute global domain once (recompute when data changes)
  const globalDomain = useMemo(() => computeGlobalDomain(graphA5min, graphBHours, 1), [graphA5min, graphBHours])

  const [modalState, setModalState] = useState({ open: false, hourIdx: null, segment: null })

  // aggregated numbers for display on top of timeline (if needed)
  const chartBAggregates = useMemo(() => {
    return graphBHours.map((hour) => {
      const agg = computeAggregatesFromSegments(hour.segments)
      return { ...hour, productive: agg.productive, unproductive: agg.unproductive, neutral: agg.neutral, idle: agg.idle }
    })
  }, [graphBHours])

  function openRequestModal(hourIdx, segment) {
    setModalState({ open: true, hourIdx, segment })
  }

  async function onSaveRequest({ start, end, productivity, description }) {
    const { hourIdx, segment } = modalState
    if (hourIdx == null || !segment) return

    // optimistic update
    setGraphBHours(prev => {
      const copy = prev.map((h) => ({ ...h, segments: [...h.segments] }))
      const hour = copy[hourIdx]
      hour.segments = splitSegmentAndReplace(hour.segments, segment.id, start, end, productivity)
      return copy
    })

    // placeholder API call simulation
    try {
      await new Promise((res) => setTimeout(res, 400))
      // success handling (optional)
    } catch (err) {
      alert('Save failed')
      // rollback if needed
    } finally {
      setModalState({ open: false, hourIdx: null, segment: null })
    }
  }

  return (
    <div className="app">
      <header>
        <h1 style={{ textAlign: 'center' }}>Machine Test — React JS Developer Position</h1>
      </header>

      <main style={{ maxWidth: 1100, margin: '24px auto' }}>
        <section className="card" style={{ padding: 24 }}>
          <h2 style={{ marginBottom: 16 }}>Tracked Hours</h2>
          <Legend />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
            <GraphA data={graphA5min} minMaxTimestamps={globalDomain} />
            <GraphB hours={chartBAggregates} rawHours={graphBHours} onIdleClick={openRequestModal} minMaxTimestamps={globalDomain} graphAData={graphA5min} />
          </div>
        </section>
      </main>

      <RequestModal
        open={modalState.open}
        segment={modalState.segment}
        onClose={() => setModalState({ open: false, hourIdx: null, segment: null })}
        onSave={onSaveRequest}
      />
    </div>
  )
}
