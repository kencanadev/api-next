const { initializeBranchConnections } = require('../../../../config/orm');
const { getTahun, ProsesData } = require('../../../../models/erp/master/AnggaranAkun');

const getDataPendukung = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data = [];
  try {
    if (params.param1 === 'TAHUN') {
      [data] = await getTahun(ent, params);
    } else if (params.param1 === 'LISTDATA') {
      [data] = await getTahun(ent, params);
    }

    res.json({
      status: true,
      message: 'Get getDataPendukung Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postProsesData = async (req, res) => {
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
      const resPost = await ProsesData(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Anggaran Per Akun Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Anggaran Per Akun Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getDataPendukung,
  postProsesData,
};
