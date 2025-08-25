const { initializeBranchConnections } = require('../../../../../config/orm');
const { quJCS, quPO, quPOUpdate } = require('../../../../../models/erp/konsolidasi/po_outstanding/daftar_po/index');

const getListKonsolPoOutstanding = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtView;
  try {
    if (params.param1 === '1') {
      vtView = await quPO(ent, params);
    }

    res.json({
      status: true,
      message: 'Get ListKonsolPoOutstanding Succes',
      data: vtView,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postUpdatePoOutstandingKonsol = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await quPOUpdate(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Data Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListKonsolPoOutstanding,
  postUpdatePoOutstandingKonsol,
};
