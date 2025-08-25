const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getTargetPenjualan, getViewDataTargetPenjualan, getHistoryApprovalTarget, postKunciRakerTargetPenjualan } = require('../../../controller/erp/penjualan/TargetPenjualan/TargetPenjualan');
const router = express.Router();

// HKS
router.get('/list_target_penjualan', authMiddleware, getTargetPenjualan);
router.get('/view_data_target_penjualan', authMiddleware, getViewDataTargetPenjualan);
router.get('/history_Approval_target_penjualan', authMiddleware, getHistoryApprovalTarget);
router.post('/kunci_raker_target_penjualan', authMiddleware, postKunciRakerTargetPenjualan);
module.exports = router;
