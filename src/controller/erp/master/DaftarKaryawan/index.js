const { initializeBranchConnections } = require('../../../../config/orm');
const { formatNumber, addLineNumbersByField } = require('../../../../lib');
const { getInfo } = require('../../../../models/erp/global');
const {
  ListKaryawan,
  DetailBeban,
  JabatanKaryawan,
  SalesmanKaryawan,
  DetailKaryawan,
  SimpanKaryawan,
  HapusKaryawan,
  UpdateKaryawanHris,
  afterUpdate,
} = require('../../../../models/erp/master/DaftarKaryawan');
const moment = require('moment');
const getListKaryawan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListKaryawan(ent, params);

    res.json({
      status: true,
      message: 'Get ListKaryawan Sukses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailBebanKaryawan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailBeban(ent, params);
    const [karyawan] = await DetailKaryawan(ent, params.param1);
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get DetailBebanKaryawan Sukses',
      data_NamaDivisi: info[0].nama_divisi,
      dataNamaKaryawan: karyawan[0].nama_kry,
      data: addLineNumbersByField(
        data.map((item) => {
          return {
            ...item,
            tgl_dokumen: moment(item.tgl_dokumen).format('DD-MM-YYYY'),
            jumlah_mu_str: formatNumber(parseFloat(item.jumlah_mu)),
            jumlah_mu: parseFloat(item.jumlah_mu),
          };
        }),
        'bulan',
        'lineNume',
      ),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getJabatanKaryawan = async (req, res) => {
  const ent = req.query.entitas;
  try {
    const [data] = await JabatanKaryawan(ent);

    res.json({
      status: true,
      message: 'Get jabatanKaryawan Sukses',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailKaryawan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailKaryawan(ent, params.param1);

    return res.json({
      status: true,
      message: 'Get detailKaryawan Sukses',
      data: data,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSalesmanKaryawan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await SalesmanKaryawan(ent, params);

    return res.json({
      status: true,
      message: 'Get salesmanKaryawan Sukses',
      data: data,
    });
  } catch (error) {
    return res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanKaryawan = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];
    body.state = 'create';

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanKaryawan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Create Karyawan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Create Karyawan Gagal',
      error: error.message,
    });
  }
};

const patchUpdateKaryawan = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;

  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];
    body.state = 'update';

    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanKaryawan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Karyawan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Karyawan Gagal',
      error: error.message,
    });
  }
};

const postHapusKaryawan = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' value");
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await HapusKaryawan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Delete Karyawan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Delete Karyawan Gagal',
      error: error.message,
    });
  }
};
const postUpdateKaryawanHris = async (req, res) => {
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
      const resPost = await UpdateKaryawanHris(body, dbEnt, t);
      return resPost;
    });
    await afterUpdate(dbEnt, result);
    res.status(200).json({
      status: true,
      message: 'Update Karyawan HRIS Berhasil',
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Karyawan HRIS Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListKaryawan,
  getDetailBebanKaryawan,
  getJabatanKaryawan,
  getSalesmanKaryawan,
  getDetailKaryawan,
  postSimpanKaryawan,
  patchUpdateKaryawan,
  postHapusKaryawan,
  postUpdateKaryawanHris,
};
