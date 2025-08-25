const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getListAkun, getLookupAkun, postSimpanAkun, getCekSaldoAkun, postHapusAkun } = require('../../../controller/erp/master/DaftarAkun');


router.get('/list_akun', authMiddleware, getListAkun);
router.get('/lookup_akun', authMiddleware, getLookupAkun);
router.get('/cek_saldo_akun', authMiddleware, getCekSaldoAkun);
router.post('/simpan_akun', authMiddleware, postSimpanAkun);
router.post('/hapus_akun', authMiddleware, postHapusAkun);
module.exports = router;
