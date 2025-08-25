const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getRKS,
  getDetailRKS,
  getListCustomer,
  postSimpanRKS,
  postUpdateRKS,
  getListCopyRKS,
  getReportRKS,
} = require('../../../controller/erp/penjualan/PerformaSalesman/RKS');
const router = express.Router();

// RKS
router.get('/list_rks', authMiddleware, getRKS);
router.get('/detail_rks', authMiddleware, getDetailRKS);
router.get('/list_customer', authMiddleware, getListCustomer);
router.post('/simpan_rks', authMiddleware, postSimpanRKS);
router.post('/update_rks', authMiddleware, postUpdateRKS);
router.get('/list_copy_rks', authMiddleware, getListCopyRKS); 
router.get('/report_rks', authMiddleware, getReportRKS);

module.exports = router;
