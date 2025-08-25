const moment = require('moment');
const { getInfo } = require('../../../../../models/erp/global');
const {
  buCustClick,
  buPiutangClick,
  buBayarClick,
  buOutClick,
  buJualClick,
  buBebanClick,
  buDetailBayarClick,
} = require('../../../../../models/erp/penjualan/PerformaSalesman/InfromasiDetailSalesman');
const { addLineNumbersByField } = require('../../../../../lib');

const getMasterDetailSalesman = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const data = await buCustClick(ent, params);

    res.json({
      status: true,
      message: 'Get MasterDetailSalesman Succes',
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportPiutang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buPiutangClick(ent, params);

    res.json({
      status: true,
      message: 'Get ReportPiutang Succes',
      data_Entitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. Sampai Dengan ${moment().format('DD MMMM YYYY')}`,
      data: addLineNumbersByField(data, 'nama_relasi'),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportHasilTagih = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buBayarClick(ent, params);

    res.json({
      status: true,
      message: 'Get Report Hasil Tagih Succes',
      data_Entitas: info[0].nama_divisi,
      data_Periode: `Periode tgl. Sampai Dengan ${moment().format('DD MMMM YYYY')}`,
      data: addLineNumbersByField(data, 'tgl_dokumen').map((item) => {
        return {
          ...item,
          tgl_dokumen: moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportOtdPesanan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buOutClick(ent, params);

    res.json({
      status: true,
      message: 'Get Report Otd Pesanan Succes',
      data_Entitas: info[0].nama_divisi,
      data: addLineNumbersByField(data, 'jenis').map((item) => {
        return {
          ...item,
          tanggal: moment(item.tanggal).format('DD-MM-YYYY'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportPenjualan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buJualClick(ent, params);

    res.json({
      status: true,
      message: 'Get Report Penjualan Succes',
      data_Entitas: info[0].nama_divisi,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportBeban = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buBebanClick(ent, params);

    res.json({
      status: true,
      message: 'Get Report Beban Succes',
      data_Entitas: info[0].nama_divisi,
      data: data.map((item) => {
        return {
          ...item,
          tanggal: moment(item.tanggal).format('DD-MM-YYYY'),
          tgl_dokumen: moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getReportPembayaran = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await buDetailBayarClick(ent, params);

    res.json({
      status: true,
      message: 'Get Report Detail Pembayaran Succes',
      data_Entitas: info[0].nama_divisi,
      data: addLineNumbersByField(data, 'nama_relasi').map((item) => {
        return {
          ...item,
          tanggal: moment(item.tanggal).format('DD-MM-YYYY'),
          tgl_dokumen: moment(item.tgl_dokumen).format('DD-MM-YYYY'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getDetailOtdPesanan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await buOutClick(ent, params);

    res.json({
      status: true,
      message: 'Get DetailOtdPesanan Succes',
      data: data.map((item) => {
        return {
          ...item,
          tanggal: moment(item.tanggal).format('DD-MM-YYYY'),
        };
      }),
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getMasterDetailSalesman,
  getReportPiutang,
  getReportHasilTagih,
  getDetailOtdPesanan,
  getReportOtdPesanan,
  getReportPenjualan,
  getReportPembayaran,
  getReportBeban,
};
