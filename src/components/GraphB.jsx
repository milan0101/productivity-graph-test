// src/components/GraphB.jsx
import React, { useState } from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Customized
} from 'recharts'
import TimelineLayer from './TimeLineLayer'
import Legend from './Legend'
import { format } from 'date-fns'

export default function GraphB({ hours = [], rawHours = [], onIdleClick, minMaxTimestamps = { min: Date.now() - 3600000, max: Date.now() } }) {
  const [hoverTs, setHoverTs] = useState(null)

  // flatten segments and keep hourIdx for modal lookup
  const segments = rawHours.flatMap((hour, hourIdx) => hour.segments.map(s => ({ ...s, hourIdx })))
  const { min, max } = minMaxTimestamps

  return (
    <div style={{ width: '100%', height: 140 }}>
      <Legend />
      <ResponsiveContainer>
        <ComposedChart
          data={[{ dummy: 1 }]}
          syncId="timeSync"
          margin={{ top: 10, right: 12, left: 0, bottom: 6 }}
          onMouseMove={(state) => {
            // Recharts gives activeLabel which equals the X value for number-based axis
            if (state && state.activeLabel) setHoverTs(state.activeLabel)
            else setHoverTs(null)
          }}
          onMouseLeave={() => setHoverTs(null)}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="ts"
            type="number"
            domain={[min, max]}
            tickFormatter={(t) => format(new Date(t), 'hh a')}
            tick={{ fontSize: 12 }}
          />
          <YAxis hide />
          <Tooltip />
          <Customized
            component={({ xAxisMap, width, height }) => (
              <TimelineLayer segments={segments} xAxisMap={xAxisMap} chartHeight={height} onSegmentClick={onIdleClick} hoverTs={hoverTs} />
            )}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
