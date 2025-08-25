const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListTargetPenagihan,
  DetailTargetPenagihan,
  SimpanTargetPenagihan,
  UpdateTargetPenagihan,
} = require('../../../../../models/erp/master/ProdukDanInsentif/STP');

const getListTargetPenagihan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTargetPenagihan(ent, params);

    res.json({
      status: true,
      message: 'Get List Target Penagihan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailTargetPenagihan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailTargetPenagihan(ent, params);

    res.json({
      status: true,
      message: 'Get Detail Target Penagihan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanTargetPenagihan = async (req, res) => {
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
      const resPost = await SimpanTargetPenagihan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Target Penagihan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Target Penagihan Gagal',
      error: error.message,
    });
  }
};
const patchUpdateTargetPenagihan = async (req, res) => {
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
      const resPost = await UpdateTargetPenagihan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Target Penagihan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Target Penagihan Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListTargetPenagihan,
  getDetailTargetPenagihan,
  postSimpanTargetPenagihan,
  patchUpdateTargetPenagihan,
};
