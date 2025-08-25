const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListSBBPP, quMIns, quDIns, SimpanSBBPP, UpdateSBBPP } = require('../../../../../models/erp/master/ProdukDanInsentif/SBBPP');

const getListSBBPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListSBBPP(ent, params);

    res.json({
      status: true,
      message: 'Get List SBBPP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailSBBPP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Master] = await quMIns(ent, params);
    const [Detail] = await quDIns(ent, params);

    res.json({
      status: true,
      message: 'Get Detail SBBPP Succes',
      data: {
        master: Master[0] ?? null,
        detail: Detail,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanSBBPP = async (req, res) => {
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
      const resPost = await SimpanSBBPP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Setting Batas Bayar dan Produk Insentif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Setting Batas Bayar dan Produk Insentif Gagal',
      error: error.message,
    });
  }
};

const putUpdateSBBPP = async (req, res) => {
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
      const resPost = await UpdateSBBPP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Setting Batas Bayar dan Produk Insentif Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Setting Batas Bayar dan Produk Insentif Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListSBBPP,
  getDetailSBBPP,
  postSimpanSBBPP,
  putUpdateSBBPP,
};
