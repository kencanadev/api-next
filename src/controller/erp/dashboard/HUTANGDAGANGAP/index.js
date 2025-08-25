const { getSetting, getInfo } = require('../../../../models/erp/global');
const moment = require('moment');
const {
  quTask,
  quHutang,
  quWarkat,
  quAR,
  quAP,
  SimpanVoucher,
  MasterVCH,
  DetailVCH,
  FBVoucher,
  QUListVoucher,
  updateVoucher,
  quMV,
  quDV,
  quBankSupp,
  quItemPB,
  quGudangPB,
} = require('../../../../models/erp/dashboard/HUTANGDAGANGAP');
const { initializeBranchConnections } = require('../../../../config/orm');

const getHutangDagangAP = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    const [settings] = await getSetting(ent);
    if (params.param1 == 0) {
      [data] = await quTask(ent, params);
    } else if (params.param1 == 1) {
      [data] = await quHutang(ent, params, settings[0]);
    } else if (params.param1 == 2) {
      [data] = await quWarkat(ent, settings[0]);
    } else if (params.param1 == 3) {
      const [AR] = await quAR(ent, params);
      const [AP] = await quAP(ent, params);
      data = { AR, AP };
    }

    res.json({
      status: true,
      message: 'Get getHutangDagangAP Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postSimpanVoucher = async (req, res) => {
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
      const resPost = await SimpanVoucher(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Simpan Voucher Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Simpan Voucher Gagal',
      error: error.message,
    });
  }
};
const getMasterDetailVoucher = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'MASTER') {
      [data] = await MasterVCH(ent, params);
    } else if (params.param1 === 'DETAIL') {
      [data] = await DetailVCH(ent, params);
    } else if (params.param1 === 'FB') {
      [data] = await FBVoucher(ent, params);
    } else if (params.param1 === 'DATALIST') {
      [data] = await QUListVoucher(ent, params);
    }

    res.json({
      status: true,
      message: 'Get getMasterDetailVoucher Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const patchUpdateVoucher = async (req, res) => {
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
      const resPost = await updateVoucher(body, dbEnt, t);
      return resPost;
    });

    res.status(200).json({
      status: true,
      message: 'Update Data Voucer Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Voucer Gagal',
      error: error.message,
    });
  }
};

const getCetakVoucher = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent, params);
    const [MV] = await quMV(ent, params);
    const [DV] = await quDV(ent, params);
    const [BankSupp] = await quBankSupp(ent, {
      param1: params.param1,
      param2: params.param2 === 'PKP' ? 'Y' : 'N',
    });
    const [ItemPB] = await quItemPB(ent, params);
    const [GudangPB] = await quGudangPB(ent, params);
    const data = {
      Master: MV[0],
      Detail: DV,
      BankSupplier: BankSupp[0]['bank'],
      ItemPB: ItemPB,
      GudangPB: GudangPB[0]['nama_gudang'],
    };
    res.json({
      status: true,
      message: 'Get CekVoucher Succes',
      data_NamaDivisi: info[0]['nama_divisi'],
      data_NoVCH: MV[0]['no_vch'],
      data_TglVCH: moment(MV[0]['tgl_vch']).format('DD-MM-YYYY'),
      data_Dibayar: MV[0]['bayar'],
      data_JenisPKP: MV[0]['jenis_pkp'],
      data_BankPembayaran: BankSupp[0]['bank'],
      data_Gudang: GudangPB[0]['nama_gudang'],
      data_Catatan: MV[0]['catatan'],
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = { getHutangDagangAP, postSimpanVoucher, getMasterDetailVoucher, patchUpdateVoucher, getCetakVoucher };
