const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getCustomerTidakMasukRKS, getEditRKSdiDataCustomer, getRKSTidakTerkunjungi, postEditTampilCustomerRKS } = require('../../../controller/erp/penjualan/PerformaSalesman/MonitorRKS');
const router = express.Router();

// HKS
router.get('/customer_tidak_masuk_rks', authMiddleware, getCustomerTidakMasukRKS);
router.get('/rks_tidak_terkunjungi', authMiddleware, getRKSTidakTerkunjungi);
router.get('/edit_rks_di_customer', authMiddleware, getEditRKSdiDataCustomer);
router.post('/edit_tampil_customer_rks', authMiddleware, postEditTampilCustomerRKS);
module.exports = router;
