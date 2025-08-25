const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/verifyToken');
const { getListStok } = require('../controller/erp/dashboard/DSSTOK');
const { getStokOverdue, getRekapStokOverdue } = require('../controller/erp/dashboard/STOKOVERDUE');
const PreOrderCabangRoutes = require('./Dashboard/POCabang/index');
// STOK
router.get('/list_stok', authMiddleware, getListStok);

// Stok Overdue
router.get('/stok_overdue', authMiddleware, getStokOverdue);
router.get('/rekap_stok_overdue', authMiddleware, getRekapStokOverdue);

router.use('/preordercabang', PreOrderCabangRoutes);
module.exports = router;