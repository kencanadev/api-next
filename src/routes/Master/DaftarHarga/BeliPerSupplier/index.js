const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getDaftarHargaPerSupplier,
  postSimpanHargaPerSupplier,
  getDetailHargaPerSupplier,
  patchUpdateHargaPerSupplier,
  getCheckHargaPerSupplier,
  getDialogHargaBeliSupplier,
} = require('../../../../controller/erp/master/DaftarHarga/BeliPerSupplier');
const router = express.Router();
router.get('/', authMiddleware, getDaftarHargaPerSupplier);
router.get('/dialog_harga_beli', authMiddleware, getDialogHargaBeliSupplier);
router.post('/simpan', authMiddleware, postSimpanHargaPerSupplier);
router.get('/detail', authMiddleware, getDetailHargaPerSupplier);
router.get('/check_harga', authMiddleware, getCheckHargaPerSupplier);
router.patch('/update', authMiddleware, patchUpdateHargaPerSupplier);
module.exports = router;
