const Table = require('../models/Table');

// GET /api/tables — list all tables (any logged-in user can see them)
const getTables = async (req, res) => {
  try {
    const tables = await Table.find();
    res.status(200).json(tables);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching tables', error: err.message });
  }
};

module.exports = { getTables };