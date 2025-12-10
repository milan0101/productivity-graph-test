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
import { format } from 'date-fns'

// Format duration in seconds to readable format (e.g., "26 s", "1 min", "2 min 30 s")
function formatDurationSeconds(seconds) {
  if (seconds < 60) {
    return `${seconds} s`;
  }
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (remainingSeconds === 0) {
    return `${minutes} min`;
  }
  return `${minutes} min ${remainingSeconds} s`;
}

// Format duration in minutes to readable format (e.g., "0:01:49")
function formatDurationMinutes(minutes) {
  const totalSeconds = Math.round(minutes * 60);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

const CustomTooltipA = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0].payload;
  const start = data.ts ? new Date(data.ts) : null;
  const end = start ? new Date(data.ts + 5 * 60 * 1000) : null; // 5 min interval

  const productive = data.productivePercent || 0;
  const neutral = data.neutralPercent || 0;
  const unproductive = data.unproductivePercent || 0;
  
  // Calculate total tracked time (productive + unproductive + neutral, excluding idle)
  const trackedMinutes = (data.productive || 0) + (data.unproductive || 0) + (data.neutral || 0);
  const totalMinutes = trackedMinutes + (data.idle || 0);
  
  // Build activity list with durations
  const activities = [];
  
  // Distribute productive time among productive apps
  if (data.productive > 0 && data.apps?.productive?.length > 0) {
    const productiveSeconds = data.productive * 60;
    const secondsPerApp = Math.floor(productiveSeconds / data.apps.productive.length);
    const remainder = productiveSeconds % data.apps.productive.length;
    
    data.apps.productive.forEach((app, idx) => {
      let appSeconds = secondsPerApp;
      if (idx === 0) appSeconds += remainder; // Add remainder to first app
      if (appSeconds > 0) {
        activities.push({ name: app, seconds: appSeconds, type: 'productive' });
      }
    });
  }
  
  // Distribute unproductive time among unproductive apps
  if (data.unproductive > 0 && data.apps?.unproductive?.length > 0) {
    const unproductiveSeconds = data.unproductive * 60;
    const secondsPerApp = Math.floor(unproductiveSeconds / data.apps.unproductive.length);
    const remainder = unproductiveSeconds % data.apps.unproductive.length;
    
    data.apps.unproductive.forEach((app, idx) => {
      let appSeconds = secondsPerApp;
      if (idx === 0) appSeconds += remainder; // Add remainder to first app
      if (appSeconds > 0) {
        activities.push({ name: app, seconds: appSeconds, type: 'unproductive' });
      }
    });
  }
  
  // Distribute neutral time among neutral apps
  if (data.neutral > 0 && data.apps?.neutral?.length > 0) {
    const neutralSeconds = data.neutral * 60;
    const secondsPerApp = Math.floor(neutralSeconds / data.apps.neutral.length);
    const remainder = neutralSeconds % data.apps.neutral.length;
    
    data.apps.neutral.forEach((app, idx) => {
      let appSeconds = secondsPerApp;
      if (idx === 0) appSeconds += remainder; // Add remainder to first app
      if (appSeconds > 0) {
        activities.push({ name: app, seconds: appSeconds, type: 'neutral' });
      }
    });
  }

  return (
    <div className="tooltip" style={{ 
      backgroundColor: '#f5f5f5', 
      padding: '12px', 
      borderRadius: '8px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
      minWidth: '200px'
    }}>
      {/* Header with productive percentage */}
      <div style={{ marginBottom: '12px', fontWeight: 'bold', fontSize: '14px' }}>
        Productive {productive.toFixed(0)}%
      </div>
      
      {/* Activity list */}
      {activities.length > 0 && (
        <div style={{ marginBottom: '12px' }}>
          {activities.map((activity, idx) => (
            <div key={idx} style={{ fontSize: '12px', marginBottom: '4px' }}>
              {activity.name} {formatDurationSeconds(activity.seconds)}
            </div>
          ))}
        </div>
      )}
      
      {/* Summary statistics */}
      <div style={{ marginBottom: '8px', fontSize: '12px', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
        <div>Tracked time {formatDurationMinutes(trackedMinutes)}</div>
        <div>Total {formatDurationMinutes(totalMinutes)}</div>
      </div>
      
      {/* Time range */}
      {start && end && (
        <div style={{ fontSize: '11px', color: '#666', marginTop: '8px', borderTop: '1px solid #ddd', paddingTop: '8px' }}>
          {format(start, 'hh:mm a')} - {format(end, 'hh:mm a')}
        </div>
      )}
    </div>
  );
}

// Convert minutes to percentages (0-100%)
// Each 5-minute bucket can have up to 5 minutes of activity
// Percentages represent what portion of the 5-minute interval is productive/neutral/unproductive
const getPercentageData = (data) => {
  return data.map(d => {
    const productive = d.productive || 0;
    const unproductive = d.unproductive || 0;
    const neutral = (d.neutral || 0) + (d.idle || 0); // Merge idle with neutral
    const total = productive + unproductive + neutral;
    
    // Calculate percentages based on 5-minute bucket (each minute = 20%)
    // If total is 5 minutes, percentages add up to 100%
    const productivePercent = (productive / 5) * 100;
    const unproductivePercent = (unproductive / 5) * 100;
    const neutralPercent = (neutral / 5) * 100;

    return {
      ...d,
      productivePercent: Math.round(productivePercent * 10) / 10,
      unproductivePercent: Math.round(unproductivePercent * 10) / 10,
      neutralPercent: Math.round(neutralPercent * 10) / 10,
      total: total
    };
  });
};

// Generate hourly ticks for X-axis
const getHourlyTicks = (min, max) => {
  const ticks = [];
  const start = new Date(min);
  const end = new Date(max);
  
  // Round to nearest hour
  start.setMinutes(0, 0, 0);
  end.setMinutes(0, 0, 0);
  
  for (let t = start.getTime(); t <= end.getTime(); t += 60 * 60 * 1000) {
    ticks.push(t);
  }
  
  return ticks;
};

export default function GraphA({ data = [], minMaxTimestamps = { min: Date.now() - 3600000, max: Date.now() } }) {
  const { min, max } = minMaxTimestamps;
  const percentageData = getPercentageData(data);
  const hourlyTicks = getHourlyTicks(min, max);

  return (
    <div style={{ width: '100%', height: 320 }}>
      <ResponsiveContainer>
        <BarChart 
          data={percentageData} 
          syncId="timeSync" 
          margin={{ top: 6, right: 12, left: 30, bottom: 24 }}
          barCategoryGap={0}
          barGap={0}
        >
          <CartesianGrid strokeDasharray="3 3" />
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
          <YAxis 
            domain={[0, 100]}
            ticks={[0, 25, 50, 75, 100]}
            tickFormatter={(t) => `${t}%`}
            label={{ value: '', angle: -90, position: 'insideLeft' }}
            tick={{ fontSize: 12 }}
          />
          <Tooltip content={<CustomTooltipA />} />
          <Bar 
            dataKey="productivePercent" 
            stackId="a" 
            className="bar-productive" 
            isAnimationActive={false}
            maxBarSize={3}
          />
          <Bar 
            dataKey="neutralPercent" 
            stackId="a" 
            className="bar-neutral" 
            isAnimationActive={false}
            maxBarSize={3}
          />
          <Bar 
            dataKey="unproductivePercent" 
            stackId="a" 
            className="bar-unproductive" 
            isAnimationActive={false}
            maxBarSize={3}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
