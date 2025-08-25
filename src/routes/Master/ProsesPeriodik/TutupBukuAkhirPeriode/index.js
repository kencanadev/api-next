const express = require('express');
const authMiddleware = require('../../../../middleware/verifyToken');
const {
  getVariabel,
  postResetNotif,
  postUpdateCounterNotif,
  postSimpanJurnal,
  postExecCmd,
  postProses,
} = require('../../../../controller/erp/master/ProsesPeriodik/TutupBukuAkhirPeriode');

const router = express.Router();

router.get('/variable', authMiddleware, getVariabel);
router.post('/reset_notif', authMiddleware, postResetNotif);
router.post('/update_counter_notif', authMiddleware, postUpdateCounterNotif);
router.post('/simpan_jurnal', authMiddleware, postSimpanJurnal);
router.post('/exec_cmd', authMiddleware, postExecCmd);
router.post('/proses', authMiddleware, postProses);
module.exports = router;
