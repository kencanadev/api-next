const express = require('express');
const {
  getListRekapStokKonsol,
  getAnaliasStokKonsol,
  getRekapHarianMutasiBarang,
  postUpdateMb,
} = require('../../../controller/erp/konsolidasi/STOKKONSOL');
const authMiddleware = require('../../../middleware/verifyToken');
const router = express.Router();

router.get('/stok_konsolidasi', authMiddleware, getListRekapStokKonsol);
router.get('/analisa_stok_konsolidasi', authMiddleware, getAnaliasStokKonsol);
router.get('/rekapitulasi_harian_mutasi_barang', authMiddleware, getRekapHarianMutasiBarang);
router.post('/update_mb', authMiddleware, postUpdateMb);
module.exports = router;
