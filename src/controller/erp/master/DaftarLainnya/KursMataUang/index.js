const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  buRefreshKursMataUangClick,
  buEditKursClick,
  SimpanKursMataUang,
  UpdateKursMataUang,
} = require('../../../../../models/erp/master/DaftarLainnya/KursMataUang');

const getListKursMataUang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buRefreshKursMataUangClick(ent, params);

    res.json({
      status: true,
      message: 'Get ListKursMataUang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailKurs = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buEditKursClick(ent, params);

    res.json({
      status: true,
      message: 'Get ListKursMataUang Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanKursMataUang = async (req, res) => {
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
      const resPost = await SimpanKursMataUang(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Kurs Mata Uang Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Kurs Mata Uang Gagal',
      error: error.message,
    });
  }
};
const postUpdateKursMataUang = async (req, res) => {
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
      const resPost = await UpdateKursMataUang(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Kurs Mata Uang Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Kurs Mata Uang Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListKursMataUang,
  getDetailKurs,
  postSimpanKursMataUang,postUpdateKursMataUang
};
