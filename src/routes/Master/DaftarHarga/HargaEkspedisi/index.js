const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getHargaEkspedisi,
  postSimpanHargaEkspedisi,
} = require('../../../../controller/erp/master/DaftarHarga/HargaEkspedisi');
const router = express.Router();

router.get('/', authMiddleware, getHargaEkspedisi);
router.post('/simpan', authMiddleware, postSimpanHargaEkspedisi);
module.exports = router;
