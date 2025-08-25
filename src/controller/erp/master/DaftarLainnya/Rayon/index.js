const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  SimpanRayon,
  MasterRayon,
  DetailRayon,
  UpdateRayon,
} = require('../../../../../models/erp/master/DaftarLainnya/Rayon');

const postSimpanRayon = async (req, res) => {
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
      const resPost = await SimpanRayon(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Rayon Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Rayon Gagal',
      error: error.message,
    });
  }
};

const getDetailRayon = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await MasterRayon(ent, params);
    const [detail] = await DetailRayon(ent, params);
    const data = {
      master: master[0],
      detail: detail,
    };
    res.json({
      status: true,
      message: 'Get getDetailRayon Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateRayon = async (req, res) => {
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
      const resPost = await UpdateRayon(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Update Rayon Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Update Rayon Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  postSimpanRayon,
  getDetailRayon,
  patchUpdateRayon,
};
