const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListEkspedisi, SimpanEkspedisi } = require('../../../../../models/erp/master/DaftarLainnya/Ekspedisi');

const getListEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListEkspedisi(ent, params);

    res.json({
      status: true,
      message: 'Get getListEkspedisi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanEkspedisi = async (req, res) => {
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
      const resPost = await SimpanEkspedisi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Ekspedisi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Ekspedisi Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListEkspedisi,
  postSimpanEkspedisi,
};
