const { initializeBranchConnections } = require('../../../../../config/orm');
const { CheckSJ, CheckLPB, Proses, Akun, quSaldo, quAkun } = require('../../../../../models/erp/master/ProsesPeriodik/TutupTahun');

const getCheckData = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'SJ') {
      [data] = await CheckSJ(ent, params);
    } else if (params.param1 === 'LPB') {
      [data] = await CheckLPB(ent, params);
    }
    res.json({
      status: true,
      message: 'Get Check Data Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postProses = async (req, res) => {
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
      const resPost = await Proses(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Tutup Tahun Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Tutup Tahun Gagal',
      error: error.message,
    });
  }
};
const getAkun = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await Akun(ent, params);

    res.json({
      status: true,
      message: 'Get Akun Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPrepareData = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quSaldo') {
      [data] = await quSaldo(ent, params);
    } else if (params.param1 === 'quAkun') {
      [data] = await quAkun(ent, params);
    }

    res.json({
      status: true,
      message: 'Get Prepare Data Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getCheckData, postProses, getAkun, getPrepareData };
