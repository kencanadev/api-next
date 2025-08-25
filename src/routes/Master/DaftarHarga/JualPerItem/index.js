const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const { getHargaJualPerItem, postSimpanHargaJualPerItem } = require('../../../../controller/erp/master/DaftarHarga/JualPerItem');
const router = express.Router();

router.get('/', authMiddleware, getHargaJualPerItem);
router.post('/simpan', authMiddleware, postSimpanHargaJualPerItem);
module.exports = router;
