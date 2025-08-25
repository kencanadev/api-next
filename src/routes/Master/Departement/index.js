const express = require('express');
const router = express.Router();
const authMiddleware = require('../../../middleware/verifyToken');
const { getListDepartement, getDetailDepartement, postSimpanDepartement, patchUpdateDepartement, postDeleteDepartement } = require('../../../controller/erp/master/Departement');


router.get('/list_departement', authMiddleware, getListDepartement);
router.get('/detail_departement', authMiddleware, getDetailDepartement);
router.post('/simpan_departement', authMiddleware, postSimpanDepartement);
router.patch('/update_departement', authMiddleware, patchUpdateDepartement);
router.post('/delete_departement', authMiddleware, postDeleteDepartement);
module.exports = router;