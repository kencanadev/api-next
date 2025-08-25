const { initializeBranchConnections } = require('../../../../../config/orm');
const { ProsesUangSaku, ListEntitas } = require('../../../../../models/erp/penjualan/PerformaSalesman/KUS');

const postProsesUangSaku = async (req, res) => {
  const { body } = req;

  let result;
  try {
    for (const data of body.uang_saku) {
      const entitas = data.entitas;
      const dbPools = await initializeBranchConnections();

      const dbEnt = dbPools.pools[entitas];

      if (!dbEnt) {
        throw new Error(`Invalid 'ent' value`);
      }
      result = await dbEnt.transaction(async (t) => {
        const resPost = await ProsesUangSaku(data, dbEnt, t);
        return resPost;
      });
    }
    res.status(200).json({
      status: true,
      message: 'Proses Konsolidasi Uang Saku Berhasil',
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Proses Konsolidasi Uang Saku Gagal',
      error: error.message,
    });
  }
};
const getListEntitas = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListEntitas(ent, params);

    res.json({
      status: true,
      message: 'Get List Entitas Succes',
      data: data.map((item) => {
        return {
          value: item.kodecabang,
          label: `[${item.kodecabang}] ${item.cabang}`,
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { postProsesUangSaku, getListEntitas };
