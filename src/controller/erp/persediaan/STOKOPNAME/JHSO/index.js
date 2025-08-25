const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListJadwalDanHasilStokOpname,
  GenerateJadwalStokOpname,
  quCekGenBesi,
  JadwalStokOpnameDelete,
  HasilJadwalStokOpnameSimpan,
  SimpanGenerateHasilJadwalStokOpname,
  ListTimbangStokOpname,
  MasterDetailHasilStokOpname,
  buHitungGUClick,
  ApprovalHasilJadwalStokOpname,
  DetailHasilStokOpname,
} = require('../../../../../models/erp/persediaan/STOKOPNAME/JHSO');

const getListJadwalDanHasilStokOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListJadwalDanHasilStokOpname(ent, params);

    res.json({
      status: true,
      message: 'Get ListJadwalDanHasilStokOpname Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getGenerateJadwalStokOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await GenerateJadwalStokOpname(ent, params);
    res.json({
      status: true,
      message: 'Get GenerateJadwalStokOpname Succes',
      dtOpname: data.dtOpname,
      data: data.data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getCekGenBesi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quCekGenBesi(ent, params);

    res.json({
      status: true,
      message: 'Get getCekGenBesi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const deleteJadwalStokOpname = async (req, res) => {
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
      const resPost = await JadwalStokOpnameDelete(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Jadwal Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Jadwal Gagal',
      error: error.message,
    });
  }
};

const postSimpanHasilJadwalStokOpname = async (req, res) => {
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
      const resPost = await HasilJadwalStokOpnameSimpan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Hasil Jadwal Opname Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Hasil Jadwal Opname Gagal',
      error: error.message,
    });
  }
};

const postSimpanGenerateHasilJadwalStokOpname = async (req, res) => {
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
      const resPost = await SimpanGenerateHasilJadwalStokOpname(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Generate Hasil Jadwal Opname Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Generate Hasil Jadwal Opname Gagal',
      error: error.message,
    });
  }
};

const getListTimbangStokOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTimbangStokOpname(ent, params);

    res.json({
      status: true,
      message: 'Get ListTimbangStokOpname Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getMasterDetailHasilStokOpname = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param2 === 'MD') {
      data = await MasterDetailHasilStokOpname(ent, params);
    } else {
      [data] = await DetailHasilStokOpname(ent, params);
    }

    res.json({
      status: true,
      message: 'Get MasterDetailHasilStokOpname Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postHitungStokOpname = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    if (body.request === 'POST') {
      result = await dbEnt.transaction(async (t) => {
        const resPost = await postHitungStokOpname(body, dbEnt, t);
        return resPost;
      });
    } else {
      result = await buHitungGUClick(body, dbEnt);
    }
    res.status(200).json({
      status: true,
      message: `${body.request === 'POST' ? 'Update Hasil Generate Berhasil' : 'Generate Hitung GU Berhasil'}`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${body.request === 'POST' ? 'Update Hasil Generate Gagal' : 'Generate Hitung GU Gagal'}`,
      error: error.message,
    });
  }
};

const postApprovalHasilJadwalStokOpname = async (req, res) => {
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
      const resPost = await ApprovalHasilJadwalStokOpname(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Approval Jadwal dan Hasil Stok Opnme Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Approval Jadwal dan Hasil Stok Opnme Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListJadwalDanHasilStokOpname,
  getGenerateJadwalStokOpname,
  getCekGenBesi,
  deleteJadwalStokOpname,
  postSimpanHasilJadwalStokOpname,
  postSimpanGenerateHasilJadwalStokOpname,
  getListTimbangStokOpname,
  getMasterDetailHasilStokOpname,
  postHitungStokOpname,
  postApprovalHasilJadwalStokOpname,
};
