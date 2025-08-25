const express = require('express');
const authMiddleware = require('../../../middleware/verifyToken');
const router = express.Router();
const { getTipeChecklist, getDataAktivaTetap, getDetailAktivaTetap, getJenisAktiva, getSubTipeAktiva, getListDivisiAktiva, getTotalAdjust, getPenyusutanGarisLurus, getSettingAkunAktiva, getSubledgerAktiva, postSimpanAktivaTetap, patchUpdateAktivaTetap } = require('../../../controller/erp/master/AktivaTetap');

router.get('/', authMiddleware, getDataAktivaTetap);
router.get('/tipe_checklist', authMiddleware, getTipeChecklist);
router.get('/jenis_aktiva', authMiddleware, getJenisAktiva);
router.get('/subtipe_aktiva', authMiddleware, getSubTipeAktiva);
router.get('/divisi_aktiva', authMiddleware, getListDivisiAktiva);
router.get('/total_adjust', authMiddleware, getTotalAdjust);
router.get('/detail', authMiddleware, getDetailAktivaTetap);
router.get('/penyusutan_garis_lurus', authMiddleware, getPenyusutanGarisLurus);
router.get('/setting_akun_aktiva', authMiddleware, getSettingAkunAktiva);
router.get('/subledger_aktiva', authMiddleware, getSubledgerAktiva);
router.post('/simpan', authMiddleware, postSimpanAktivaTetap);
router.patch('/update', authMiddleware, patchUpdateAktivaTetap);
module.exports = router;
