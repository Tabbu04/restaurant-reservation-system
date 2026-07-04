const express = require('express');
const router = express.Router();
const { getTables } = require('../controllers/tableController');
const { protect } = require('../middleware/auth');

router.get('/', protect, getTables);

module.exports = router;