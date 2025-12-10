import React from 'react';

export default function Legend() {
  return (
    <div style={{ marginBottom: 8 }}>
      <span style={{ color: '#4caf50', marginRight: 16 }}>■ Productive</span>
      <span style={{ color: '#9e9e9e', marginRight: 16 }}>■ Neutral</span>
      <span style={{ color: '#ff9800', marginRight: 8 }}>■ Unproductive</span>
    </div>
  );
}