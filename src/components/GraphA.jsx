// src/components/GraphA.jsx
import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts'
import Legend from './Legend'
import { format } from 'date-fns'

const CustomTooltipA = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null
  const data = payload[0].payload
  return (
    <div className="tooltip">
      <div><strong>{format(new Date(data.ts), 'hh:mm a')}</strong></div>
      <div>Productive: {data.productive} min</div>
      <div>Unproductive: {data.unproductive} min</div>
      <div>Neutral: {data.neutral} min</div>
    </div>
  )
}

export default function GraphA({ data = [], minMaxTimestamps = { min: Date.now() - 3600000, max: Date.now() } }) {
  const { min, max } = minMaxTimestamps
  return (
    <div style={{ width: '100%', height: 320 }}>
      <Legend />
      <ResponsiveContainer>
        <BarChart data={data} syncId="timeSync" margin={{ top: 6, right: 12, left: 0, bottom: 24 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="ts"
            type="number"
            domain={[min, max]}
            tickFormatter={(t) => format(new Date(t), 'hh:mm a')}
            tick={{ fontSize: 12 }}
            interval="preserveStartEnd"
          />
          <YAxis label={{ value: 'minutes', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomTooltipA />} />
          <Bar dataKey="productive" stackId="a" className="bar-productive" isAnimationActive animationDuration={400} />
          <Bar dataKey="unproductive" stackId="a" className="bar-unproductive" isAnimationActive animationDuration={400} />
          <Bar dataKey="neutral" stackId="a" className="bar-neutral" isAnimationActive animationDuration={400} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
