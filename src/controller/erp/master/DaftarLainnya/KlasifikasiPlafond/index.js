const { initializeBranchConnections } = require('../../../../../config/orm');
const { ListKlasifikasiPlafond, SimpanKlasifikasiPlafond } = require('../../../../../models/erp/master/DaftarLainnya/KlasifikasiPlafond');

const getListKlasifikasiPlafond = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListKlasifikasiPlafond(ent, params);

    res.json({
      status: true,
      message: 'Get ListKlasifikasiPlafond Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanKlasifikasiPlafond = async (req, res) => {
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
      const resPost = await SimpanKlasifikasiPlafond(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Klasifikasi Plafond Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Klasifikasi Plafond Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListKlasifikasiPlafond,
  postSimpanKlasifikasiPlafond,
};
