const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListKecamatan,
  ListKelurahan,
  SimpanKecamatanKelurahan,
  CheckKecamatanKelurahan,
} = require('../../../../../models/erp/master/DaftarLainnya/KecamatanKelurahan');

const getListKecamatanKelurahan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Kecamatan] = await ListKecamatan(ent, params);
    const [Kelurahan] = await ListKelurahan(ent, params);
    const data = {
      Kecamatan,
      Kelurahan,
    };
    res.json({
      status: true,
      message: 'Get ListKecamatanKelurahan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanKecamatanKelurahan = async (req, res) => {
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
      const resPost = await SimpanKecamatanKelurahan(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Kecamatan & Kelurahan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Kecamatan & Kelurahan Gagal',
      error: error.message,
    });
  }
};

const getCheckKecamatanKelurahan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await CheckKecamatanKelurahan(ent, params);

    res.json({
      status: true,
      message: 'Get CheckKecamatanKelurahan Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getListKecamatanKelurahan,
  postSimpanKecamatanKelurahan,
  getCheckKecamatanKelurahan,
};
