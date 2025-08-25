const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListPajak,
  DetailPajak,
  SimpanPajak,
  UpdatePajak,
} = require('../../../../../models/erp/master/DaftarLainnya/DaftarPajak');

const getListPajak = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPajak(ent, params);

    res.json({
      status: true,
      message: 'Get getListPajak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailPajak = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailPajak(ent, params);

    res.json({
      status: true,
      message: 'Get getDetailPajak Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanPajak = async (req, res) => {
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
      const resPost = await SimpanPajak(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Pajak Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Pajak Gagal',
      error: error.message,
    });
  }
};
const postUpdatePajak = async (req, res) => {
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
      const resPost = await UpdatePajak(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Pajak Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Pajak Gagal',
      error: error.message,
    });
  }
};

module.exports = {
  getListPajak,
  getDetailPajak,
  postSimpanPajak,
  postUpdatePajak,
};
