const { getSetting, getInfo } = require('../../../../../models/erp/global');
const {
  quNeracaStandarActiva,
  quLBStandarActiva,
  quNeracaStandarPasiva,
  LaporanKeuanganLabaRugiStandar,
  LaporanKeuanganNeracaSkontro,
  LaporanKeuanganCashFlowNew,
  LaporanKeuanganCashFlow,
  quLRG,
  quLRK,
  quNK,
  quLRSub,
} = require('../../../../../models/erp/report/Laporan/LaporanKeuangan');
const moment = require('moment');
const getLaporanKeuanganNeracaStandar = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  const vtNeraca = [];
  const objectNeraca = {
    id: 0,
    no_akun: '',
    ket: '',
    saldo6: 0,
    saldo5: 0,
    saldo4: 0,
    saldo3: 0,
    saldo2: 0,
    saldo1: 0,
    header: '',
    tingkat: '',
    total1: 0,
    total2: 0,
    total3: 0,
    total4: 0,
    total5: 0,
    total6: 0,
  };

  let totalAktiva = 0;
  let labaBulanBerjalan = 0;

  try {
    const [info] = await getInfo(ent);
    let firstDataAktiva = {
      ...objectNeraca,
      id: 1,
      ket: 'Aktiva',
      tingkat: 0,
      header: 'Y',
    };
    vtNeraca.push(firstDataAktiva);

    const [activa] = await quNeracaStandarActiva(ent, params);

    // console.log('tse', activa);

    // Iterasi data Aktiva
    activa.forEach((item) => {
      const itemAktiva = {
        ...objectNeraca,
        id: 2,
        ket: '     ' + item.namaakun,
        tingkat: item.tingkat,
        header: item.header,
      };
      
      if (item.tingkat === 1) {
        totalAktiva += parseFloat(item.balance);
        itemAktiva.saldo5 = Math.round(parseFloat(item.balance));
      } else if (item.normal === 'K') {
        itemAktiva.saldo6 = parseFloat(item.balance) * -1;
      } else {
        itemAktiva.saldo6 = parseFloat(item.balance);
      }
      vtNeraca.push(itemAktiva);
    });
    const object3 = {
      ...objectNeraca,
      id: 3,
    };

    vtNeraca.push(object3);
    // Tambahkan total Aktiva
    const totalAktivaRow = {
      ...objectNeraca,
      id: 4,
      ket: 'Total Aktiva',
      saldo4: Math.round(totalAktiva),
      tingkat: 0,
      header: 'Y',
      total4: 'Y',
    };
    vtNeraca.push(totalAktivaRow);

    // Query untuk laba bulan berjalan
    const [quLabaBulanBerjalan] = await quLBStandarActiva(ent, params);
    const quLabaBulanBerjalanModified = quLabaBulanBerjalan.map((item) => ({
      ...item,
      balance: item.balance.toString(),
      saldo_Bl_lalu: item.saldo_Bl_lalu.toString(),
    }));

    if (parseFloat(quLabaBulanBerjalanModified[0].balance) !== 0) {
      labaBulanBerjalan += parseFloat(quLabaBulanBerjalanModified[0].balance) * -1;
    }

    // Tambahkan header Pasiva
    const firstDataPasiva = {
      ...objectNeraca,
      id: 5,
    };
    vtNeraca.push(firstDataPasiva);

    const headerPasiva = {
      ...objectNeraca,
      id: 6,
      ket: 'Pasiva',
      tingkat: 0,
      header: 'Y',
    };
    vtNeraca.push(headerPasiva);

    // Query untuk data Pasiva
    const [quSetting] = await getSetting(ent);
    const [passiva] = await quNeracaStandarPasiva(ent, {
      param2: params.param2,
      param1: params.param1,
      param4: quSetting[0].no_rl_berjalan,
    });
    let totalPasiva = 0;

    // Iterasi data Pasiva
    passiva.forEach((item) => {
      const itemPassiva = {
        ...objectNeraca,
        id: 7,
        ket: '     ' + item.namaakun,
        tingkat: item.tingkat,
        header: item.header,
      };

      if (item.tingkat === 1) {
        // console.log('item.balance', parseFloat(item.balance) * -1);
        totalPasiva += parseFloat(item.balance) * -1;
        itemPassiva.saldo5 = Math.round(item.balance) * -1;
      } else if (item.normal === 'K') {
        itemPassiva.saldo6 = Math.floor(item.balance) * -1;
      } else {
        itemPassiva.saldo6 = Math.floor(item.balance);
      }

      // Tambahkan laba bulan berjalan jika akun sesuai
      if (item.no_akun === quSetting[0].no_rl_berjalan) {
        totalPasiva += parseFloat(labaBulanBerjalan);

        itemPassiva.saldo5 += Math.round(labaBulanBerjalan);
      }
      
      vtNeraca.push(itemPassiva);
    });

    // console.log('totalPasiva', labaBulanBerjalan);
    // Tambahkan total Pasiva
    const object9 = {
      ...objectNeraca,
      id: 9,
    };
    vtNeraca.push(object9);
    const totalPasivaRow = {
      ...objectNeraca,
      id: 10,
      ket: 'Total Pasiva',
      saldo4: Math.round(totalPasiva),
      tingkat: 0,
      header: 'Y',
      total4: 'Y',
    };
    vtNeraca.push(totalPasivaRow);
    // Kirimkan hasil sebagai JSON response
    res.json({
      status: true,
      message: 'Get Laporan Keuangan Neraca Standar Success',
      data_NamaEntitas: info[0].nama_divisi,
      data_TglPeriode: `Per. Tgl ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: vtNeraca,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanKeuanganLabaRugiStandar = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [info] = await getInfo(ent);
    const [data] = await LaporanKeuanganLabaRugiStandar(ent, params);

    res.json({
      status: true,
      message: 'Get getLaporanKeuanganLabaRugiStandar Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_TglPeriode: `Per. Tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
        'DD MMMM YYYY',
      )}`,
      data: data,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};
const getLaporanKeuanganNeracaSkontro = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let ID = 1;
  let Total = 0;
  let TotalA = 0;
  let TotalP = 0;
  let LBB = 0;
  const vtNeracaAktiva = [];
  const vtNeracaPasiva = [];
  const objectNeraca = {
    id: 0,
    no_akun: '',
    ket: '',
    saldo6: 0,
    saldo5: 0,
    saldo4: 0,
    saldo3: 0,
    saldo2: 0,
    saldo1: 0,
    header: '',
    tingkat: '',
    total1: 0,
    total2: 0,
    total3: 0,
    total4: 0,
    total5: 0,
    total6: 0,
  };
  try {
    const [info] = await getInfo(ent);
    const [activa] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Kas" or tipe="Piutang" or tipe="Persediaan" or 
          tipe="Aktiva Lancar Lainnya")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
    });
    if (activa.length) {
      ID = 1;
      Total = 0;
      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'AKTIVA LANCAR',
        tingkat: 0,
        header: 'Y',
      });
      activa.map((item) => {
        ID = ID + 1;
        const itemAktiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };

        if (item.tingkat === 1) {
          Total += parseFloat(item.balance);
          itemAktiva.saldo5 = parseFloat(item.balance);
        } else if (item.normal === 'K') {
          itemAktiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemAktiva.saldo6 = parseFloat(item.balance);
        vtNeracaAktiva.push(itemAktiva);
      });
      ID = ID + 1;
      const jumlahAktivaLancar = {
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah AKTIVA LANCAR',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        total5: 'Y',
      };

      TotalA = Total;
      vtNeracaAktiva.push(jumlahAktivaLancar);
    }

    const [activaTetap] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Aktiva Tetap" or tipe="Akumulasi Penyusutan")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
    });
    if (activaTetap.length) {
      ID = ID + 1;
      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'AKTIVA TETAP',
        tingkat: 0,
        header: 'Y',
      });

      Total = 0;
      activaTetap.map((item) => {
        ID = ID + 1;
        const itemAktiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };
        if (item.tingkat === 1) {
          Total += parseFloat(item.balance);
          itemAktiva.saldo5 = parseFloat(item.balance);
        } else if (item.normal === 'K') {
          itemAktiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemAktiva.saldo6 = parseFloat(item.balance);
        vtNeracaAktiva.push(itemAktiva);
      });
      ID = ID + 1;
      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah AKTIVA TETAP',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        header: 'Y',
      });
      TotalA = TotalA + Total;
    } else {
      ID = ID + 1;

      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
      });
    }

    const [activaLainLain] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Aktiva Lain-Lain")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
    });
    if (activaLainLain.length) {
      ID = ID + 1;

      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'AKTIVA LAIN-LAIN',
        tingkat: 0,
        header: 'Y',
      });

      Total = 0;
      activaLainLain.map((item) => {
        ID = ID + 1;
        const itemAktiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };
        if (item.tingkat === 1) {
          Total += parseFloat(item.balance);
          itemAktiva.saldo5 = parseFloat(item.balance);
        } else if (item.normal === 'K') {
          itemAktiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemAktiva.saldo6 = parseFloat(item.balance);
        vtNeracaAktiva.push(itemAktiva);
      });

      ID = ID + 1;
      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah AKTIVA LAIN-LAIN',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        header: 'Y',
      });
      TotalA = TotalA + Total;
    } else {
      ID = ID + 1;
      vtNeracaAktiva.push({
        ...objectNeraca,
        id: ID,
      });
    }
    // ============PASIVA============
    const [pasivaHutang] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Hutang" or tipe="Hutang Lancar Lainnya")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
    });

    if (pasivaHutang.length) {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'KEWAJIBAN LANCAR',
        tingkat: 0,
        header: 'Y',
      });
      Total = 0;
      pasivaHutang.map((item) => {
        ID = ID + 1;
        const itemPasiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };
        if (item.tingkat === 1) {
          Total += parseFloat(item.balance) * -1;

          itemPasiva.saldo5 = parseFloat(item.balance) * -1;
        } else if (item.normal === 'K') {
          itemPasiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemPasiva.saldo6 = parseFloat(item.balance);
        vtNeracaPasiva.push(itemPasiva);
      });
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah KEWAJIBAN LANCAR',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        header: 'Y',
      });
      TotalP = TotalP + Total;
    } else {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
      });
    }

    const [pasivaHutangJangkaPanjang] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Hutang Jangka Panjang")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
    });

    if (pasivaHutangJangkaPanjang.length) {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'KEWAJIBAN JANGKA PANJANG',
        tingkat: 0,
        header: 'Y',
      });
      Total = 0;
      pasivaHutangJangkaPanjang.map((item) => {
        ID = ID + 1;
        const itemPasiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };
        if (item.tingkat === 1) {
          Total += parseFloat(item.balance) * -1;

          itemPasiva.saldo5 = parseFloat(item.balance) * -1;
        } else if (item.normal === 'K') {
          itemPasiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemPasiva.saldo6 = parseFloat(item.balance);
        vtNeracaPasiva.push(itemPasiva);
      });
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah KEWAJIBAN JANGKA PANJANG',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        header: 'Y',
      });
      TotalP = TotalP + Total;
    } else {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
      });
    }

    if (vtNeracaPasiva.length) {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'MODAL DAN CADANGAN',
        tingkat: 0,
        header: 'Y',
      });
    } else {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
      });
    }
    Total = 0;
    await quLBStandarActiva(ent, params).then(([data]) => {
      let balanceString = data[0].balance.toString();
      if (parseFloat(balanceString) != 0) {
        LBB = parseFloat(balanceString) * -1;
      }
    });

    const [quSetting] = await getSetting(ent);
    const [pasivaEkuitas] = await LaporanKeuanganNeracaSkontro(ent, {
      param3: `(tipe="Ekuitas")`,
      param2: params.param2 == 1 ? 3 : 1,
      param1: params.param1,
      param4: quSetting[0].no_rl_berjalan,
    });
    if (pasivaEkuitas.length) {
      pasivaEkuitas.map((item) => {
        ID = ID + 1;
        const itemPasiva = {
          ...objectNeraca,
          id: ID,
          ket: '     ' + item.namaakun,
          tingkat: item.tingkat,
          header: item.header,
        };
        if (item.tingkat === 1) {
          Total += parseFloat(item.balance) * -1;
          itemPasiva.saldo5 = parseFloat(item.balance) * -1;
        } else if (item.normal === 'K') {
          itemPasiva.saldo6 = parseFloat(item.balance) * -1;
        } else itemPasiva.saldo6 = parseFloat(item.balance);
        if (item.no_akun === quSetting[0].no_rl_berjalan) {
          Total = Total + LBB;
          itemPasiva.saldo5 = itemPasiva.saldo5 + LBB;
        }
        vtNeracaPasiva.push(itemPasiva);
      });
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
        ket: 'Jumlah MODAL DAN CADANGAN',
        saldo5: Total,
        tingkat: 0,
        header: 'Y',
        header: 'Y',
      });
      TotalP = TotalP + Total;
    } else {
      ID = ID + 1;
      vtNeracaPasiva.push({
        ...objectNeraca,
        id: ID,
      });
    }

    ID = ID + 1;
    vtNeracaPasiva.push({
      ...objectNeraca,
      id: ID,
    });

    res.json({
      status: true,
      message: 'LaporanKeuanganNeracaSkontro Succes',
      // totalActiva: Math.abs(Math.round(TotalA) - Math.round(TotalP)) === 1 ? TotalA : TotalP,
      totalActiva: TotalA,
      totalPasiva: TotalP,
      data_NamaEntitas: info[0].nama_divisi,
      data_TglPeriode: `Per. Tgl ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: {
        vtNeracaAktiva,
        vtNeracaPasiva,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanKeuanganCashFlow = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let Saldo = 0;
  let Operasi = 0;
  let Investasi = 0;
  let Pendanaan = 0;
  let TB = 0;
  let SaldoAkhir = 0;
  const vtCashFlow = [];
  const cashFlow = {
    id: 0,
    no_akun: '',
    ket: '',
    saldo6: 0,
    saldo5: 0,
    saldo4: 0,
    saldo3: 0,
    saldo2: 0,
    saldo1: 0,
    header: '',
    tingkat: '',
    total1: 0,
    total2: 0,
    total3: 0,
    total4: 0,
    total5: 0,
    total6: 0,
  };
  try {
    const [info] = await getInfo(ent);
    vtCashFlow.push({
      ...cashFlow,
      id: 0,
      ket: 'A. SALDO AWAL KAS (DARI NERACA) :',
      tingkat: 0,
      header: 'Y',
    });
    // NEW
    await LaporanKeuanganCashFlowNew(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `a.tipe = "Kas" 
                 and a.saldo <> 0 
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 0,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
          });
          Operasi += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 0,
        });
      }
    });
    // NEW
    await LaporanKeuanganCashFlowNew(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `a.tipe="Saldo"`,
    }).then(([data]) => {
      if (data.length) {
        vtCashFlow.push({
          ...cashFlow,
          id: 1,
          ket: '     TOTAL SALDO AWAL KAS',
          tingkat: 0,
          header: 'Y',
          saldo4: parseFloat(data[0].saldo),
          total4: 'Y',
        });
        Saldo = parseFloat(data[0].saldo);
      }
    });

    vtCashFlow.push({
      ...cashFlow,
      id: 1,
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 2,
      ket: 'B. PENAMBAHAN KAS :',
      tingkat: 0,
      header: 'Y',
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 2,
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `(a.tipe = "Pendapatan" or a.tipe = "HPP" or a.tipe = "Beban"
         or a.tipe = "Pendapatan Lain-Lain" or a.tipe = "Beban Lain-Lain"
         or a.tipe = "Piutang" or a.tipe = "Aktiva Lancar Lainnya"
         or a.tipe = "Persediaan"
         or a.tipe = "Hutang" or (a.tipe = "Hutang Lancar Lainnya" and a.kas<>"Y"))
         group by a.no_akun having sum(a.saldo) > 0
         order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        Operasi = 0;

        vtCashFlow.push({
          ...cashFlow,
          id: 3,
          ket: '     AKTIVITAS OPERASIONAL',
          tingkat: 0,
          header: 'Y',
        });

        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 4,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
            header: item.header,
          });
          console.log('item.saldo', item.saldo);

          Operasi += parseFloat(item.saldo);
        });

        vtCashFlow.push({
          ...cashFlow,
          id: 5,
          ket: '     TOTAL AKTIVITAS OPERASIONAL',
          saldo5: Operasi,
          header: 'Y',
          total5: 'Y',
        });

        vtCashFlow.push({
          ...cashFlow,
          id: 6,
        });
      }
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: ` (a.tipe = "Aktiva Tetap" or a.tipe = "Akumulasi Penyusutan"  
                 or a.tipe="Aktiva Lain-Lain") 
                 group by a.no_akun having sum(a.saldo) > 0 
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        vtCashFlow.push({
          ...cashFlow,
          id: 7,
          ket: '     AKTIVITAS INVESTASI',
          header: 'Y',
        });
        Investasi = 0;
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 8,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
            header: item.header,
          });
          Investasi += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 9,
          ket: '     TOTAL AKTIVITAS INVESTASI',
          saldo5: Investasi,
          header: 'Y',
          total5: 'Y',
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 10,
        });
      }
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") 
                 or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
                 and a.saldo > 0 
                 group by a.no_akun having sum(a.saldo) > 0
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        vtCashFlow.push({
          ...cashFlow,
          id: 11,
          ket: '     AKTIVITAS PENDANAAN',
          header: 'Y',
        });

        Pendanaan = 0;
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 12,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
            header: item.header,
          });
          Pendanaan += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 13,
          ket: '     TOTAL AKTIVITAS PENDANAAN',
          saldo5: Pendanaan,
          header: 'Y',
          total5: 'Y',
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 14,
        });
      }
    });
    TB = Operasi + Investasi + Pendanaan;

    vtCashFlow.push({
      ...cashFlow,
      id: 15,
      ket: '     TOTAL PENAMBAHAN KAS (+)',
      saldo5: TB,
      header: 'Y',
      total5: 'Y',
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 16,
    });
    Operasi = 0;
    Investasi = 0;
    Pendanaan = 0;

    vtCashFlow.push({
      ...cashFlow,
      id: 17,
      ket: 'C. PENGURANGAN KAS :',
      tingkat: 0,
      header: 'Y',
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 17,
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `(a.tipe = "Pendapatan" or a.tipe = "HPP" or a.tipe = "Beban" 
                 or a.tipe = "Pendapatan Lain-Lain" or a.tipe = "Beban Lain-Lain" 
                 or a.tipe = "Piutang" or a.tipe = "Aktiva Lancar Lainnya" 
                 or a.tipe = "Persediaan" 
                 or a.tipe = "Hutang" or (a.tipe = "Hutang Lancar Lainnya" and a.kas<>"Y")) 
                 group by a.no_akun having sum(a.saldo) < 0
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        Operasi = 0;
        vtCashFlow.push({
          ...cashFlow,
          id: 18,
          ket: '     AKTIVITAS OPERASIONAL',
          header: 'Y',
        });
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 19,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: Math.abs(parseFloat(item.saldo)),
            header: item.header,
          });
          Operasi += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 20,
          ket: '     TOTAL AKTIVITAS OPERASIONAL',
          saldo5: Math.abs(Operasi),
          header: 'Y',
          total5: 'Y',
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 21,
        });
      }
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `(a.tipe = "Aktiva Tetap" or a.tipe = "Akumulasi Penyusutan" 
                 or a.tipe="Aktiva Lain-Lain")
                 group by a.no_akun having sum(a.saldo) < 0
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        Investasi = 0;
        vtCashFlow.push({
          ...cashFlow,
          id: 22,
          ket: '     AKTIVITAS INVESTASI',
          header: 'Y',
        });
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 23,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
            header: item.header,
          });
          Investasi += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 24,
          ket: '     TOTAL AKTIVITAS INVESTASI',
          saldo5: Investasi,
          header: 'Y',
          total5: 'Y',
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 25,
        });
      }
    });

    await LaporanKeuanganCashFlow(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `((a.tipe = "Hutang Lancar Lainnya" and a.kas="Y") 
                 or a.tipe = "Hutang Jangka Panjang" or a.tipe = "Ekuitas") 
                 and a.saldo < 0 
                 group by a.no_akun having sum(a.saldo) < 0
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        Pendanaan = 0;
        vtCashFlow.push({
          ...cashFlow,
          id: 26,
          ket: '     AKTIVITAS PENDANAAN',
          header: 'Y',
        });
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 27,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: Math.abs(parseFloat(item.saldo)),
            header: item.header,
          });
          Pendanaan += parseFloat(item.saldo);
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 28,
          ket: '     TOTAL AKTIVITAS PENDANAAN',
          saldo5: Math.abs(Pendanaan),
          header: 'Y',
          total5: 'Y',
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 29,
        });
      }

      vtCashFlow.push({
        ...cashFlow,
        id: 30,
        ket: '     TOTAL PENGURANGAN KAS (-)',
        saldo5: Math.abs(Operasi + Investasi + Pendanaan),
        header: 'Y',
        total5: 'Y',
      });
      vtCashFlow.push({
        ...cashFlow,
        id: 31,
      });
      vtCashFlow.push({
        ...cashFlow,
        id: 32,
        ket: 'D. TOTAL AKTIVITAS KAS (B-C)',
        saldo4: TB + Operasi + Investasi + Pendanaan,
        header: 'Y',
        total4: 'Y',
      });
      vtCashFlow.push({
        ...cashFlow,
        id: 33,
      });
      vtCashFlow.push({
        ...cashFlow,
        id: 34,
        ket: 'E. SALDO AKHIR KAS (A+D)',
        saldo4: Saldo + TB + Operasi + Investasi + Pendanaan,
        header: 'Y',
        total4: 'Y',
      });
      vtCashFlow.push({
        ...cashFlow,
        id: 34,
      });
    });
    SaldoAkhir = 0;

    vtCashFlow.push({
      ...cashFlow,
      id: 35,
      ket: 'F. SALDO AKHIR KAS (DARI NERACA) :',
      tingkat: 0,
      header: 'Y',
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 35,
    });

    await LaporanKeuanganCashFlowNew(ent, {
      param1: moment(params.param2).add(1, 'days').format('YYYY-MM-DD'),
      param2: params.param2,
      param3: `a.tipe = "Kas" 
                 and a.saldo <> 0 
                 order by a.no_akun`,
    }).then(([data]) => {
      if (data.length) {
        data.map((item) => {
          vtCashFlow.push({
            ...cashFlow,
            id: 36,
            ket: '     ' + '     ' + item.namaakun,
            saldo6: parseFloat(item.saldo),
          });
        });
        vtCashFlow.push({
          ...cashFlow,
          id: 36,
        });
      }
    });
    await LaporanKeuanganCashFlowNew(ent, {
      param1: moment(params.param2).add(1, 'days').format('YYYY-MM-DD'),
      param2: params.param2,
      param3: `a.tipe = "Saldo"`,
    }).then(([data]) => {
      vtCashFlow.push({
        ...cashFlow,
        id: 36,
        ket: '     TOTAL SALDO AKHIR KAS',
        tingkat: 0,
        header: 'Y',
        saldo4: parseFloat(data[0].saldo),
        total4: 'Y',
      });
      SaldoAkhir = parseFloat(data[0].saldo);
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 36,
    });
    vtCashFlow.push({
      ...cashFlow,
      id: 37,
      ket: 'G. SELISIH KAS (E-F)',
      tingkat: 0,
      header: 'Y',
      saldo4: SaldoAkhir - (Saldo + TB + Operasi + Investasi + Pendanaan),
      total4: 'Y',
    });
    res.json({
      status: true,
      message: 'Get getLaporanKeuanganCashFlow Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_TglPeriode: `Per. Tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(params.param2).format(
        'DD MMMM YYYY',
      )}`,
      data: vtCashFlow,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanKeuanganLRKomparasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let data;
  const kelompokMap = {
    1: 'PENDAPATAN USAHA DAN BEBAN OPERASIONAL',
    2: 'PENDAPATAN USAHA DAN BEBAN OPERASIONAL',
    3: 'PENDAPATAN USAHA DAN BEBAN OPERASIONAL',
    4: 'PENDAPATAN USAHA DAN BEBAN OPERASIONAL',
    5: 'PENDAPATAN DAN BEBAN USAHA LAIN',
    6: 'PENDAPATAN DAN BEBAN USAHA LAIN',
    7: 'PENDAPATAN DAN BEBAN LUAR USAHA',
    8: 'PENDAPATAN DAN BEBAN LUAR USAHA',
  };
  try {
    if (params.param1 == 0) {
      [data] = await quLRG(ent, params);
    } else {
      [data] = await quLRK(ent, params);
    }
    const [info] = await getInfo(ent);
    const result = data.map((item) => {
      return {
        ...item,
        kelompok: kelompokMap[item.id],
      };
    });
    res.json({
      status: true,
      message: 'Get getLaporanKeuanganLRKomparasi Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Periode Tgl. ${moment(params.param3).format('DD MMMM YYYY')} s/d ${moment(params.param4).format(
        'DD MMMM YYYY',
      )}`,

      data: result,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanKeuanganNeracaKomparasi = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;
  let TotalBl = 0;
  let Total = 0;
  let LBB = 0;
  let LBBBl = 0;
  let TotalAktivaBl = 0;
  let TotalAktiva = 0;
  let vtNK = [];
  let vtField = {
    id: 0,
    tipe: '',
    noakun: '',
    namaakun: '',
    tingkat: 0,
    header: '',
    normal: 0,
    balance_bl: 0,
    balance: 0,
    selisih: 0,
    prosen: 0,
  };
  let tglBL;
  let tgl;
  try {
    vtNK.push({
      ...vtField,
      id: 1,
      namaakun: 'Aktiva',
      tingkat: 0,
      header: 'Y',
    });
    await quNK(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `((tipe="Kas" or tipe="Piutang" or tipe="Persediaan" or  
          tipe="Aktiva Lancar Lainnya" or tipe="Aktiva Tetap" or  
          tipe="Akumulasi Penyusutan" or tipe="Aktiva Lain-Lain"))`,
      param4: null,
    }).then(([data]) => {
      if (data.length) {
        tglBL = data[0].tanggal_bl;
        tgl = data[0].tanggal;
        data.map((item) => {
          const newObject = {
            ...vtField,
            id: 2,
            namaakun: '     ' + item.namaakun,
            selisih: parseFloat(item.selisih),
            prosen: parseFloat(item.prosen),
            tingkat: item.tingkat,
            header: item.header,
          };
          if (item.tingkat === 1) {
            TotalBl += parseFloat(item.balance_bl);
            newObject.balance_bl = parseFloat(item.balance_bl);
            newObject.balance = parseFloat(item.balance);
            Total += parseFloat(item.balance);
          } else if (item.normal === 'K') {
            newObject.balance_bl = parseFloat(item.balance_bl) * -1;
            newObject.balance = parseFloat(item.balance) * -1;
          } else {
            newObject.balance_bl = parseFloat(item.balance_bl);
            newObject.balance = parseFloat(item.balance);
          }

          if (parseFloat(item.prosen) === 0 && parseFloat(item.balance_bl) === 0 && parseFloat(item.balance) > 0) {
            newObject.prosen = 100;
          }
          if (
            parseFloat(item.prosen) < 0 &&
            parseFloat(item.selisih) > 0 &&
            parseFloat(item.balance_bl) < 0 &&
            parseFloat(item.balance) > 0
          ) {
            newObject.prosen = parseFloat(item.prosen) * -1;
          }

          if (parseFloat(item.prosen) < 0 && parseFloat(item.selisih) > 0) {
            newObject.selisih = parseFloat(item.selisih) * -1;
          } else if (parseFloat(item.prosen) > 0 && parseFloat(item.selisih) < 0) {
            newObject.selisih = parseFloat(item.selisih) * -1;
          }

          vtNK.push(newObject);
        });
      }
    });
    vtNK.push({
      ...vtField,
      id: 3,
    });
    vtNK.push({
      ...vtField,
      id: 4,
      namaakun: 'Total Aktiva',
      balance_bl: TotalBl,
      balance: Total,
      tingkat: 0,
      header: 'T',
    });
    TotalAktivaBl = TotalBl;
    TotalAktiva = Total;
    LBBBl = 0;
    LBB = 0;
    console.log(tglBL, tgl);
    await quLBStandarActiva(ent, {
      param1: tglBL || '1899-12-30',
    }).then(([data]) => {
      if (parseFloat(data[0].balance) !== 0) {
        LBBBl = parseFloat(data[0].balance) * -1;
      }
    });
    await quLBStandarActiva(ent, {
      param1: tgl || '1899-12-30',
    }).then(([data]) => {
      if (parseFloat(data[0].balance) !== 0) {
        LBB = parseFloat(data[0].balance) * -1;
      }
    });
    vtNK.push({
      ...vtField,
      id: 5,
    });

    vtNK.push({
      ...vtField,
      id: 6,
      namaakun: 'Pasiva',
      tingkat: 0,
      header: 'Y',
    });
    await quNK(ent, {
      param1: params.param1,
      param2: params.param2,
      param3: `(tipe="Hutang" or tipe="Hutang Lancar Lainnya" or
          tipe="Hutang Jangka Panjang" or tipe="Ekuitas")`,
      param4: params.param3,
    }).then(([data]) => {
      TotalBl = 0;
      Total = 0;
      if (data.length) {
        data.map((item) => {
          const newObject = {
            ...vtField,
            id: 7,
            namaakun: '     ' + item.namaakun,
            selisih: parseFloat(item.selisih),
            prosen: parseFloat(item.prosen),
            tingkat: item.tingkat,
            header: item.header,
          };
          if (item.tingkat === 1) {
            TotalBl += parseFloat(item.balance_bl) * -1;
            newObject.balance_bl = parseFloat(item.balance_bl) * -1;
            newObject.balance = parseFloat(item.balance) * -1;
            Total += parseFloat(item.balance) * -1;
          } else if (item.normal === 'K') {
            newObject.balance_bl = parseFloat(item.balance_bl) * -1;
            newObject.balance = parseFloat(item.balance) * -1;
          } else {
            newObject.balance_bl = parseFloat(item.balance_bl) * -1;
            newObject.balance = parseFloat(item.balance) * -1;
          }

          if (parseFloat(item.prosen) === 0 && parseFloat(item.balance_bl) === 0 && parseFloat(item.balance) > 0) {
            newObject.prosen = 100;
          }
          if (
            parseFloat(item.prosen) < 0 &&
            parseFloat(item.selisih) > 0 &&
            parseFloat(item.balance_bl) < 0 &&
            parseFloat(item.balance) > 0
          ) {
            newObject.prosen = parseFloat(item.prosen) * -1;
          }

          if (parseFloat(item.prosen) < 0 && parseFloat(item.selisih) > 0) {
            newObject.selisih = parseFloat(item.selisih) * -1;
          } else if (parseFloat(item.prosen) >= 0 && parseFloat(item.selisih) < 0) {
            newObject.selisih = parseFloat(item.selisih) * -1;
          }

          if (item.no_akun === params.param3) {
            TotalBl = TotalBl + LBBBl;
            newObject.balance_bl = (parseFloat(item.balance_bl) - LBBBl) * -1;
            Total = Total + LBB;
            newObject.balance = (parseFloat(item.balance) - LBB) * -1;
            newObject.selisih =
              ((parseFloat(item.balance_bl) - LBBBl) * -1 - (parseFloat(item.balance) - LBB) * -1) * -1;
            newObject.prosen =
              parseFloat(item.balance) - (parseFloat(item.balance_bl) / parseFloat(item.balance_bl)) * 100;
          }
          vtNK.push(newObject);
        });
      }
    });
    vtNK.push({
      ...vtField,
      id: 9,
    });
    let newObject = {
      ...vtField,
      id: 9,
      namaakun: 'Total Pasiva',
      tingkat: 0,
      header: 'T',
    };
    if (Math.abs(Math.round(TotalAktivaBl) - Math.round(TotalBl)) === 1) {
      newObject.balance_bl = TotalAktivaBl;
    } else {
      newObject.balance_bl = TotalBl;
    }

    if (Math.abs(Math.round(TotalAktiva) - Math.round(Total)) === 1) {
      newObject.balance = TotalAktiva;
    } else {
      newObject.balance = Total;
    }

    vtNK.push(newObject);
    // console.log('vtNK = ', vtNK)
    const [info] = await getInfo(ent);

    res.json({
      status: true,
      message: 'Get getLaporanKeuanganNeracaKomparasi Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_Periode: `Per tgl. ${moment(params.param1).format('DD MMMM YYYY')}`,
      data: vtNK,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Server Error',
      serverMessage: error.message,
    });
  }
};

const getLaporanKeuanganLabaRugiDivisiPenjualan = async (req, res) => {
  const ent = req.query.entitas;
  const params = req.query;

  try {
    const [data] = await quLRSub(ent, params);
    const [info] = await getInfo(ent);
    res.json({
      status: true,
      message: 'Get LaporanKeuanganLabaRugiDivisiPenjualan Succes',
      data_NamaEntitas: info[0].nama_divisi,
      data_TglPeriode: `${params.param3} - Per. Tgl ${moment(params.param1).format('DD MMMM YYYY')} s/d ${moment(
        params.param2,
      ).format('DD MMMM YYYY')}`,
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
  getLaporanKeuanganNeracaStandar,
  getLaporanKeuanganLabaRugiStandar,
  getLaporanKeuanganNeracaSkontro,
  getLaporanKeuanganCashFlow,
  getLaporanKeuanganLRKomparasi,
  getLaporanKeuanganNeracaKomparasi,
  getLaporanKeuanganLabaRugiDivisiPenjualan,
};
