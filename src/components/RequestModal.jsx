import React, { useEffect, useState } from 'react'
import Modal from 'react-modal'
import RcSlider from 'rc-slider'          // default import
const Range = RcSlider.Range             // grab Range from the default
import 'rc-slider/assets/index.css'
import { format } from 'date-fns'

Modal.setAppElement('#root')

export default function RequestModal({ open, segment, onClose, onSave }) {
  const [start, setStart] = useState(null)
  const [end, setEnd] = useState(null)
  const [desc, setDesc] = useState('')
  const [productivity, setProductivity] = useState('productive')

  useEffect(() => {
    if (!segment) return
    setStart(segment.start)
    setEnd(segment.end)
    setDesc('')
    setProductivity('productive')
  }, [segment])

  if (!open || !segment) return null

  const segStart = new Date(segment.start).getTime()
  const segEnd = new Date(segment.end).getTime()
  const min = segStart
  const max = segEnd

  function onRangeChange(vals) {
    const [s, e] = vals
    setStart(new Date(s).toISOString())
    setEnd(new Date(e).toISOString())
  }

  function save() {
    if (new Date(start).getTime() >= new Date(end).getTime()) {
      alert('Start must be before end')
      return
    }
    onSave({ start, end, productivity, description: desc })
  }

  return (
    <Modal isOpen={open} onRequestClose={onClose} className="modal" overlayClassName="overlay">
      <div className="modal-body">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3>Offline Time</h3>
          <button onClick={onClose} className="icon-btn">✕</button>
        </div>

        <div className="time-display">
          <div className="time-pill">{format(new Date(start), 'hh:mm:ss a')}</div>
          <div>—</div>
          <div className="time-pill">{format(new Date(end), 'hh:mm:ss a')}</div>
        </div>

        <div style={{ margin: '16px 0' }}>
          <Range
            allowCross={false}
            min={min}
            max={max}
            defaultValue={[min, max]}
            onChange={onRangeChange}
            step={60000} // 1 minute
          />
        </div>

        <input className="desc-input" placeholder="Description" value={desc} onChange={e => setDesc(e.target.value)} />

        <div style={{ marginTop: 12, display: 'flex', gap: 12 }}>
          {['productive', 'unproductive', 'neutral'].map(p => (
            <button
              key={p}
              onClick={() => setProductivity(p)}
              className={productivity === p ? 'prod-btn active' : 'prod-btn'}
            >
              {p[0].toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 18, display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={save}>Save</button>
        </div>
      </div>
    </Modal>
  )
}
