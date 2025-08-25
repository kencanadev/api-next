const {
  ListPengadaanDashboard,
  AnalisaStokPengadaanDashboard,
  quCatatan,
  InfoGudangTransitPengadaanDashboard,
  DetailItemODPengadaanDashboard,
  InfoGudangCustomerPengadaanDashboard,
  InfoGudangTTBPengadaanDashboard,
  quMi,
  quDi,
  quBeli,
  quSotlSol,
  quDataPO,
  PartialUpdatePengadaanDashboard,
  quMasterFollowUp,
  quDetailFollowUp,
  quAverageHari,
  PesanTransit,
} = require('../../../../models/erp/dashboard/PENGADAAN');
const moment = require('moment');
const { execCMD } = require('../../../../models/erp/global');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListPengadaanDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get ListPengadaanDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getAnalisaStokPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await AnalisaStokPengadaanDashboard(ent, params);
    const modifiedData = await Promise.all(
      data.map(async (item) => {
        const [quCatMemo] = await quCatatan(ent, item.kode_item);
        return {
          ...item,
          catatanMemo: quCatMemo.length > 0 ? quCatMemo : null,
        };
      }),
    );

    res.json({
      status: true,
      message: 'Get AnalisaStokPengadaanDashboard Succes',
      data: modifiedData,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getInfoGudangTransitPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await InfoGudangTransitPengadaanDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get InfoGudangTransitPengadaanDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailItemODPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailItemODPengadaanDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get DetailItemODPengadaanDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getInfoGudangCustomerPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await InfoGudangCustomerPengadaanDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get InfoGudangCustomerPengadaanDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getInfoGudangTTBPengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await InfoGudangTTBPengadaanDashboard(ent, params);

    res.json({
      status: true,
      message: 'Get InfoGudangCustomerPengadaanDashboard Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getListStokOverduePengadaanDashboard = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtDetail = [];
  let vtDetailTemplate = {
    nama: '',
    kode_gudang: '',
    nama_gudang: '',
    jenis_gudang: '',
    kode_item: '',
    no_item: '',
    nama_item: '',
    catatan: '',
    stok: '',
    hari: '',
    tonase: '',
    hpp: '',
    overdue: '',
    nilai: '',
    tgl_data: '',
    berat: '',
    batas: '',
    tebal: '',
    tgl_buat: '',
    tgl_followup: '',
    aksi: '',
    od: '',
    faktur: '',
  };
  try {
    await quMi(ent, params).then(async (result) => {
      for (const item of result.data[0]) {
        const parametes = {
          tgl_data: item?.tgl_data,
          kode_gudang: item?.kode_gudang,
          kode_item: item?.kode_item,
          berat: item?.berat,
          hpp: item?.hpp,
          stok: item?.stok,
          batas: item?.batas,
        };

        const [resultDi] = await quDi(ent, parametes);
        let newData = {
          ...vtDetailTemplate,
          nama: resultDi[0]?.nama_gudang,
          kode_gudang: item?.kode_gudang,
          nama_gudang: resultDi[0]?.nama_gudang,
          tebal: item?.tebal,
          jenis_gudang: resultDi[0]?.jenis_gudang,
          kode_item: item?.kode_item,
          no_item: resultDi[0]?.no_item,
          nama_item: resultDi[0]?.nama_item,
          catatan: item?.catatan,
          stok: item?.stok,
          tgl_data: item?.tgl_data,
          berat: item?.berat,
          batas: item?.batas,
        };
        let n1 = 0,
          n2 = 0,
          n3 = 0;
        for (const Di of resultDi) {
          n1 += Di?.tonase;
          n2 += Di?.jumlah;
          n3 += Di?.nilai;
        }
        newData.hari = resultDi?.at(-1)?.umur_stok;
        newData.tonase = n1;
        newData.hpp = item?.hpp;
        newData.overdue = n2;
        newData.nilai = n3;

        const quList = await execCMD(
          result.connection,
          `SELECT tgl_buat,tgl_followup,aksi,DATEDIFF(tgl_followup,CURDATE()) AS od 
          FROM tb_followup_stok 
          WHERE tampil="Y" 
            AND kode_item= "${item?.kode_item}" 
            AND kode_gudang= "${item?.kode_gudang}" 
          ORDER BY tgl_buat DESC LIMIT 1;`,
        );
        if (quList.length > 0) {
          newData.tgl_buat = quList[0]?.tgl_buat;
          newData.tgl_followup = quList[0]?.tgl_followup;
          newData.aksi = quList[0]?.aksi;
          newData.od = quList[0]?.od;
        } else {
          newData.tgl_buat = '';
          newData.tgl_followup = '';
          newData.aksi = '';
          newData.od = '';
        }
        const quList2 = await execCMD(
          result.connection,
          `SELECT b.kode_fj 
          FROM tb_d_fj a 
          LEFT JOIN tb_m_fj b ON b.kode_fj=a.kode_fj 
          WHERE a.kode_item= "${item?.kode_item}" 
           AND b.tgl_fj >= ADDDATE(NOW(), INTERVAL -7 DAY) 
          LIMIT 1;`,
        );
        if (quList2.length > 0) {
          newData.faktur = 1;
        } else {
          newData.faktur = 0;
        }

        vtDetail.push(newData);
      }
    });

    res.json({
      status: true,
      message: 'Get ListStokOverduePengadaanDashboard Succes',
      length: vtDetail.length,
      data: vtDetail,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postPartialUpdateOutstandingTask = async (req, res) => {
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
      const resPost = await quBeli(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Data Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Gagal',
      error: error.message,
    });
  }
};

const getDetailStokAnalisa = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'SOLTSOL') {
      [data] = await quSotlSol(ent, params);
    } else if (params.param1 === 'PO') {
      [data] = await quDataPO(ent, params);
    }

    res.json({
      status: true,
      message: 'Get DetailStokAnalisa Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const postPartialUpdatePengadaanDashboard = async (req, res) => {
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
      let resPost = await PartialUpdatePengadaanDashboard(body, dbEnt, t);
      return resPost;
    });
    res.status(200).json({
      status: true,
      message: 'Update Data Berhasil Berhasil',
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: 'Update Data Berhasil Gagal',
      error: error.message,
    });
  }
};
const getHistoryFollowupDashboardPengadaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 === 'master') {
      [data] = await quMasterFollowUp(ent, params);
    } else if (params.param1 === 'detail') {
      [data] = await quDetailFollowUp(ent, params);
    } else if (params.param1 === 'detailOverdue') {
      const newParams = {
        tgl_data: params.param5,
        kode_gudang: params.param3,
        kode_item: params.param2,
        hpp: parseFloat(params.param6),
        stok: Number(params.param7),
        batas: Number(params.param8),
        berat: parseFloat(params.param9),
      };
      [data] = await quDi(ent, newParams);
    } else if (params.param1 === 'averageHari') {
      [data] = await quAverageHari(ent, params);
    }

    res.json({
      status: true,
      message: `Get ${params.param1 === 'master' ? 'Master Follow Up' : 'Detail Follow Up'}  Success`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getPesanTransit = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await PesanTransit(ent, params);

    res.json({
      status: true,
      message: 'Get PesanTransit Succes',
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
  getListPengadaanDashboard,
  getAnalisaStokPengadaanDashboard,
  getInfoGudangTransitPengadaanDashboard,
  getDetailItemODPengadaanDashboard,
  getInfoGudangCustomerPengadaanDashboard,
  getInfoGudangTTBPengadaanDashboard,
  getListStokOverduePengadaanDashboard,
  postPartialUpdateOutstandingTask,
  getDetailStokAnalisa,
  postPartialUpdatePengadaanDashboard,
  getHistoryFollowupDashboardPengadaan,
  getPesanTransit,
};
