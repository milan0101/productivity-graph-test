                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          // src/components/GraphB.jsx
import React from 'react'
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Customized
} from 'recharts'
import { format } from 'date-fns'

// Custom component to draw horizontal bar showing tracked hours
const TrackedHoursBar = ({ xAxisMap, width, height, graphAData, min, max, onIdleClick }) => {
  const [hoveredIdx, setHoveredIdx] = React.useState(null)
  
  if (!xAxisMap || !xAxisMap[0]) return null
  
  // Get the scale function from the x-axis
  const xAxis = xAxisMap[0]
  const xScale = typeof xAxis?.scale === 'function' ? xAxis.scale : null
  
  if (!xScale || !graphAData || graphAData.length === 0) return null

  // Position bar at the bottom, below X-axis labels
  // In Recharts Customized component, coordinates are relative to the chart's coordinate system
  // The height parameter includes margins
  // Try different positions to find the right spot below X-axis
  const barY = Math.max(0, height - 25)  // Position near bottom, but ensure it's positive
  const barHeight = 14  // Make it thick and clearly visible

  // Generate hourly intervals
  const hourlyIntervals = []
  const start = new Date(min)
  start.setMinutes(0, 0, 0)
  const end = new Date(max)
  end.setMinutes(0, 0, 0)

  for (let t = start.getTime(); t < end.getTime(); t += 60 * 60 * 1000) {
    const hourEnd = t + 60 * 60 * 1000
    hourlyIntervals.push({
      start: t,
      end: hourEnd,
      hasTrackedHours: false
    })
  }

  // Check if each hour has tracked hours by checking GraphA 5-minute buckets
  // An hour has tracked hours if there are any 5-minute buckets with real activity (not just idle)
  // Idle buckets should not count as "tracked" - only productive/unproductive/neutral count
  hourlyIntervals.forEach(interval => {
    const hasTracked = graphAData.some(bucket => {
      const bucketTs = bucket.ts
      // Check if bucket falls within this hour interval
      if (bucketTs < interval.start || bucketTs >= interval.end) return false
      
      // Check if it has real tracked activity (productive, unproductive, or neutral)
      // Idle alone doesn't count as tracked hours
      const hasActivity = (bucket.productive || 0) > 0 || 
                         (bucket.unproductive || 0) > 0 || 
                         (bucket.neutral || 0) > 0
      return hasActivity
    })
    interval.hasTrackedHours = hasTracked
  })

  return (
    <g className="tracked-hours-bar">
      {hourlyIntervals.map((interval, idx) => {
        const x = xScale(interval.start)
        const endX = xScale(Math.min(interval.end, max))
        
        // Safety check - skip if coordinates are invalid
        if (isNaN(x) || isNaN(endX) || !isFinite(x) || !isFinite(endX)) {
          return null
        }
        
        const barWidth = Math.max(1, endX - x)
        
        if (interval.hasTrackedHours) {
          // Solid light grey bar for tracked hours - make it clearly visible
          // Using a slightly darker grey for better visibility
          return (
            <rect
              key={`tracked-${idx}`}
              x={x}
              y={barY}
              width={barWidth}
              height={barHeight}
              fill="#a0a0a0"
              stroke="#909090"
              strokeWidth={1}
            />
          )
        } else {
          // Dotted line for untracked hours - make it clickable
          const isHovered = hoveredIdx === idx
          
          const handleClick = () => {
            if (onIdleClick) {
              // Create a segment-like object for the modal
              const segment = {
                id: `untracked-${interval.start}`,
                start: new Date(interval.start).toISOString(),
                end: new Date(interval.end).toISOString(),
                type: 'idle'
              }
              // We don't have hourIdx for untracked hours, but modal should still work
              onIdleClick(null, segment)
            }
          }
          
          return (
            <g 
              key={idx}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {/* Invisible clickable rect for better click area */}
              <rect
                x={x}
                y={barY - 2}
                width={barWidth}
                height={barHeight + 4}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onClick={handleClick}
              />
              {/* Visible dotted line with hover effect */}
              <line
                x1={x}
                y1={barY + barHeight / 2}
                x2={x + barWidth}
                y2={barY + barHeight / 2}
                stroke={isHovered ? "#999" : "#c0c0c0"}
                strokeWidth={isHovered ? 2.5 : 2}
                strokeDasharray="4 4"
                style={{ cursor: 'pointer' }}
                onClick={handleClick}
              />
            </g>
          )
        }
      })}
    </g>
  )
}

export default function GraphB({ hours = [], rawHours = [], onIdleClick, minMaxTimestamps = { min: Date.now() - 3600000, max: Date.now() }, graphAData = [] }) {
  const { min, max } = minMaxTimestamps

  // Generate hourly ticks for X-axis (same as GraphA)
  const getHourlyTicks = () => {
    const ticks = []
    const start = new Date(min)
    const end = new Date(max)
    
    start.setMinutes(0, 0, 0)
    end.setMinutes(0, 0, 0)
    
    for (let t = start.getTime(); t <= end.getTime(); t += 60 * 60 * 1000) {
      ticks.push(t)
    }
    
    return ticks
  }

  const hourlyTicks = getHourlyTicks()

  return (
    <div style={{ width: '100%', height: 80 }}>
      <ResponsiveContainer>
        <ComposedChart
          data={[{ dummy: 1 }]}
          syncId="timeSync"
          margin={{ top: 0, right: 12, left: 0, bottom: 50 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="ts"
            type="number"
            domain={[min, max]}
            tickFormatter={(t) => {
              const d = new Date(t)
              const hour = d.getHours()
              const period = hour >= 12 ? 'PM' : 'AM'
              const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour
              return `${String(hour12).padStart(2, '0')}${period}`
            }}
            tick={{ fontSize: 12 }}
            ticks={hourlyTicks}
            interval={0}
          />
          <YAxis hide />
          <Customized
            component={({ xAxisMap, width, height }) => (
              <TrackedHoursBar 
                xAxisMap={xAxisMap} 
                width={width} 
                height={height} 
                graphAData={graphAData}
                min={min}
                max={max}
                onIdleClick={onIdleClick}
              />
            )}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
