const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListAkun,
  LookupAkun,
  SimpanAkun,
  CekSaldoAkun,
  HapusAkun,
  updateAktifAkun,
} = require('../../../../models/erp/master/DaftarAkun');

const getListAkun = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListAkun(ent, params);

    res.json({
      status: true,
      message: 'Get ListAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLookupAkun = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await LookupAkun(ent, params);

    res.json({
      status: true,
      message: 'Get LookupAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getCekSaldoAkun = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CekSaldoAkun(ent, params);

    res.json({
      status: true,
      message: 'Get CekSaldoAkun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanAkun = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  let messagePrefix = body.state === 'create' ? 'Simpan' : 'Update';
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanAkun(body, dbEnt, t);
      return resPost;
    });
    result = await dbEnt.transaction(async (t) => {
      const resPost = await updateAktifAkun(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: messagePrefix + ' Akun Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: messagePrefix + ' Akun Gagal',
      error: error.message,
    });
  }
};

const postHapusAkun = async (req, res) => {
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
      const resPost = await HapusAkun(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Akun Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Akun Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListAkun,
  getLookupAkun,
  postSimpanAkun,
  getCekSaldoAkun,
  postHapusAkun,
};
