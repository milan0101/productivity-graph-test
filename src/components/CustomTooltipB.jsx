import React from 'react'
import { format } from 'date-fns'

function formatDuration(mins) {
  const totalSeconds = Math.round(mins * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h > 0 ? String(h).padStart(2, '0') + 'h:' : ''}${String(m).padStart(2, '0')}m:${String(s).padStart(2, '0')}s`;
}

const CustomTooltipB = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const seg = payload[0].payload;
  const start = seg.start ? new Date(seg.start) : null;
  const end = seg.end ? new Date(seg.end) : null;
  const durationMins = (end - start) / 60000;
  const percent = seg.percent || 0;
  const apps = seg.apps || {};

  return (
    <div className="tooltip">
      <div><strong>{seg.type.charAt(0).toUpperCase() + seg.type.slice(1)} {percent ? `${percent}%` : ''}</strong></div>
      {Object.entries(apps).map(([app, time]) => (
        <div key={app}>{app}: {time}</div>
      ))}
      <div>Tracked time: {formatDuration(durationMins)}</div>
      <div>Total: {durationMins.toFixed(2)} min</div>
      <div>{start && end ? `${format(start, 'hh:mm a')} - ${format(end, 'hh:mm a')}` : ''}</div>
    </div>
  );
};

export default CustomTooltipB;