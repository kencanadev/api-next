const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const {
  getListAkunSubledger,
  getLookupAkun,
  getDetailSubledger,
  getListCustomer,
  getListSalesman,
  postSimpanSubledger,
  postHapusSubledger,
} = require('../../../controller/erp/master/DaftarSubledger');

router.get('/list_akun_subledger', authMiddleware, getListAkunSubledger);
router.get('/lookup_akun', authMiddleware, getLookupAkun);
router.get('/detail_subledger', authMiddleware, getDetailSubledger);
router.get('/list_customer', authMiddleware, getListCustomer);
router.get('/list_salesman', authMiddleware, getListSalesman);
router.post('/simpan_subledger', authMiddleware, postSimpanSubledger);
router.post('/hapus_subledger', authMiddleware, postHapusSubledger);
module.exports = router;
