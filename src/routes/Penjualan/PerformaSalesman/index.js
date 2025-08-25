const express = require('express');
const {
  getMasterDetailSalesman,
  getReportPiutang,
  getReportHasilTagih,
  getDetailOtdPesanan,
  getReportOtdPesanan,
  getReportPenjualan,
  getReportBeban,
  getReportPembayaran,
} = require('../../../controller/erp/penjualan/PerformaSalesman/InfromasiDetailSalesman');
const authMiddleware = require('../../../middleware/verifyToken');
const router = express.Router();

router.get('/master_detail_salesman', authMiddleware, getMasterDetailSalesman);
router.get('/report/piutang', authMiddleware, getReportPiutang);
router.get('/report/hasil-tagih', authMiddleware, getReportHasilTagih);
router.get('/report/otd-pesanan', authMiddleware, getReportOtdPesanan);
router.get('/report/penjualan', authMiddleware, getReportPenjualan);
router.get('/report/beban', authMiddleware, getReportBeban);
router.get('/report/pembayaran', authMiddleware, getReportPembayaran);
router.get('/detail/otd-pesanan', authMiddleware, getDetailOtdPesanan);

module.exports = router;
