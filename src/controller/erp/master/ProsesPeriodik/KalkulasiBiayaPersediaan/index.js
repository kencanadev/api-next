const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  getPeriode,
  ODSJ,
  ODLPB,
  quMutasi,
  quDocument,
  quSuratJalan,
  quHpp,
  UpdateNilai,
  quJurnal,
  UpdateJurnal,
  CheckJurnal,
  quStok,
  quList3,
  quList4,
  UpdateStok,
} = require('../../../../../models/erp/master/ProsesPeriodik/KalkulasiBiayaPersediaan');

const getVariabel = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'getPeriode') {
      [data] = await getPeriode(ent, params);
    } else if (params.param1 === 'ODSJ') {
      [data] = await ODSJ(ent, params);
    } else if (params.param1 === 'ODLPB') {
      [data] = await ODLPB(ent, params);
    }
    res.json({
      status: true,
      message: 'Get Variabel Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getProsesData = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'quMutasi') {
      [data] = await quMutasi(ent, params);
    } else if (params.param1 === 'quDocument') {
      [data] = await quDocument(ent, params);
    } else if (params.param1 === 'quSuratJalan') {
      [data] = await quSuratJalan(ent, params);
    } else if (params.param1 === 'quHpp') {
      [data] = await quHpp(ent, params);
    } else if (params.param1 === 'quJurnal') {
      [data] = await quJurnal(ent, params);
    } else if (params.param1 === 'CheckJurnal') {
      [data] = await CheckJurnal(ent, params);
    } else if (params.param1 === 'quStok') {
      [data] = await quStok(ent, params);
    } else if (params.param1 === 'quList3') {
      [data] = await quList3(ent, params);
    } else if (params.param1 === 'quList4') {
      [data] = await quList4(ent, params);
    }

    res.json({
      status: true,
      message: `Get ${params.param1} Succes`,
      length: data.length,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postUpdateNilai = async (req, res) => {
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
      const resPost = await UpdateNilai(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Nilai Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Nilai Gagal',
      error: error.message,
    });
  }
};
const postUpdateJurnal = async (req, res) => {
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
      const resPost = await UpdateJurnal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Jurnal Transaksi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Jurnal Transaksi Gagal',
      error: error.message,
    });
  }
};
const postUpdateStok = async (req, res) => {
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
      const resPost = await UpdateStok(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Stok Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Stok Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getVariabel,
  getProsesData,
  postUpdateNilai,
  postUpdateJurnal,
  postUpdateStok,
};
