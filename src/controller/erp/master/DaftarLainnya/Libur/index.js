const { initializeBranchConnections } = require('../../../../../config/orm');
const { buRefreshLiburClick, SimpanLibur } = require('../../../../../models/erp/master/DaftarLainnya/Libur');

const getListLibur = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buRefreshLiburClick(ent, params);

    res.json({
      status: true,
      message: 'Get ListAlasan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanLibur = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  // throw new Error('tes simpan');

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanLibur(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Libur Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Libur Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListLibur,
  postSimpanLibur,
};
