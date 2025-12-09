import React from 'react';

export default function Legend() {
  return (
    <div style={{ marginBottom: 8 }}>
      <span style={{ color: '#8884d8', marginRight: 8 }}>■ Productive</span>
      <span style={{ color: '#82ca9d', marginRight: 8 }}>■ Unproductive</span>
      <span style={{ color: '#ffc658', marginRight: 8 }}>■ Neutral</span>
      <span style={{ color: '#d0ed57' }}>■ Idle</span>
    </div>
  );
}