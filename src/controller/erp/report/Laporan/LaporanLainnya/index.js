const moment = require('moment');
const { getInfo } = require('../../../../../models/erp/global');
const {
  KomparasiJualBeli,
  KomparasiPiutangPelanggan,
  KomparasiPiutangWarkat,
  KomparasiHutangSupplier,
  KomparasiHutangWarkat,
  SelisihJurnalPersediaan,
  quDenda1,
  quDenda2,
  quDenda3,
  quDendaSK1,
  quDendaSK2,
  quDendaSK3,
  KomparasiMutasiPersediaan,
  StokOverdue,
  quD1,
  quD2,
  StokOverdueIM,
  quD1Hana,
  quMStockDenda,
  quDStockDenda,
} = require('../../../../../models/erp/report/Laporan/LaporanLainnya');
const reportResponse = async (Entitas, rawData, Message) => {
  const [quInfo] = await getInfo(Entitas);
  const data = {
    status: true,
    message: Message,
    data_NamaPerusahaan: quInfo[0].nama_divisi,
    data: rawData,
  };
  return data;
};
const getKomparasiJualBeli = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KomparasiJualBeli(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get KomparasiJualBeli Succes').then((data) => {
        return {
          periode:
            'Periode Tgl. ' +
            moment(params.param1).format('DD MMMM YYYY') +
            ' s/d ' +
            moment(params.param2).format('DD MMMM YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKomparasiPiutangPelanggan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KomparasiPiutangPelanggan(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get KomparasiJualBeli Succes').then((data) => {
        return {
          periode: 'Per Tgl. ' + moment(params.param1).format('DD MMMM YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKomparasiPiutangWarkat = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KomparasiPiutangWarkat(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get KomparasiPiutangWarkat Succes').then((data) => {
        return {
          periode: 'Per Tgl. ' + moment(params.param1).format('DD MMMM YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKomparasiHutangSupplier = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KomparasiHutangSupplier(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get KomparasiHutangSupplier Succes').then((data) => {
        return {
          periode: 'Per Tgl. ' + moment(params.param1).format('DD MMMM YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKomparasiHutangWarkat = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await KomparasiHutangWarkat(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get KomparasiHutangWarkat Succes').then((data) => {
        return {
          periode: 'Per Tgl. ' + moment(params.param1).format('DD MMMM YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getKomparasiMutasiPersediaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const { vtSM, sTitle } = await KomparasiMutasiPersediaan(ent, params);

    res.json({
      status: true,
      message: 'Get Komparasi Mutasi Persediaan Succes',
      ReportTitle: sTitle,
      data: vtSM,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getSelisihJurnalPersediaan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await SelisihJurnalPersediaan(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get SelisihJurnalPersediaan Succes').then((data) => {
        return {
          periode: 'Periode ' + moment(params.param1).format('MMMM') + ' ' + moment(params.param2).format('YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDendaCabang = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtDenda = {};
  try {
    let Bulat = 0;
    await quDenda1(ent, params).then(([data]) => {
      vtDenda.target_omset = data[0].target;
      vtDenda.real_omset = data[0].realisasi;
      vtDenda.ach_omset = data[0].persen;
      vtDenda.selisih_omset = data[0].selisih;
      vtDenda.kpi_omset = data[0].kpi;
      vtDenda.persen_omset = data[0].denda;
      vtDenda.denda_omset = data[0].jumlah;
      vtDenda.denda_total = data[0].jumlah;
    });
    await quDenda2(ent, params).then(([data]) => {
      vtDenda.target_omset = data[0].target;
      vtDenda.real_omset = data[0].realisasi;
      vtDenda.ach_omset = data[0].persen;
      vtDenda.selisih_omset = data[0].selisih;
      vtDenda.kpi_omset = data[0].kpi;
      vtDenda.persen_omset = data[0].denda;
      vtDenda.denda_omset = data[0].jumlah;
      vtDenda.denda_total = data[0].jumlah;
    });
    await quDenda3(ent, params).then(([data]) => {
      vtDenda.total_stok = data[0].total;
      vtDenda.over_stok = data[0].overdue;
      vtDenda.ach_stok = data[0].persen;
      vtDenda.kpi_stok = data[0].kpi;
      vtDenda.persen_stok = data[0].denda;
      vtDenda.denda_stok = data[0].jumlah;
      vtDenda.denda_total = vtDenda.denda_total + data[0].jumlah;
    });
    Bulat = Math.trunc(parseFloat(vtDenda.denda_total / 1000) * 1000) + 1000;
    if (Bulat - vtDenda.denda_total === 1000) {
      //
    } else {
      vtDenda.denda_total = Bulat;
    }
    if (vtDenda.denda_bulat === 1000) {
      vtDenda.denda_bulat = 0;
    }
    res.json(
      await reportResponse(ent, vtDenda, 'Get SelisihJurnalPersediaan Succes').then((data) => {
        return {
          periode: 'Periode ' + moment(params.param1).format('MMMM') + ' ' + moment(params.param2).format('YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getStokOverdue = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await StokOverdue(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get Stok Overdue Succes').then((data) => {
        return {
          periode: 'Periode ' + moment(params.param2).format('DD-MM-YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDendaCabangSK = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtDendaSK = {};
  let Bulat = 0;
  try {
    await quDendaSK1(ent, params).then(([data]) => {
      vtDendaSK.target_omset = parseFloat(data[0].target);
      vtDendaSK.real_omset = parseFloat(data[0].realisasi);
      vtDendaSK.ach_omset = parseFloat(data[0].persen);
      vtDendaSK.selisih_omset = parseFloat(data[0].selisih);
      vtDendaSK.kpi_omset = parseFloat(data[0].kpi);
      vtDendaSK.persen_omset = parseFloat(data[0].denda);
      vtDendaSK.denda_omset = parseFloat(data[0].jumlah);
      vtDendaSK.denda_total = parseFloat(data[0].jumlah);
    });
    await quDendaSK2(ent, params).then(([data]) => {
      vtDendaSK.total_ar = parseFloat(data[0].total);
      vtDendaSK.over_ar = parseFloat(data[0].overdue);
      vtDendaSK.ach_ar = parseFloat(data[0].persen);
      vtDendaSK.kpi_ar = parseFloat(data[0].kpi);
      vtDendaSK.persen_ar = parseFloat(data[0].denda);
      vtDendaSK.denda_ar = parseFloat(data[0].jumlah);
      vtDendaSK.denda_total += parseFloat(data[0].jumlah);
    });
    await quDendaSK3(ent, params).then(([data]) => {
      vtDendaSK.total_stok = parseFloat(data[0].total);
      vtDendaSK.over_stok = parseFloat(data[0].overdue);
      vtDendaSK.ach_stok = parseFloat(data[0].persen);
      vtDendaSK.kpi_stok = parseFloat(data[0].kpi);
      vtDendaSK.persen_stok = parseFloat(data[0].denda);
      vtDendaSK.denda_stok = parseFloat(data[0].jumlah);
      vtDendaSK.denda_total += parseFloat(data[0].jumlah);
    });
    Bulat = Math.trunc(vtDendaSK.denda_total / 1000) * 1000 + 1000;
    if (!(Bulat - vtDendaSK.denda_total == 1000)) vtDendaSK.denda_total = Bulat;
    if (vtDendaSK.denda_bulat == 1000) vtDendaSK.denda_bulat = 0;
    res.json(
      await reportResponse(ent, vtDendaSK, 'Get getDendaCabangSK Succes').then((data) => {
        return {
          periode:
            'Periode ' +
            moment(params.param1).format('MMMM') +
            ' ' +
            moment(params.param2).format('YYYY') +
            ' ' +
            'Divisi [' +
            params.param3 +
            ']',
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDendaCabangIM = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtDendaCabangIM = {};
  let Bulat = 0;
  try {
    await quD1(ent, params).then(([data]) => {
      vtDendaCabangIM.total_ar = parseFloat(data[0].total);
      vtDendaCabangIM.over_ar = parseFloat(data[0].overdue);
      vtDendaCabangIM.ach_ar = parseFloat(data[0].persen);
      vtDendaCabangIM.kpi_ar = parseFloat(data[0].kpi);
      vtDendaCabangIM.persen_ar = parseFloat(data[0].denda);
      vtDendaCabangIM.denda_ar = parseFloat(data[0].jumlah);
      vtDendaCabangIM.denda_total += parseFloat(data[0].jumlah);
    });
    await quD2(ent, params).then(([data]) => {
      vtDendaCabangIM.total_stok = parseFloat(data[0].total);
      vtDendaCabangIM.over_stok = parseFloat(data[0].overdue);
      vtDendaCabangIM.ach_stok = parseFloat(data[0].persen);
      vtDendaCabangIM.kpi_stok = parseFloat(data[0].kpi);
      vtDendaCabangIM.persen_stok = parseFloat(data[0].denda);
      vtDendaCabangIM.denda_stok = parseFloat(data[0].jumlah);
      vtDendaCabangIM.denda_total += parseFloat(data[0].jumlah);
    });
    Bulat = Math.trunc(vtDendaCabangIM.denda_total / 1000) * 1000 + 1000;
    if (!(Bulat - vtDendaCabangIM.denda_total == 1000)) vtDendaCabangIM.denda_total = Bulat;
    if (vtDendaCabangIM.denda_bulat == 1000) vtDendaCabangIM.denda_bulat = 0;
    res.json(
      await reportResponse(ent, vtDendaCabangIM, 'Get getDendaCabangIM Succes').then((data) => {
        return {
          periode:
            params.param3 === 'all'
              ? 'Periode ' + moment(params.param1).format('MMMM') + ' ' + moment(params.param2).format('YYYY')
              : 'Periode ' +
                moment(params.param1).format('MMMM') +
                ' ' +
                moment(params.param2).format('YYYY') +
                ' ' +
                'Divisi [' +
                params.param3 +
                ']',
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getStokOverdueIM = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await StokOverdueIM(ent, params);

    res.json(
      await reportResponse(ent, data, 'Get Stok Overdue IM Succes').then((data) => {
        return {
          periode: 'Periode ' + moment(params.param2).format('DD-MM-YYYY'),
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getDendaCabangTanggal = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let vtDHana = {
    denda_total: 0,
  };
  try {
    await quD1Hana(ent, params).then(([item]) => {
      vtDHana.total_ar = parseFloat(item[0]['total']);
      vtDHana.over_ar = parseFloat(item[0]['overdue']);
      vtDHana.ach_ar = parseFloat(item[0]['persen']);
      vtDHana.kpi_ar = parseFloat(item[0]['kpi']);
      vtDHana.persen_ar = parseFloat(item[0]['denda']);
      vtDHana.denda_ar = parseFloat(item[0]['jumlah']);
      vtDHana.denda_total += vtDHana.denda_ar;
    });
    const [stockDenda] = await quMStockDenda(ent, params);
    let totalstok = 0;
    let totaloverdue = 0;
    let totaldenda = 0;
    if (stockDenda.length > 0) {
      for (const item of stockDenda) {
        totalstok += item.stok;
        const [detailStokDenda] = await quDStockDenda(
          ent,
          item.tgl_data,
          item.kode_gudang,
          item.kode_item,
          item.berat,
          item.hpp,
          item.stok,
        );
        if (detailStokDenda.length > 0) {
          for (const detail of detailStokDenda) {
            totaloverdue += detail.jumlah;
            totaldenda += (parseFloat(detail.persen) * parseFloat(detail.nilai)) / 100;
          }
        }
      }
    }
    vtDHana.total_stok = totalstok;
    vtDHana.over_stok = totaloverdue;
    if (totalstok == 0) {
      vtDHana.ach_stok = 0;
    } else {
      vtDHana.ach_stok = (totaloverdue / totalstok) * 100;
    }
    vtDHana.kpi_stok = 0;
    vtDHana.persen_stok = 1;
    vtDHana.denda_stok = totaldenda;
    vtDHana.denda_total += totaldenda;

    Bulat = Math.trunc(vtDHana.denda_total / 1000) * 1000 + 1000;
    if (!(Bulat - vtDHana.denda_total == 1000)) vtDHana.denda_total = Bulat;
    if (vtDHana.denda_bulat == 1000) vtDHana.denda_bulat = 0;
    res.json(
      await reportResponse(ent, vtDHana, 'Get Denda Cabang Tanggal Succes').then((data) => {
        return {
          periode:
            params.param2 === 'all'
              ? 'Periode ' +
                moment(params.param1).format('MMMM') +
                ' ' +
                moment(params.param1, 'YYYY-MM-DD').format('YYYY')
              : 'Periode ' +
                moment(params.param1).format('MMMM') +
                ' ' +
                moment(params.param1).format('YYYY') +
                ' ' +
                'Divisi [' +
                params.param2 +
                ']',
          ...data,
        };
      }),
    );
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
module.exports = {
  getKomparasiJualBeli,
  getKomparasiPiutangPelanggan,
  getKomparasiPiutangWarkat,
  getKomparasiHutangSupplier,
  getKomparasiHutangWarkat,
  getSelisihJurnalPersediaan,
  getDendaCabang,
  getDendaCabangSK,
  getKomparasiMutasiPersediaan,
  getStokOverdue,
  getDendaCabangIM,
  getStokOverdueIM,
  getDendaCabangTanggal,
};
