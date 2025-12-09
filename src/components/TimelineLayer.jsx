// src/components/TimelineLayer.jsx
import React from 'react'
import { format } from 'date-fns'

export default function TimelineLayer({ segments = [], xAxisMap = [], chartHeight = 80, onSegmentClick, hoverTs }) {
  if (!xAxisMap || !xAxisMap[0]) return null
  const xScale = xAxisMap[0].scale // mapping ts -> pixel

  // tuned to make the timeline row clearly visible and centered under axis
  const rowY = 14
  const rowHeight = 36

  // small debug: compute full span for visual troubleshooting (optional)
  // const fullX = xScale.range ? xScale.range()[0] : 0
  // const fullW = (xScale.range ? xScale.range()[1] : 0) - fullX

  return (
    <g className="timeline-layer">
      {/* optional debug background - uncomment to visually check domain alignment */}
      {/* <rect x={fullX} y={rowY} width={fullW} height={rowHeight} fill="rgba(0,0,0,0.03)" /> */}

      {segments.map(seg => {
        const startTs = new Date(seg.start).getTime()
        const endTs = new Date(seg.end).getTime()
        const x = xScale(startTs)
        const x2 = xScale(endTs)
        const width = Math.max(1, x2 - x)
        const fill = seg.type === 'productive' ? 'var(--prod)' :
                     seg.type === 'unproductive' ? 'var(--unprod)' :
                     seg.type === 'neutral' ? 'var(--neutral)' : 'var(--idle)'
        const isIdle = seg.type === 'idle'
        const isActive = hoverTs && (startTs <= hoverTs && hoverTs <= endTs)

        return (
          <g key={seg.id} transform={`translate(${x}, ${rowY})`} style={{ cursor: isIdle ? 'pointer' : 'default' }}>
            <rect
              width={width}
              height={rowHeight}
              rx={8}
              fill={fill}
              opacity={seg.pending ? 0.7 : 1}
              stroke={isActive ? '#333' : 'none'}
              onClick={() => isIdle && onSegmentClick && onSegmentClick(seg.hourIdx, seg)}
            />
            {width > 80 && (
              <text x={8} y={rowHeight / 2 + 5} fontSize="11" fill="#fff">
                {format(new Date(seg.start), 'hh:mm')} - {format(new Date(seg.end), 'hh:mm')}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}
