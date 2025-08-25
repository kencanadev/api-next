const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListHKO, MasterHKO, DetailHKO, quTanggalHKO, quLiburHKO, UpdateHKO, UpdateDetailHKO, HapusDetailHKO } = require('../../../../../models/erp/penjualan/PerformaSalesman/HKO');

const getListHKO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListHKO(ent, params);

    res.json({
      status: true,
      message: 'Get ListHKO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailHKO = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Master] = await MasterHKO(ent, params);
    const [Detail] = await DetailHKO(ent, params);
    const [Tanggal] = await quTanggalHKO(ent);
    const [Libur] = await quLiburHKO(ent, params);
    const data = {
      Master: Master[0] ?? null,
      Detail: Detail,
      Tanggal: Tanggal,
      libur: Libur,
    };
    res.json({
      status: true,
      message: 'Get DetailHKO Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdateHKO = async (req, res) => {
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
      const resPost = await UpdateHKO(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update HKO Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update HKO Gagal',
      error: error.message,
    });
  }
};

const patchUpdateDetailHKO = async (req, res) => {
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
      const resPost = await UpdateDetailHKO(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Detail HKO Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Detail HKO Gagal',
      error: error.message,
    });
  }
};

const postHapusDetailHKO = async (req, res) => {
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
      const resPost = await HapusDetailHKO(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Detail HKO Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Detail HKO Gagal',
      error: error.message,
    });
  }
};

module.exports = {
    getListHKO,
    getDetailHKO,
    patchUpdateHKO,
    patchUpdateDetailHKO,
    postHapusDetailHKO,
}