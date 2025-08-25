const { initializeBranchConnections } = require('../../../../config/orm');
const { TipeChecklist, DataAktivaTetap, JenisAktiva, SubTipeAktiva, ListDivisiAktiva, MetodeGarisLurus, quOpnameAktivaTetap, ImageAktiva, quAdjustAktivaTetap, quAktiva, getTotAdjust, SettingAkunAktiva, SubledgerAktiva, SimpanAktivaTetap, UpdateAktivaTetap } = require('../../../../models/erp/master/AktivaTetap');
const getDataAktivaTetap = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DataAktivaTetap(ent, params);

    res.json({
      status: true,
      message: 'Get Dat aAktiva Tetap Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getTipeChecklist = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await TipeChecklist(ent, params);

    res.json({
      status: true,
      message: 'Get Tipe Checklist Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getJenisAktiva = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await JenisAktiva(ent, params);

    res.json({
      status: true,
      message: 'Get Jenis Aktiva Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getSubTipeAktiva = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SubTipeAktiva(ent, params);

    res.json({
      status: true,
      message: 'Get Sub Tipe Aktiva Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListDivisiAktiva = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListDivisiAktiva(ent, params);

    res.json({
      status: true,
      message: 'Get List Divisi Aktiva Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getTotalAdjust = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  try {
    const data = await getTotAdjust(ent, params);  
    
    res.json({
      status: true,
      message: 'Get Total Adjustment Aktiva Tetap Succes',
      data: data,
    });
  } catch (error) {
    throw new Error('Error calculating total adjustment: ' + error.message);
  }
}

const getDetailAktivaTetap = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [aktiva] = await quAktiva(ent, params);
    console.log('atkv', aktiva);
    const payloadPenyusutan = {
      param1: aktiva[0].umur_bulan,
      param2: aktiva[0].tgl_mulai,
      param3: aktiva[0].harga_perolehan,
      param4: aktiva[0].nilai_residu,
      param5: params.param1,
    };
    const penyusutan = await MetodeGarisLurus(ent, payloadPenyusutan);
    const [opname] = await quOpnameAktivaTetap(ent, params);
    const [images] = await ImageAktiva(ent, params);
    const [adjust] = await quAdjustAktivaTetap(ent, params);
    const [master] = await quAktiva(ent, params);

    res.json({
      status: true,
      message: 'Get Data Aktiva Tetap Succes',
      data: {
        master: master,
        penyusutan: penyusutan,
        opname: opname,
        images: images,
        adjust: adjust,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getPenyusutanGarisLurus = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await MetodeGarisLurus(ent, params);
    // console.log('penyusutan', data);
    res.json({
      status: true,
      message: 'Get Penyusutan Garis Lurus Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const getSettingAkunAktiva = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [aktivaTetap] = await SettingAkunAktiva(ent, {param1: 'Aktiva Tetap'});
    const [akumulasiDepresiasi] = await SettingAkunAktiva(ent, {param1: 'Akumulasi Penyusutan'});
    const [bebanDepresiasi] = await SettingAkunAktiva(ent, {param1: 'Beban'});
    res.json({
      status: true,
      message: 'Get Setting Akun Aktiva Succes',
      data: {
        aktivaTetap,
        akumulasiDepresiasi,
        bebanDepresiasi
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const getSubledgerAktiva = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await SubledgerAktiva(ent, params);
    res.json({
      status: true,
      message: 'Get Subledger Aktiva Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const postSimpanAktivaTetap = async (req, res) => {
  const { body } = req;
  const ent = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await SimpanAktivaTetap(body, dbEnt, t);
      return resPost;
    });
    const data = result;
    res.json({
      status: true,
      message: 'Simpan Aktiva Tetap Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

const patchUpdateAktivaTetap = async (req, res) => {
  const { body } = req;
  const ent = body.entitas;
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (!dbEnt) {
      throw new Error(`Invalid 'ent' value`);
    }
    const result = await dbEnt.transaction(async (t) => {
      const resPost = await UpdateAktivaTetap(body, dbEnt, t);
      return resPost;
    });
    const data = result;
    res.json({
      status: true,
      message: 'Update Aktiva Tetap Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
}

module.exports = {
  getDataAktivaTetap,
  getTipeChecklist,
  getJenisAktiva,
  getDetailAktivaTetap,
  getSubTipeAktiva,
  getListDivisiAktiva,
  getTotalAdjust,
  getPenyusutanGarisLurus,
  getSettingAkunAktiva,
  getSubledgerAktiva,
  postSimpanAktivaTetap,
  patchUpdateAktivaTetap
};
