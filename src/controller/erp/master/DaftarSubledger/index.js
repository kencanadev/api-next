const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListAkunSubledger,
  LookupAkun,
  DetailSubledger,
  ListCustomer,
  ListSalesman,
  SimpanSubledger,
  HapusSubledger,
} = require('../../../../models/erp/master/DaftarSubledger');

const getListAkunSubledger = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListAkunSubledger(ent, params);

    res.json({
      status: true,
      message: 'Get ListAkunSubledger Succes',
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
const getDetailSubledger = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailSubledger(ent, params);

    res.json({
      status: true,
      message: 'Get DetailSubledger Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListCustomer = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [dataRes] = await ListCustomer(ent, params);
    const data = dataRes.map((item) => {
      return { ...item, alamat_kirim1: item.alamat_kirim1.toString('utf8') };
    });
    res.json({
      status: true,
      message: 'Get ListCustomer Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getListSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListSalesman(ent, params);

    res.json({
      status: true,
      message: 'Get ListSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanSubledger = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let prefix = body.type === 'insert' ? 'Simpan' : 'UPDATE';
  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanSubledger(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: prefix + ' Subledger Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: prefix + ' Subledger Gagal',
      error: error.message,
    });
  }
};

const postHapusSubledger = async (req, res) => {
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
      const resPost = await HapusSubledger(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Hapus Subledger Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Hapus Subledger Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListAkunSubledger,
  getLookupAkun,
  getDetailSubledger,
  getListCustomer,
  getListSalesman,
  postSimpanSubledger,
  postHapusSubledger,
};
