const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  ListPerhitunganHargaDasarMinimal,
  StrukturHargaHargaDasarMinimal,
  MembershipHargaDasarMinimal,
  KategoriHargaDasarMinimal,
  ListHistoryHKPHargaDasarMinimal,
  PerubahanHargaDasarMinimal,
} = require('../../../../../models/erp/dashboard/STDHARGAJUAL/PDHJM');

const getListPerhitunganHargaDasarMinimal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPerhitunganHargaDasarMinimal(ent, params);

    res.json({
      status: true,
      message: 'Get ListPerhitunganHargaDasarMinimal Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postStrukturHargaHargaDasarMinimal = async (req, res) => {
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
      const resPost = await StrukturHargaHargaDasarMinimal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: `${body.request === 'GET' ? 'GET' : 'Simpan'}  Struktur Harga Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${body.request === 'GET' ? 'GET' : 'Simpan'}  Struktur Harga Gagal`,
      error: error.message,
    });
  }
};
const postMembershipHargaDasarMinimal = async (req, res) => {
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
      const resPost = await MembershipHargaDasarMinimal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: `${body.request === 'GET' ? 'GET' : 'Simpan'}  Membership Harga Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `${body.request === 'GET' ? 'GET' : 'Simpan'}  Membership Harga Gagal`,
      error: error.message,
    });
  }
};
const postKategoriHargaDasarMinimal = async (req, res) => {
  const { body } = req;
  const entitas = body.entitas;
  let message;
  let result;
  try {
    const dbPools = await initializeBranchConnections();

    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    result = await dbEnt.transaction(async (t) => {
      const resPost = await KategoriHargaDasarMinimal(body, dbEnt, t);
      return resPost;
    });
    if (body.request === 'GET') {
      message = 'Ambil Data';
    } else if (body.request === 'UPDATE') {
      message = 'Update';
    } else if (body.request === 'DELETE') {
      message = 'Hapus';
    } else {
      message = 'Simpan';
    }
    res.status(200).json({
      status: true,
      message: `${message} Kategori Harga Berhasil`,
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: `Kategori Harga Gagal`,
      error: error.message,
    });
  }
};

const getListHistoryHKPHargaDasarMinimal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListHistoryHKPHargaDasarMinimal(ent, params);

    res.json({
      status: true,
      message: 'Get ListHistoryHKPHargaDasarMinimal Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanPerubahanHargaDasarMinimal = async (req, res) => {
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
      const resPost = await PerubahanHargaDasarMinimal(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Perubahan Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Perubahan Gagal',
      error: error.message,
    });
  }
};
module.exports = {
  getListPerhitunganHargaDasarMinimal,
  postStrukturHargaHargaDasarMinimal,
  postMembershipHargaDasarMinimal,
  postKategoriHargaDasarMinimal,
  getListHistoryHKPHargaDasarMinimal,
  postSimpanPerubahanHargaDasarMinimal,
};
