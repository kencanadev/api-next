const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListAreaKirim,
  DetailAreaKirim,
  SimpanAreaKirim,
  UpdateAreaKirim,
} = require('../../../../../models/erp/master/DaftarLainnya/AreaKirim');

const getListAreaKirim = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListAreaKirim(ent, params);

    res.json({
      status: true,
      message: 'Get ListAreaKirim Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailAreaKirim = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailAreaKirim(ent, params);

    res.json({
      status: true,
      message: 'Get DetailAreaKirim Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanAreaKirim = async (req, res) => {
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
      const resPost = await SimpanAreaKirim(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Area Kirim Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Area Kirim Gagal',
      error: error.message,
    });
  }
};
const postUpdateAreaKirim = async (req, res) => {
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
      const resPost = await UpdateAreaKirim(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Area Kirim Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Area Kirim Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListAreaKirim,
  getDetailAreaKirim,
  postSimpanAreaKirim,
  postUpdateAreaKirim,
};
