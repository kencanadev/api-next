const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getListHKS,
  getDetailHKS,
  getListRKS,
  getInfoDetailHKS,
  getHistoryHasilKunjunganSalesman,
  postSimpanHKS,
  postUpdateDetailHKS,
  postUpdateHKS,
  getReportHKS,
  getDetailReportHKS,
} = require('../../../controller/erp/penjualan/PerformaSalesman/HKS');
const router = express.Router();

// HKS
router.get('/list_hks', authMiddleware, getListHKS);
router.get('/detail_hks', authMiddleware, getDetailHKS);
router.get('/list_rks', authMiddleware, getListRKS);
router.get('/info_detail', authMiddleware, getInfoDetailHKS);
router.get('/history_hasil_kunjungan_salesman', authMiddleware, getHistoryHasilKunjunganSalesman);
router.post('/simpan_hks', authMiddleware, postSimpanHKS);
router.post('/update_detail_hks', authMiddleware, postUpdateDetailHKS);
router.post('/update_hks', authMiddleware, postUpdateHKS);
router.get('/report_hks', authMiddleware, getReportHKS);
router.get('/detail_report_hks', authMiddleware, getDetailReportHKS);
module.exports = router;
