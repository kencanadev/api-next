const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListWilayahBiayaKirim,
  DetailWilayahBiayaKirim,
  SimpanWilayahBiayaKirim,
  UpdateWilayahBiayaKirim,
  delWilayahBiayaKirim,
  WilayahDistinct,
} = require('../../../../../models/erp/master/DaftarLainnya/WilayahBiayaKirim');

const getListWilayahBiayaKirim = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListWilayahBiayaKirim(ent, params);

    res.json({
      status: true,
      message: 'Get ListWilayahBiayaKirim Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailWilayahBiayaKirim = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailWilayahBiayaKirim(ent, params);

    res.json({
      status: true,
      message: 'Get DetailWilayahBiayaKirim Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanWilayahBiayaKirim = async (req, res) => {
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
      const resPost = await SimpanWilayahBiayaKirim(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Wilayah & Biaya Kirim Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Wilayah & Biaya Kirim Gagal',
      error: error.message,
    });
  }
};

const postUpdateWilayahBiayaKirim = async (req, res) => {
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
      const resPost = await UpdateWilayahBiayaKirim(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Wilayah & Biaya Kirim Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Wilayah & Biaya Kirim Gagal',
      error: error.message,
    });
  }
};

const deleteWilayahBiayaKirim = async (req, res) => {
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
      const resPost = await delWilayahBiayaKirim(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Wilayah & Biaya Kirim Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Wilayah & Biaya Kirim Gagal',
      error: error.message,
    });
  }
};

const getWilayahDistinct = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await WilayahDistinct(ent, params);

    res.json({
      status: true,
      message: 'Get WilayahDistinct Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getListWilayahBiayaKirim,
  getDetailWilayahBiayaKirim,
  postSimpanWilayahBiayaKirim,
  postUpdateWilayahBiayaKirim,
  deleteWilayahBiayaKirim,
  getWilayahDistinct,
};
