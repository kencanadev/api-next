const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const { getDaftarHargaBeliPerItem, postSimpanHargaBeliPerItem } = require('../../../../controller/erp/master/DaftarHarga/BeliPerItem');
const router = express.Router();

router.get('/', authMiddleware, getDaftarHargaBeliPerItem);
router.post('/simpan', authMiddleware, postSimpanHargaBeliPerItem);
module.exports = router;
