const { initializeBranchConnections } = require('../../../../../config/orm');
const { ODSJ, ODLPB } = require('../../../../../models/erp/master/ProsesPeriodik/KalkulasiBiayaPersediaan');
const {
  getPeriode,
  quKurs,
  ResetNotif,
  UpdateCounterNotif,
  AKTIVA,
  quList,
  quJurnal,
  quLR,
  SimpanJurnal,
  ExecCmd,
  quSaldo,
  quSub,
  quAkun,
  Proses,
  quPeriode,
} = require('../../../../../models/erp/master/ProsesPeriodik/TutupBukuAkhirPeriode');

const getVariabel = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'getPeriode') {
      [data] = await getPeriode(ent, params);
    } else if (params.param1 === 'quKurs') {
      [data] = await quKurs(ent, params);
    } else if (params.param1 === 'ODSJ') {
      [data] = await ODSJ(ent, params);
    } else if (params.param1 === 'ODLPB') {
      [data] = await ODLPB(ent, params);
    } else if (params.param1 === 'AKTIVA') {
      [data] = await AKTIVA(ent, params);
    } else if (params.param1 === 'quList') {
      [data] = await quList(ent, params);
    } else if (params.param1 === 'quJurnal') {
      [data] = await quJurnal(ent, params);
    } else if (params.param1 === 'quLR') {
      [data] = await quLR(ent, params);
    } else if (params.param1 === 'quSaldo') {
      [data] = await quSaldo(ent, params);
    } else if (params.param1 === 'quSub') {
      [data] = await quSub(ent, params);
    } else if (params.param1 === 'quAkun') {
      [data] = await quAkun(ent, params);
    } else if (params.param1 === 'quPeriode') {
      [data] = await quPeriode(ent, params);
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
const postResetNotif = async (req, res) => {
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
      const resPost = await ResetNotif(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Reset Notif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Reset Notif Gagal',
      error: error.message,
    });
  }
};
const postUpdateCounterNotif = async (req, res) => {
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
      const resPost = await UpdateCounterNotif(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Counter Notif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Counter Notif Gagal',
      error: error.message,
    });
  }
};

const postSimpanJurnal = async (req, res) => {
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
      const resPost = await SimpanJurnal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Jurnal Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Jurnal Gagal',
      error: error.message,
    });
  }
};
const postExecCmd = async (req, res) => {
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
      const resPost = await ExecCmd(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Exec CMD Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Exec CMD Gagal',
      error: error.message,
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
      message: 'Proses Tutup Buku Akhir Periode Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Proses Tutup Buku Akhir Periode Gagal',
      error: error.message,
    });
  }
};
module.exports = { getVariabel, postResetNotif, postUpdateCounterNotif, postSimpanJurnal, postExecCmd, postProses };
