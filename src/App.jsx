import React, { useEffect, useState, useRef } from 'react';

// Minimal in-memory "API" using localStorage
const STORAGE_KEY = 'conf-bookings-v1';
const ROOMS = [
  { id: 'r1', name: 'Room A' },
  { id: 'r2', name: 'Room B' },
  { id: 'r3', name: 'Room C' },
];

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    const seed = [
      { id: 'b1', roomId: 'r1', title: 'Team Sync', start: '2025-08-11T09:00', end: '2025-08-11T10:00' },
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  }
}

export default function App() {
  const [rooms] = useState(ROOMS);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ roomId: 'r1', title: '', start: '', end: '' });
  const intervalRef = useRef(null);

  useEffect(() => {
    initStorage();
    fetchAll();
    // auto-refresh every 10s
    intervalRef.current = setInterval(fetchAll, 10000);
    return () => clearInterval(intervalRef.current);
  }, []);

  function fetchAll() {
    setLoading(true);
    setTimeout(() => {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setBookings(raw);
      setLoading(false);
    }, 300); // simulate network
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && aEnd > bStart;
  }

  function handleCreate(e) {
    e.preventDefault();
    const { roomId, title, start, end } = form;
    if (!title || !start || !end) return alert('fill all fields');
    if (start >= end) return alert('End must be after start');

    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const roomBookings = raw.filter(b => b.roomId === roomId);
    for (const b of roomBookings) {
      if (overlaps(start, end, b.start, b.end)) {
        return alert('Conflict: overlaps with existing booking "' + b.title + '"');
      }
    }
    const newBooking = { id: 'b' + Date.now(), roomId, title, start, end };
    raw.push(newBooking);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    setForm({ ...form, title: '', start: '', end: '' });
    fetchAll();
  }

  return (
    <div style={{ fontFamily: 'system-ui, sans-serif', padding: 20, background: 'white' }}>
      <h1 style={{ marginBottom: 8 }}>Conference Room Booking</h1>
      <p style={{ marginTop: 0, color: '#555' }}>Fetches rooms & schedules — prevents overlap — auto-refreshes every 10s.</p>

      <div style={{ display: 'flex', gap: 20 }}>
        <form onSubmit={handleCreate} style={{ minWidth: 320, border: '1px solid #eee', padding: 12, borderRadius: 8 }}>
          <h3 style={{ marginTop: 0 }}>New Booking</h3>
          <label>
            Room<br />
            <select value={form.roomId} onChange={e => setForm({ ...form, roomId: e.target.value })}>
              {rooms.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </label>
          <br />
          <label>
            Title<br />
            <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          </label>
          <br />
          <label>
            Start<br />
            <input type="datetime-local" value={form.start} onChange={e => setForm({ ...form, start: e.target.value })} />
          </label>
          <br />
          <label>
            End<br />
            <input type="datetime-local" value={form.end} onChange={e => setForm({ ...form, end: e.target.value })} />
          </label>
          <br />
          <button type="submit" style={{ marginTop: 8 }}>Create</button>
        </form>

        <div style={{ flex: 1 }}>
          <h3>Schedule {loading ? ' (loading...)' : ''}</h3>
          {rooms.map(room => (
            <div key={room.id} style={{ marginBottom: 12, border: '1px solid #f0f0f0', padding: 8, borderRadius: 6 }}>
              <strong>{room.name}</strong>
              <div style={{ marginTop: 6 }}>
                {bookings.filter(b => b.roomId === room.id).sort((a,b)=>a.start.localeCompare(b.start)).map(b => (
                  <div key={b.id} style={{ padding: 6, borderRadius: 4, background: '#fafafa', marginBottom: 6 }}>
                    <div style={{ fontSize: 14 }}>{b.title}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>{b.start.replace('T',' ')} — {b.end.replace('T',' ')}</div>
                  </div>
                ))}
                {bookings.filter(b => b.roomId === room.id).length === 0 && <div style={{ color: '#999' }}>No bookings</div>}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ marginTop: 12, fontSize: 12, color: '#666' }}>
        Auto-refresh: every 10s. Conflict detection blocks overlapping bookings.
      </div>
    </div>
  );
}
