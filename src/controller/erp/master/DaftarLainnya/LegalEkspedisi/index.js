const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListLegalitasEkspedisi,
  quLegalEkspedisi,
  quArmada,
  quDataHargaEks,
  SimpanLegalitasEkspedisi,
  UpdateLegalitasEkspedisi,
} = require('../../../../../models/erp/master/DaftarLainnya/LegalEkspedisi');

const getListLegalitasEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListLegalitasEkspedisi(ent, params);

    res.json({
      status: true,
      message: 'Get ListLegalitasEkspedisi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDetailLegalitasEkspedisi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [Armada] = await quArmada(ent, params);
    const [LegalEkspedisi] = await quLegalEkspedisi(ent, params);
    const [DataHargaEks] = await quDataHargaEks(ent, params);
    const data = {
      Armada: Armada,
      LegalEkspedisi: LegalEkspedisi[0],
      DataHargaEks: DataHargaEks,
    };
    res.json({
      status: true,
      message: 'Get DetailLegalitasEkspedisi Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanLegalitasEkspedisi = async (req, res) => {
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
      const resPost = await SimpanLegalitasEkspedisi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Legalitas Ekspedisi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Legalitas Ekspedisi Gagal',
      error: error.message,
    });
  }
};
const postUpdateLegalitasEkspedisi = async (req, res) => {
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
      const resPost = await UpdateLegalitasEkspedisi(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Legalitas Ekspedisi Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Legalitas Ekspedisi Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListLegalitasEkspedisi,
  getDetailLegalitasEkspedisi,
  postSimpanLegalitasEkspedisi,
  postUpdateLegalitasEkspedisi,
};
