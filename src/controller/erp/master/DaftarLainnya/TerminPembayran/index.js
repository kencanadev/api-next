const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListTerminPembayaran,
  DetailTerminPembayaran,
  SimpanTerminPembayaran,
  UpdateTerminPembayaran,
} = require('../../../../../models/erp/master/DaftarLainnya/TerminPembayran');

const getListTerminPembayaran = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListTerminPembayaran(ent, params);

    res.json({
      status: true,
      message: 'Get getListTerminPembayaran Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailTerminPembayaran = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailTerminPembayaran(ent, params);

    res.json({
      status: true,
      message: 'Get getListTerminPembayaran Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanTerminPembayaran = async (req, res) => {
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
      const resPost = await SimpanTerminPembayaran(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Termin Pembayaran Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Termin Pembayaran Gagal',
      error: error.message,
    });
  }
};

const postUpdateTerminPembayaran = async (req, res) => {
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
      const resPost = await UpdateTerminPembayaran(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Termin Pembayaran Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Termin Pembayaran Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListTerminPembayaran,
  getDetailTerminPembayaran,
  postSimpanTerminPembayaran,
  postUpdateTerminPembayaran,
};
