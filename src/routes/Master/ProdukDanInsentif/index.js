const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getListMinimalTargetPenjualan,
  postSimpanMinimalTargetPenjualan,
} = require('../../../controller/erp/master/ProdukDanInsentif/SettingMinimalTargetPenjualan');
const {
  getListSBBPP,
  getDetailSBBPP,
  postSimpanSBBPP,
  putUpdateSBBPP,
} = require('../../../controller/erp/master/ProdukDanInsentif/SBBPP');
const { getListSPI, postSimpanSPI } = require('../../../controller/erp/master/ProdukDanInsentif/SPI');
const { getListSMI, postSimpanSMI } = require('../../../controller/erp/master/ProdukDanInsentif/SMI');
const { getListTargetDistribusi, getDetailDistribusi, postSimpanDistribusi, patchUpdateDistribusi } = require('../../../controller/erp/master/ProdukDanInsentif/STD');
const { getListSDP,postCreateTable, postSimpanSDP } = require('../../../controller/erp/master/ProdukDanInsentif/SDP');
const { getListTargetPenagihan, getDetailTargetPenagihan, postSimpanTargetPenagihan, patchUpdateTargetPenagihan } = require('../../../controller/erp/master/ProdukDanInsentif/STP');

// Setting Batas Bayar dan Pembelian Produk
router.get('/sbbpp/list', authMiddleware, getListSBBPP);
router.get('/sbbpp/detail', authMiddleware, getDetailSBBPP);
router.post('/sbbpp/simpan', authMiddleware, postSimpanSBBPP);
router.put('/sbbpp/update', authMiddleware, putUpdateSBBPP);
// Setting Pendapatan Insentif
router.get('/spi/list', authMiddleware, getListSPI);
router.post('/spi/update', authMiddleware, postSimpanSPI);
// Setting Target Distribusi
router.get('/std/list', authMiddleware, getListTargetDistribusi);
router.get('/std/detail', authMiddleware, getDetailDistribusi);
router.post('/std/simpan', authMiddleware, postSimpanDistribusi);
router.patch('/std/update', authMiddleware, patchUpdateDistribusi);
// Setting Target Penagihan
router.get('/stp/list', authMiddleware, getListTargetPenagihan);
router.get('/stp/detail', authMiddleware, getDetailTargetPenagihan);
router.post('/stp/simpan', authMiddleware, postSimpanTargetPenagihan);
router.patch('/stp/update', authMiddleware, patchUpdateTargetPenagihan);
// Setting Model Insentif
router.get('/smi/list', authMiddleware, getListSMI);
router.post('/smi/simpan', authMiddleware, postSimpanSMI);
// Setting Denda dan Potongan
router.get('/sdp/list', authMiddleware, getListSDP);
router.post('/sdp/create_table', authMiddleware, postCreateTable)
router.post('/sdp/simpan', authMiddleware, postSimpanSDP);
//Setting Minimal Target Penjualan
router.get('/list_minimal_target_penjualan', authMiddleware, getListMinimalTargetPenjualan);
router.post('/simpan_minimal_target_penjualan', authMiddleware, postSimpanMinimalTargetPenjualan);

module.exports = router;
