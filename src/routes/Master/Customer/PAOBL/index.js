const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getListPengajuanAktivasiDanOpenBlacklist,
  getDetailPengajuanAktivasiDanOpenBlacklist,
  postSimpanPengajuanAktivasiDanOpenBlacklist,
  postUpdatePengajuanAktivasiDanOpenBlacklist,
  getListCustomer,
  getLevelOpenBlacklist,
  getInfoCustomer,
  postBatalPengajuanAktivasiDanOpenBlacklist,
} = require('../../../../controller/erp/master/Customer/PAOBL');
const router = express.Router();
router.get('/', authMiddleware, getListPengajuanAktivasiDanOpenBlacklist);
router.get('/detail', authMiddleware, getDetailPengajuanAktivasiDanOpenBlacklist);
router.post('/simpan', authMiddleware, postSimpanPengajuanAktivasiDanOpenBlacklist);
router.post('/update', authMiddleware, postUpdatePengajuanAktivasiDanOpenBlacklist);
router.get('/list_customer', authMiddleware, getListCustomer);
router.get('/info_customer', authMiddleware, getInfoCustomer);
router.get('/level_open_blacklist', authMiddleware, getLevelOpenBlacklist);
router.post('/simpan_open_blacklist', authMiddleware, postSimpanPengajuanAktivasiDanOpenBlacklist);
router.patch('/update_open_blacklist', authMiddleware, postUpdatePengajuanAktivasiDanOpenBlacklist);
router.post('/batal_open_blacklist', authMiddleware, postBatalPengajuanAktivasiDanOpenBlacklist);
module.exports = router;
