const { initializeBranchConnections } = require('../../../../../config/orm');
const { Proses } = require('../../../../../models/erp/master/ProsesPeriodik/PerubahanPeriodeAkuntansi');

const postProses = async (req, res) => {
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
      const resPost = await Proses(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Perubahan Periode Akuntansi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Perubahan Periode Akuntansi Gagal',
      error: error.message,
    });
  }
};

module.exports = { postProses };
