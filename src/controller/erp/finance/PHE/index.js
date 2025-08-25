const { initializeBranchConnections } = require('../../../../config/orm');
const {
  ListPHE,
  ListAlokasiPembyaranPHE,
  ListEkspedisiPHE,
  SimpanPHE,
  DetailPHE,
  UpdatePHE,
  PembayaranPHE,
  ReleasePHE,
} = require('../../../../models/erp/finance/PHE');
const { getMasterPpi, getJurnalPpi } = require('../../../../models/erp/finance/PPI');

const getListPHE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let result;
  try {
    const [data] = await ListPHE(ent, params);
    if (params.param8 == 0) {
      result = data.filter((item) => item.approval !== 'Y');
    } else if (params.param8 == 1) {
      result = data.filter((item) => item.approval === 'Y' && item.status !== 'Lunas');
    } else if (params.param8 == 2) {
      result = data.filter((item) => item.status === 'Lunas');
    }
    res.json({
      status: true,
      message: 'Get getListPHE Succes',
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListAlokasiPembyaranPHE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListAlokasiPembyaranPHE(ent, params);

    res.json({
      status: true,
      message: 'Get getListAlokasiPembyaranPHE Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListEkspedisiPHE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListEkspedisiPHE(ent, params);

    res.json({
      status: true,
      message: 'Get getListEkspedisiPHE Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const postSimpanPHE = async (req, res) => {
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
      const resPost = await SimpanPHE(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan PHE Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan PHE Gagal',
      error: error.message,
    });
  }
};

const getDetailPHE = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [master] = await DetailPHE(ent, params);
    const [alokasiPembayaran] = await ListAlokasiPembyaranPHE(ent, params);
    const [masterJurnal] = await getMasterPpi(ent, params.param5);
    const [detailJurnal] = await getJurnalPpi(ent, params.param5, '', '');
    const data = {
      master: master[0],
      alokasiPembayaran: alokasiPembayaran,
      masterJurnal: masterJurnal,
      detailJurnal: detailJurnal,
    };
    res.json({
      status: true,
      message: 'Get getDetailPHE Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const patchUpdatePHE = async (req, res) => {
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
      const resPost = await UpdatePHE(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update PHE Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update PHE Gagal',
      error: error.message,
    });
  }
};
const patchPembayaranPHE = async (req, res) => {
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
      const resPost = await PembayaranPHE(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Pembayaran PHE Berhasil',
      data: body,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Pembayaran PHE Gagal',
      error: error.message,
    });
  }
};
const postReleasePHE = async (req, res) => {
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
      const resPost = await ReleasePHE(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Release PHE Berhasil',
      data: body,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Release PHE Gagal',
      error: error.message,
    });
  }
};


module.exports = {
  getListPHE,
  getListAlokasiPembyaranPHE,
  getListEkspedisiPHE,
  postSimpanPHE,
  getDetailPHE,
  patchUpdatePHE,
  patchPembayaranPHE,
  postReleasePHE
};
