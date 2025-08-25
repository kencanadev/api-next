const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListDaftarBuktiTTP, UpdateDaftarTTP } = require('../../../../../models/erp/finance/TTP/Bukti');

const getListDaftarBuktiTTP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDaftarBuktiTTP(ent, params);

    res.json({
      status: true,
      message: 'Get ListDaftarBuktiTTP Succes',
      count: data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postUpdateDaftarTTP = async (req, res) => {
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
      const resPost = await UpdateDaftarTTP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update TTP Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update TTP Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListDaftarBuktiTTP,
  postUpdateDaftarTTP,
};
