const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getDaftarBarang,
  getHistoryPreOrderCabang,
  getDataPOCabang,
  getListSubmitPreOrderCabang,
  getTempPOCabang,
  postSimpanPreOrderCabang,
  getHargaMinimalPOCabang,
  getKategoriPOCabang,
  getParamPOCabang,
} = require('../../../controller/erp/dashboard/PreOrderCabang');
const router = express.Router();

router.get('/', authMiddleware, getDataPOCabang);
router.get('/daftar_barang', authMiddleware, getDaftarBarang);
router.get('/history_pre_order_cabang', authMiddleware, getHistoryPreOrderCabang);
router.get('/harga_minimal_po_cabang', authMiddleware, getHargaMinimalPOCabang);
router.get('/list_submit_po_cabang', authMiddleware, getListSubmitPreOrderCabang);
router.get('/temp_po_cabang', authMiddleware, getTempPOCabang);
router.get('/kategori_po_cabang', authMiddleware, getKategoriPOCabang);
router.get('/param_po_cabang', authMiddleware, getParamPOCabang);
router.post('/submit_po_cabang', authMiddleware, postSimpanPreOrderCabang);
module.exports = router;
