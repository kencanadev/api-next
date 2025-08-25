const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  buRefreshAlasanClick,
  buEditAlasanClick,
  SimpanAlasan,
  UpdateAlasan,
} = require('../../../../../models/erp/master/DaftarLainnya/Alasan');

const getListAlasan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buRefreshAlasanClick(ent, params);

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
const getDetailAlasan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buEditAlasanClick(ent, params);

    res.json({
      status: true,
      message: 'Get DetailAlasan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanAlasan = async (req, res) => {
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
      const resPost = await SimpanAlasan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Alasan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Alasan Gagal',
      error: error.message,
    });
  }
};
const postUpdateAlasan = async (req, res) => {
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
      const resPost = await UpdateAlasan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Alasan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Alasan Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListAlasan,
  getDetailAlasan,
  postSimpanAlasan,
  postUpdateAlasan,
};
