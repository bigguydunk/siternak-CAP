const express = require('express');
const router = express.Router();
const { konfirmasiTugas, tolakTugas } = require('../controllers/tugas.controller');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);
router.put('/:laporan_id/konfirmasi', requireRole('petugas'), konfirmasiTugas);
router.put('/:laporan_id/tolak', requireRole('petugas'), tolakTugas);

module.exports = router;
