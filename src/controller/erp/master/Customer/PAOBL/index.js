const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListPengajuanAktivasiDanOpenBlacklist,
  DetailPengajuanAktivasiDanOpenBlacklist,
  ListCustomer,
  LevelOpenBlacklist,
  UpdatePengajuanAktivasiDanOpenBlacklist,
  SimpanPengajuanAktivasiDanOpenBlacklist,
  CustomerInfo,
  BatalPengajuanAktivasiDanOpenBlacklist,
} = require('../../../../../models/erp/master/Customer/PAOBL');

const getListPengajuanAktivasiDanOpenBlacklist = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPengajuanAktivasiDanOpenBlacklist(ent, params);

    res.json({
      status: true,
      message: 'Get ListPengajuanAktivasiDanOpenBlacklist Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailPengajuanAktivasiDanOpenBlacklist = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailPengajuanAktivasiDanOpenBlacklist(ent, params);

    res.json({
      status: true,
      message: 'Get DetailPengajuanAktivasiDanOpenBlacklist Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getInfoCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CustomerInfo(ent, params);

    res.json({
      status: true,
      message: 'Get CustomerInfo Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}
const postSimpanPengajuanAktivasiDanOpenBlacklist = async (req, res) => {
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
      const resPost = await SimpanPengajuanAktivasiDanOpenBlacklist(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Data Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Data Gagal',
      error: error.message,
    });
  }
};
const postUpdatePengajuanAktivasiDanOpenBlacklist = async (req, res) => {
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
      const resPost = await UpdatePengajuanAktivasiDanOpenBlacklist(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Data Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Gagal',
      error: error.message,
    });
  }
};
const getListCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListCustomer(ent, params);

    res.json({
      status: true,
      message: 'Get ListCustomer Succes',
      data: data.map((item) => {
        return {
          ...item,
          alamat_kirim1: item.alamat_kirim1.toString('utf8'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postBatalPengajuanAktivasiDanOpenBlacklist = async (req, res) => {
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
      const resPost = await BatalPengajuanAktivasiDanOpenBlacklist(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Batal Pengajuan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Batal Pengajuan Gagal',
      error: error.message,
    });
  }
};

const getLevelOpenBlacklist = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await LevelOpenBlacklist(ent, params);

    res.json({
      status: true,
      message: 'Get LevelOpenBlacklist Succes',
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
  getListPengajuanAktivasiDanOpenBlacklist,
  getDetailPengajuanAktivasiDanOpenBlacklist,
  postSimpanPengajuanAktivasiDanOpenBlacklist,
  postUpdatePengajuanAktivasiDanOpenBlacklist,
  postBatalPengajuanAktivasiDanOpenBlacklist,
  getListCustomer,
  getLevelOpenBlacklist,
  getInfoCustomer,
};
