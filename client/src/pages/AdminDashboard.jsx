import { useState, useEffect } from 'react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
  const { user, logout } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [dateFilter, setDateFilter] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchReservations();
  }, [dateFilter]); // re-fetch whenever the filter changes

  const fetchReservations = async () => {
    try {
      const url = dateFilter ? `/reservations?date=${dateFilter}` : '/reservations';
      const res = await API.get(url);
      setReservations(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load reservations');
    }
  };

  const handleCancel = async (id) => {
    try {
      await API.patch(`/reservations/${id}/admin-cancel`);
      fetchReservations();
    } catch (err) {
      setError(err.response?.data?.message || 'Cancel failed');
    }
  };

  return (
    <div className="dashboard admin-dashboard">
      <header>
        <h1>Admin Panel — Welcome, {user.name}</h1>
        <button onClick={logout}>Logout</button>
      </header>

      {error && <p className="error-message">{error}</p>}

      <section className="filter-bar">
        <label>
          Filter by date:
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </label>
        {dateFilter && <button onClick={() => setDateFilter('')}>Clear filter</button>}
      </section>

      <section className="reservations-list">
        <h2>All Reservations {dateFilter && `(${dateFilter})`}</h2>
        {reservations.length === 0 && <p>No reservations found.</p>}
        <table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Table</th>
              <th>Date</th>
              <th>Time</th>
              <th>Guests</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((r) => (
              <tr key={r._id} className={r.status}>
                <td>{r.user.name} ({r.user.email})</td>
                <td>Table {r.table.tableNumber} (seats {r.table.capacity})</td>
                <td>{r.date}</td>
                <td>{r.timeSlot}</td>
                <td>{r.guests}</td>
                <td>{r.status}</td>
                <td>
                  {r.status === 'confirmed' && (
                    <button onClick={() => handleCancel(r._id)}>Cancel</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
};

export default AdminDashboard;