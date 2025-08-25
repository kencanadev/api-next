const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getHargaJualPerCustomer,
  postSimpanHargaPerCustomer,
  getDetailHargaPerCustomer,
  patchUpdateHargaPerCustomer,
  getCheckHargaPerCustomer,
  getDialogHargaJualPerCustomer,
} = require('../../../../controller/erp/master/DaftarHarga/JualPerCust');
const router = express.Router();

router.get('/', authMiddleware, getHargaJualPerCustomer);
router.get('/dialog_harga_jual', authMiddleware, getDialogHargaJualPerCustomer);
router.post('/simpan', authMiddleware, postSimpanHargaPerCustomer);
router.get('/detail', authMiddleware, getDetailHargaPerCustomer);
router.get('/check_harga', authMiddleware, getCheckHargaPerCustomer);
router.patch('/update', authMiddleware, patchUpdateHargaPerCustomer);
module.exports = router;
