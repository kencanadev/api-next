const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListRealisasiBeritaAcara,
  quMRPEBA,
  quDRPEBA,
  SimpanRealisasiBeritaAcara,
  quAfterDialog,
  UpdateRealisasiBeritaAcara,
} = require('../../../../models/erp/pengadaan/RBA');

const getListRealisasiBeritaAcara = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListRealisasiBeritaAcara(ent, params);

    res.json({
      status: true,
      message: 'Get ListRealisasiBeritaAcara Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailRealisasiBeritaAcara = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    if (params.param2 == 0) {
      const [master] = await quMRPEBA(ent, params);
      const [detail] = await quDRPEBA(ent, params);
      const data = {
        master: master[0],
        detail: detail,
      };
      res.json({
        status: true,
        message: 'Get DetailRealisasiBeritaAcara Succes',
        data: data,
      });
    } else {
      const [data] = await quAfterDialog(ent, params);

      res.json({
        status: true,
        message: 'Get DetailRealisasiBeritaAcara Succes',
        data: data,
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanRealisasiBeritaAcara = async (req, res) => {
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
      const resPost = await SimpanRealisasiBeritaAcara(body, dbEnt, t);
      return resPost;
    });
    res.json({
      status: true,
      message: 'Simpan Realisasi Berita Acara Berhasil',
      data: result,
    });
  } catch (error) {
    res.json({
      status: false,
      message: 'Simpan Realisasi Berita Acara Gagal',
      error: error.message,
    });
  }
};

const patchUpdateRealisasiBeritaAcara = async (req, res) => {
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
      const resPost = await UpdateRealisasiBeritaAcara(body, dbEnt, t);
      return resPost;
    });
    res.json({
      status: true,
      message: 'Update RBA Berhasil',
      data: result,
    });
  } catch (error) {
    res.json({
      status: false,
      message: 'Update RBA Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListRealisasiBeritaAcara,
  getDetailRealisasiBeritaAcara,
  postSimpanRealisasiBeritaAcara,
  patchUpdateRealisasiBeritaAcara,
};
