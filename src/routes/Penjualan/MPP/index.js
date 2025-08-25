const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const { getCustomerMPP, getFakturMPP, getBarangMPP, getListMPP, postSimpanMPP, patchUpdateMPP, postHapusMPP } = require('../../../controller/erp/penjualan/mpp');
const router = express.Router();

// HKS
router.get('/list_mpp', authMiddleware, getListMPP);
router.get('/customer_mpp', authMiddleware, getCustomerMPP);
router.get('/faktur_mpp', authMiddleware, getFakturMPP);
router.get('/barang_mpp', authMiddleware, getBarangMPP);
router.post('/simpan_mpp', authMiddleware, postSimpanMPP);
router.patch('/update_mpp', authMiddleware, patchUpdateMPP);
router.post('/delete_mpp', authMiddleware, postHapusMPP);
module.exports = router;
