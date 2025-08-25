const { initializeBranchConnections } = require('../../../../../config/orm');
const { CreateTableDenda, ListSDP, SimpanSDP } = require('../../../../../models/erp/master/ProdukDanInsentif/SDP');

const getListSDP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const [data] = await ListSDP(ent, params);

    res.json({
      status: true,
      message: 'Get getListSDP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postCreateTable = async (req, res) => {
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
      const resPost = await CreateTableDenda(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Create Tabel Denda Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Create Tabel Denda Gagal',
      error: error.message,
    });
  }
};
const postSimpanSDP = async (req, res) => {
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
      const resPost = await SimpanSDP(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan SDP Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan SDP Gagal',
      error: error.message,
    });
  }
};
module.exports = { getListSDP, postCreateTable, postSimpanSDP };
