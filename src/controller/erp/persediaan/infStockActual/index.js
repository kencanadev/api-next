const { getInfo } = require('../../../../models/erp/global');
const {
  ListActualStock,
  quStokAwal,
  quKpAllGD,
  quKartuPersediaan,
  quInfoPaket,
  quInfoPaketElse,
  quAlternatif,
  DetailActualStock,
  quKPusat,
  quKCabang,
  quMutasi,
  quMB,
} = require('../../../../models/erp/persediaan/infStockActual');
const moment = require('moment');
const getListActualStock = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await ListActualStock(ent, params);

    res.json({
      status: true,
      message: 'Get ListActualStock Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getKartuStock = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data = [];
  let totalPenambahan = 0;
  let totalPengurangan = 0;

  try {
    const [info] = await getInfo(ent);
    [master] = await quStokAwal(ent, params);
    if (params.param1 == 0) {
      [detail] = await quKpAllGD(ent, params);
      let totalStokAkhir = master[0].awal;
      const modifiedDetail = detail.map((item, index) => {
        totalPenambahan += parseFloat(item.penerimaan);
        totalPengurangan += parseFloat(item.pengurangan);
        totalStokAkhir += parseFloat(item.penerimaan) - parseFloat(item.pengurangan);
        return {
          ...item,
          stock: totalStokAkhir,
          lineNum: index + 1,
        };
      });
      const newData = {
        master: master[0],
        detail: modifiedDetail,
      };
      data.push(newData);
      res.json({
        status: true,
        message: 'Get KartuStock Succes',
        data_Periode: `Periode tgl ${moment(params.param2).format('DD MMMM YYYY')} s/d ${moment(params.param3).format(
          'DD MMMM YYYY',
        )}`,
        data_PersedainFooter: `Persedian Sampai Dengan ${moment(params.param3).format('DD MMMM YYYY')}`,
        data_Entitas: info[0].nama_divisi,
        data_TotalPenambahan: totalPenambahan,
        data_TotalPengurangan: totalPengurangan,
        data_PeriodeAwal: newData.master.awal,
        data_TotalStokAkhir: totalStokAkhir,
        data: data[0],
      });
    } else {
      [detail] = await quKartuPersediaan(ent, params);
      let totalStokAkhir = master[0].awalgd;
      const modifiedDetail = detail.map((item, index) => {
        totalPenambahan += parseFloat(item.penerimaan);
        totalPengurangan += parseFloat(item.pengurangan);
        totalStokAkhir += parseFloat(item.penerimaan) - parseFloat(item.pengurangan);
        return {
          ...item,
          stock: totalStokAkhir,
          lineNum: index + 1,
        };
      });
      const newData = {
        master: master[0],
        detail: modifiedDetail,
      };
      data.push(newData);
      res.json({
        status: true,
        message: 'Get KartuStock Succes',
        data_Periode: `Periode tgl ${moment(params.param2).format('DD MMMM YYYY')} s/d ${moment(params.param3).format(
          'DD MMMM YYYY',
        )}`,
        data_PersedainFooter: `Persedian Sampai Dengan ${moment(params.param3).format('DD MMMM YYYY')}`,
        data_Entitas: info[0].nama_divisi,
        data_TotalPenambahan: totalPenambahan,
        data_TotalPengurangan: totalPengurangan,
        data_PeriodeAwal: newData.master.awalgd,
        data_TotalStokAkhir: totalStokAkhir,
        data: data[0],
      });
    }
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDaftarPaketDanAlternatifActualStock = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param3 === 'PAKET') {
      [data] = await quInfoPaket(ent, params);
      if (data.length == 0) {
        [data] = await quInfoPaketElse(ent, params);
      }
    } else if (params.param3 === 'ALTERNATIF') {
      [data] = await quAlternatif(ent, params);
    }
    res.json({
      status: true,
      message: 'Get DaftarPakeStockActual Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailActualStock = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await DetailActualStock(ent, params);
    const modifiedDetail = data.map((item, index) => {
      return {
        ...item,
        tanggal: item.tanggal.toString('utf8'),
      };
    });
    res.json({
      status: true,
      message: 'Get DetailActualStock Succes',
      data: modifiedDetail,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailStokPerGudang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  try {
    if (params.param1 == 1) {
      if (ent === '898' || ent === '698') {
        [data] = await quKPusat(ent, params);
      } else {
        [data] = await quKCabang(ent, params);
      }
    } else if (params.param1 == 0) {
      if (params.param6 == 'FIFO') {
        [data] = await quMutasi(ent, params);
      } else if (params.param6 == 'MB') {
        [data] = await quMB(ent, params);
      }
    }

    res.json({
      status: true,
      message: 'Get getDetailStokPerGudang Succes',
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
  getListActualStock,
  getKartuStock,
  getDaftarPaketDanAlternatifActualStock,
  getDetailActualStock,
  getDetailStokPerGudang,
};
