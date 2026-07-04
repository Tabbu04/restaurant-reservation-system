import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const TIME_SLOTS = [
  '12:00-13:00',
  '13:00-14:00',
  '18:00-19:00',
  '19:00-20:00',
  '20:00-21:00',
];

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);

  const [tableId, setTableId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [guests, setGuests] = useState(1);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Fetch tables and reservations once, on page load
  useEffect(() => {
    fetchTables();
    fetchReservations();
  }, []);

  const fetchTables = async () => {
    try {
      const res = await API.get('/tables');
      setTables(res.data);
      if (res.data.length > 0) setTableId(res.data[0]._id);
    } catch (err) {
      console.error('Failed to fetch tables', err);
    }
  };

  const fetchReservations = async () => {
    try {
      const res = await API.get('/reservations/my');
      setReservations(res.data);
    } catch (err) {
      console.error('Failed to fetch reservations', err);
    }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await API.post('/reservations', { tableId, date, timeSlot, guests: Number(guests) });
      setMessage('Reservation booked successfully!');
      fetchReservations(); // refresh the list
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed');
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.patch(`/reservations/${id}/cancel`);
      fetchReservations(); // refresh the list
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <div className="dashboard">
      <header>
        <h1>Welcome, {user.name}</h1>
        <button onClick={logout}>Logout</button>
      </header>

      <section className="booking-form">
        <h2>Book a Table</h2>
        {message && <p className="success-message">{message}</p>}
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleBook}>
          <label>
            Table:
            <select value={tableId} onChange={(e) => setTableId(e.target.value)}>
              {tables.map((t) => (
                <option key={t._id} value={t._id}>
                  Table {t.tableNumber} (seats {t.capacity})
                </option>
              ))}
            </select>
          </label>

          <label>
            Date:
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>

          <label>
            Time Slot:
            <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)}>
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </select>
          </label>

          <label>
            Guests:
            <input
              type="number"
              min="1"
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              required
            />
          </label>

          <button type="submit">Book Table</button>
        </form>
      </section>

      <section className="reservations-list">
        <h2>My Reservations</h2>
        {reservations.length === 0 && <p>No reservations yet.</p>}
        {reservations.map((r) => (
          <div key={r._id} className={`reservation-card ${r.status}`}>
            <p><strong>Table {r.table.tableNumber}</strong> (seats {r.table.capacity})</p>
            <p>{r.date} at {r.timeSlot}</p>
            <p>Guests: {r.guests}</p>
            <p>Status: {r.status}</p>
            {r.status === 'confirmed' && (
              <button onClick={() => handleCancel(r._id)}>Cancel</button>
            )}
          </div>
        ))}
      </section>
    </div>
  );
};

export default CustomerDashboard;