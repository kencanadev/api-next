const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListDiskonTonase, SimpanDiskonTonase } = require('../../../../../models/erp/master/DaftarLainnya/DiskonTonase');

const getListDiskonTonase = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDiskonTonase(ent, params);

    res.json({
      status: true,
      message: 'Get ListDiskonTonase Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanDiskonTonase = async (req, res) => {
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
      const resPost = await SimpanDiskonTonase(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Diskon Tonase Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Diskon Tonase Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListDiskonTonase,
  postSimpanDiskonTonase,
};
