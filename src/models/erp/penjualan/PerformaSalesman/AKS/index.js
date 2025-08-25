const { initializeBranchConnections } = require('../../../../../config/orm');
const {
  LastDayOfMonth,
  Trunc,
  isRoughlyEqual,
  formatNumber,
  StringReplace,
  decodeDate,
} = require('../../../../../lib');
const moment = require('moment');
const { getSetting, SettingModel8 } = require('../../../global');
const { default: axios } = require('axios');
const { Model } = require('sequelize');
const generateSTRSalesman = (params, key) => {
  const kategoriParams = params[key].split(';');
  let kategori = kategoriParams.map((kategori) => `nama_sales = '${kategori}'`).join(' OR ');
  return kategori;
};
const ListApprovalKomisiSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = ` SELECT * FROM tb_app_komisi_sales `;
  if (params.param2 !== 'all') {
    conditions.push(`bulan = '${params.param2}'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tahun = '${params.param3}'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY jabatan, nama_sales`;
  return dbEnt.query(selectSql);
};
const BonusKomisi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let vtInsentif = [];
  const [dataKomisi] = await ListApprovalKomisiSalesman(ent, {
    param2: params.param4,
    param3: params.param5,
  });
  if (dataKomisi.length > 0) {
    let AllTotalKomisiSpv = 0;
    let AllTotalkomisiOM = 0;
    let AllTotalkomisiSales = 0;
    for (const data of dataKomisi) {
      if (data.jabatan === 'Salesman') {
        const [DataQuListSpv] = await dbEnt.query(
          'SELECT * FROM tb_app_komisi_sales WHERE tahun = ? AND bulan = ? AND jabatan LIKE "%Supervisor Penjualan%"',
          {
            replacements: [params.param5, params.param4],
          },
        );
        console.log(DataQuListSpv);
        let vNamaSpv = DataQuListSpv[0].kode_kry;
        const [DataQuListOM] = await dbEnt.query(
          'SELECT * FROM tb_app_komisi_sales WHERE tahun = ? AND bulan = ? AND jabatan LIKE "%[OM] Operasional Manajer%"',
          {
            replacements: [params.param5, params.param4],
          },
        );
        let vNamaOMSales = DataQuListOM[0]?.nama_sales;
        const [DataQuListKRY] = await dbEnt.query('SELECT * FROM tb_app_komisi_sales WHERE kode_kry = ?', {
          replacements: [data.kode_kry],
        });
        let newObject = {
          kode_generate: data.kode_generate,
          nama_sales: data.nama_sales,
          status_aktif: data.jenis_komisi_spv,
        };
        if (data.tgl_efektif === null) {
          newObject.tgl_efektif = null;
        } else {
          newObject.tgl_efektif = data.tgl_efektif;
        }
        if (data.tgl_resign === null) {
          newObject.tgl_resign = null;
        } else {
          newObject.tgl_resign = data.tgl_resign;
        }

        newObject.jual_Persen = data.persen_penjualan;
        newObject.jual_rp = data.rp_penjualan;
        newObject.kunjung_persen = data.persen_kunjungan;
        newObject.kunjung_rp = data.rp_kunjungan;
        newObject.outlet_persen = data.persen_outlet;
        newObject.outlet_rp = data.rp_outlet;
        newObject.bulan_generate = data.bulan;
        newObject.tagih_persen = data.persen_tagih;
        newObject.tagih_rp = data.rp_tagih;
        newObject.masakerja = data.masakerja;
        newObject.minimal_jual = data.minimal_jual;
        newObject.bonus_rp = data.rp_bonus;
        newObject.total_bonus_rp = data.insentif_sales;
        newObject.tgl_generate = data.tgl_generate;
        vtInsentif.push(newObject);
      }
    }
  }
  return vtInsentif;
};
const quJual = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = ` SELECT * FROM tb_app_komisi_jual `;
  if (params.param2 !== 'all') {
    conditions.push(`bulan = '${params.param2}'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tahun = '${params.param3}'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY jabatan, nama_sales`;
  return dbEnt.query(selectSql);
};
const quOutlet = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = ` SELECT * FROM tb_app_komisi_outlet `;
  if (params.param2 !== 'all') {
    conditions.push(`bulan = '${params.param2}'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tahun = '${params.param3}'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY jabatan, nama_sales`;
  return dbEnt.query(selectSql);
};
const quTagihan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = ` SELECT * FROM tb_app_komisi_tagih `;
  if (params.param2 !== 'all') {
    conditions.push(`bulan = '${params.param2}'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`tahun = '${params.param3}'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY jabatan, nama_sales`;
  return dbEnt.query(selectSql);
};
const PencapainPenjualan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let vtJual = [];
  const [quJualRes] = await quJual(ent, {
    param2: params.param4,
    param3: params.param5,
  });
  for (const data of quJualRes) {
    if (data.jabatan === 'Salesman') {
      let newObject = {
        kode_generate: data.kode_generate,
        kode_kry: data.kode_kry,
        nama_sales: data.nama_sales,
        tahun: data.tahun,
        bulan: data.bulan,
        jabatan: data.Jabatan,
      };

      if (data.tonase_target === null) {
        newObject.tonase_target = 0;
      } else {
        newObject.tonase_target = data.tonase_target;
      }
      if (data.tonase_realisasi === null) {
        newObject.tonase_realisasi = 0;
      } else {
        newObject.tonase_realisasi = data.tonase_realisasi;
      }
      if (data.tonase_ach === null) {
        newObject.tonase_ach_persen = 0;
      } else {
        newObject.tonase_ach_persen = data.tonase_ach;
      }
      if (data.realisasi_tdk_od_1 === null) {
        newObject.realisasi_tidak_od = 0;
      } else {
        newObject.realisasi_tidak_od = data.realisasi_tdk_od_1;
      }
      if (data.realisasi_od_1 === null) {
        newObject.realisasi_od = 0;
      } else {
        newObject.realisasi_od = data.realisasi_od_1;
      }
      if (data.nilai_insentif_1 === null) {
        newObject.nilai_insentif_persen = 0;
      } else {
        newObject.nilai_insentif_persen = 0.2;
      }
      newObject.ket_nilai_insentif = '(nilai plafond<= 200)';
      if (data.nominal_insentif_1 === null) {
        newObject.nominal_insentif = 0;
      } else {
        newObject.nominal_insentif = data.nominal_insentif_1;
      }
      vtJual.push(newObject);
      let newObject2 = {};
      if (data.realisasi_tdk_od_2 === null) {
        newObject2.realisasi_tidak_od = 0;
      } else {
        newObject2.realisasi_tidak_od = data.realisasi_tdk_od_2;
      }

      if (data.realisasi_od_2 === null) {
        newObject2.realisasi_od = 0;
      } else {
        newObject2.realisasi_od = data.realisasi_od_2;
      }

      if (data.nilai_insentif_2 === null) {
        newObject2.nilai_insentif_persen = 0;
      } else {
        newObject2.nilai_insentif_persen = 0.125;
      }

      vtJualket_nilai_insentif = '(nilai plafond >200 jt - 500 jt)';
      if (data.nominal_insentif_2 === null) {
        newObject2.nominal_insentif = 0;
      } else {
        newObject2.nominal_insentif = data.nominal_insentif_2;
      }
      vtJual.push(newObject2);
      let newObject3 = {};
      if (data.realisasi_tdk_od_3 === null) {
        newObject3.realisasi_tidak_od = 0;
      } else {
        newObject3.realisasi_tidak_od = data.realisasi_tdk_od_3;
      }
      if (data.realisasi_od_3 === null) {
        newObject3.realisasi_od = 0;
      } else {
        newObject3.realisasi_od = data.realisasi_od_3;
      }

      if (data.nilai_insentif_3 === null) {
        newObject3.nilai_insentif_persen = 0;
      } else {
        newObject3.nilai_insentif_persen = 0.025;
      }

      vtJualket_nilai_insentif = '(nilai plafond > 500 jt)';
      if (data.nominal_insentif_3 === null) {
        newObject3.nominal_insentif = 0;
      } else {
        newObject3.nominal_insentif = data.nominal_insentif_3;
      }
      vtJual.push(newObject3);
      let newObject4 = {};
      if (data.total_tdk_od === null) {
        vtJualrealisasi_tidak_od = 0;
      } else {
        newObject4.realisasi_tidak_od = data.total_tdk_od;
      }
      if (data.total_od === null) {
        vtJualrealisasi_od = 0;
      } else {
        newObject4.realisasi_od = data.total_od;
      }
      if (data.total_insentif === null) {
        vtJualnominal_insentif = 0;
      } else {
        newObject4.nominal_insentif = data.total_insentif;
      }
      newObject4.ket_nilai_insentif = '                   <<<<< TOTAL >>>>>';
      vtJual.push(newObject4);
      let newObject5 = {};
      newObject5.ket_nilai_insentif = '     <<<<< TOTAL BONUS PENJUALAN >>>>>';
      if (data.total_bonus === null) {
        newObject5.nominal_insentif = 0;
      } else {
        newObject5.nominal_insentif = data.total_bonus;
      }
      vtJual.push(newObject5);
    }
  }
  return vtJual;
};
const CallOutlet = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let vtOutlet = [];
  const [quOutletRes] = await quOutlet(ent, {
    param2: params.param4,
    param3: params.param5,
  });
  for (const data of quOutletRes) {
    if (data.jabatan === 'Salesman') {
      let newObject = {
        kode_generate: data.kode_generate,
        kode_kry: data.kode_kry,
        nama_sales: data.nama_sales,
        jabatan: data.jabatan,
        keterangan: 'CALL (Customer yang dikunjungi)',
        tahun: data.tahun,
        bulan: data.bulan,
      };
      if (data.target_call === null) {
        newObject.target = 0;
      } else {
        newObject.target = data.target_call;
      }
      if (data.realisasi_call === null) {
        newObject.realisasi = 0;
      } else {
        newObject.realisasi = data.realisasi_call;
      }
      if (data.persen_ach_call === null) {
        newObject.nilai_ach_persen = 0;
      } else {
        newObject.nilai_ach_persen = data.persen_ach_call;
      }
      if (data.tarif_call === null) {
        newObject.tarif = 0;
      } else {
        newObject.tarif = data.tarif_call;
      }
      if (data.bonus_call === null) {
        newObject.bonus_kunjungan = 0;
      } else {
        newObject.bonus_kunjungan = data.bonus_call;
      }
      vtOutlet.push(newObject);
      let newObject2 = {
        keterangan: 'EFEKTIF OUTLET (Customer yang melakukan transaksi)',
      };
      if (data.target_outlet === null) {
        newObject2.target = 0;
      } else {
        newObject2.target = data.target_outlet;
      }
      if (data.realisasi_outlet === null) {
        newObject2.realisasi = 0;
      } else {
        newObject2.realisasi = data.realisasi_outlet;
      }
      if (data.persen_ach_outlet === null) {
        newObject2.nilai_ach_persen = 0;
      } else {
        newObject2.nilai_ach_persen = data.persen_ach_outlet;
      }
      if (data.tarif_outlet === null) {
        newObject2.tarif = 0;
      } else {
        newObject2.tarif = data.tarif_outlet;
      }
      if (data.bonus_outlet === null) {
        newObject2.bonus_kunjungan = 0;
      } else {
        newObject2.bonus_kunjungan = data.bonus_outlet;
      }
      vtOutlet.push(newObject2);
      let newObject3 = {
        keterangan: '                 <<<<< TOTAL BONUS KUNJUNGAN >>>>>',
      };
      if (data.total_kunjungan === null) {
        newObject3.bonus_kunjungan = 0;
      } else {
        newObject3.bonus_kunjungan = data.total_kunjungan;
      }
      vtOutlet.push(newObject3);
    }
  }

  return vtOutlet;
};
const Tagihan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let vtTagihan = [];
  const [quTagihanRes] = await quTagihan(ent, {
    param2: params.param4,
    param3: params.param5,
  });
  for (const data of quTagihanRes) {
    if (data.jabatan === 'Salesman') {
      let newObject = {
        kode_generate: data.kode_generate,
        kode_kry: data.kode_kry,
        nama_sales: data.nama_sales,
        tahun: data.tahun,
        bulan: data.bulan,
        jabatan: data.jabatan,
        keterangan: 'A. SISA PIUTANG OD PER TANGGAL 1',
      };
      if (data.target_a === null) {
        newObject.target = 0;
      } else {
        newObject.target = data.target_a;
      }
      if (data.realisasi_od_a === null) {
        newObject.realisasi_od = 0;
      } else {
        newObject.realisasi_od = data.realisasi_od_a;
      }
      vtTagihan.push(newObject);
      let newObject2 = {
        keterangan: 'B. SISA PIUTANG BELUM OD PER TANGGAL 1 TAPI JATUH TEMPO DI BULAN KINERJA',
      };
      if (data.hantarget_b === null) {
        newObject2.target = 0;
      } else {
        newObject2.target = data.target_b;
      }
      if (data.hanrealisasi_tdk_od_b === null) {
        newObject2.realisasi_tidak_od = 0;
      } else {
        newObject2.realisasi_tidak_od = data.realisasi_tdk_od_b;
      }
      if (data.hanrealisasi_od_b === null) {
        newObject2.realisasi_od = 0;
      } else {
        newObject2.realisasi_od = data.realisasi_od_b;
      }
      vtTagihan.push(newObject2);
      let newObject3 = {
        keterangan: 'C. PIUTANG BULAN BERJALAN (TGL. FAKTUR DI BULAN KINERJA)',
      };
      if (data.target_c === null) {
        newObject3.target = 0;
      } else {
        newObject3.target = data.target_c;
      }
      if (data.realisasi_tdk_od_c === null) {
        newObject3.realisasi_tidak_od = 0;
      } else {
        newObject3.realisasi_tidak_od = data.realisasi_tdk_od_c;
      }
      if (data.realisasi_od_c === null) {
        newObject3.realisasi_od = 0;
      } else {
        newObject3.realisasi_od = data.realisasi_od_c;
      }
      vtTagihan.push(newObject3);
      let newObject4 = {
        keterangan: 'D. LIMPAHAN FAKTUR PENUH (DAPAT PERHITUNGAN KOMISI SECARA RUPIAH)',
      };
      if (data.target_d === null) {
        newObject4.target = 0;
      } else {
        newObject4.target = data.target_d;
      }
      if (data.realisasi_tdk_od_d === null) {
        newObject4.realisasi_tidak_od = 0;
      } else {
        newObject4.realisasi_tidak_od = data.realisasi_tdk_od_d;
      }
      if (data.realisasi_od_d === null) {
        newObject4.realisasi_od = 0;
      } else {
        newObject4.realisasi_od = data.realisasi_od_d;
      }

      newObject4.realisasi_persen = data.persen_realisasi;
      newObject4.realisasi_hitung_komisi = data.realisasi_komisi;
      newObject4.nilai_komisi_persen = '0.10%';
      newObject4.nominal = data.nominal;
      vtTagihan.push(newObject4);

      let newObject5 = {
        keterangan: 'E. LIMPAHAN FAKTUR SEBAGIAN (DAPAT PERHITUNGAN KOMISI SECARA PERSENTASE SAJA)',
      };
      if (data.target_e === null) {
        newObject5.target = 0;
      } else {
        newObject5.target = data.target_e;
      }
      if (data.realisasi_tdk_od_e === null) {
        newObject5.realisasi_tidak_od = 0;
      } else {
        newObject5.realisasi_tidak_od = data.realisasi_tdk_od_e;
      }
      if (data.realisasi_od_e === null) {
        newObject5.realisasi_od = 0;
      } else {
        newObject5realisasi_od = data.realisasi_od_e;
      }
      vtTagihan.push(newObject5);
      let newObject6 = {
        keterangan: 'F. PENAGIHAN FAKTUR YANG BELUM JATU TEMPO DI BULAN KINERJA',
      };
      if (data.realisasi_tdk_od_f === null) {
        newObject6.realisasi_tidak_od = 0;
      } else {
        newObject6.realisasi_tidak_od = data.realisasi_tdk_od_f;
      }
      vtTagihan.push(newObject6);
      let newObject7 = {
        keterangan: 'G. PENAGIHAN FAKTUR CBD DI BULAN BERJALAN (HANYA MASUK REALISASI. TIDAK MASUK TARGET)',
      };
      if (data.target_g === null) {
        newObject7.target = 0;
      } else {
        newObject7.target = data.target_g;
      }
      if (data.realisasi_tdk_od_g === null) {
        newObject7.realisasi_tidak_od = 0;
      } else {
        newObject7.realisasi_tidak_od = data.realisasi_tdk_od_g;
      }
      if (data.realisasi_od_g === null) {
        newObject7.realisasi_od = 0;
      } else {
        newObject7.realisasi_od = data.realisasi_od_g;
      }
      vtTagihan.push(newObject7);
      let newObject8 = {
        keterangan: '                   <<<<< TOTAL >>>>>',
        target: data.total_target,
        realisasi_tidak_od: data.total_tdk_od,
        realisasi_od: data.total_od,
        nominal: data.nominal,
      };
      vtTagihan.push(newObject8);
    }
  }
  return vtTagihan;
};
const quList = async (ent, params) => {
  console.log('quList params :', params);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const bulan = `SET @bulan = :bulan; `;
  const tahun = `SET @tahun = :tahun; `;
  const tgl_awal = `SET @tgl_awal= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME); `;
  const tgl_awal1 = `SET @tgl_awal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -1 MONTH);  `;
  const tgl_akhir = `SET @tgl_akhir= CAST(CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59") AS DATETIME);  `;
  const tglkinerja = `SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);  `;
  const tgl_komisi = `SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY);  `;
  await dbEnt.query(bulan, {
    replacements: { bulan: params.param1 },
  });
  await dbEnt.query(tahun, {
    replacements: { tahun: params.param2 },
  });
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_awal1);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tglkinerja);
  await dbEnt.query(tgl_komisi);
  let selectSql = `
    SELECT a.* FROM ( 
SELECT d.tipe AS tipe2, a.*, 
IF(IFNULL(a.tgl_out,"Dapat Final"),IF(a.aktif="Y","Dapat Final", 
 IF(CAST(a.tgl_out AS DATE)>=CAST(@tglkinerja AS DATE),"Dapat Final","gk dapet1")),  
IF(MAX(CAST(a.tgl_inout AS DATE))=CAST(a.tgl_inout AS DATE),"Dapat Final",IF(a.mutasi="Y","Dapat Final",   
IF(a.aktif="Y",IF(IFNULL(a.tgl_out,"")<=CAST(@tglkinerja AS DATE),  
IF(MONTH(IFNULL(a.tgl_inout,""))=MONTH(CAST(@tglkinerja AS DATE)) AND (YEAR(CAST(a.tgl_inout AS DATE)) = @tahun),"Dapat Final", 
IF((( MAX(CAST(a.tgl_inout AS DATE)) <= CAST(LAST_DAY( @tgl_awal) AS DATE) AND d.tipe = "IN" ) AND (YEAR(MAX(CAST(a.tgl_inout AS DATE)))= @tahun)), 
IF(MAX(CAST(a.tgl_inout AS DATE))<CAST(@tglkinerja AS DATE),"gk dapet2", "Dapat Final"),"gk dapet3")),"Dapat Final"), 
IF(a.tgl_out>=@tglkinerja,IF(MAX(CAST(a.tgl_inout AS DATE))<CAST(@tglkinerja AS DATE),"gk dapet4","Dapat Final"),"gk dapet5") ))))AS kondisi_final  
FROM( 
SELECT 
a.kode_salesman, 
LAST_DAY( @tgl_awal) AS tgl_akhir,  
b.tgl_out AS keluar,  
b.tgl_in AS tgl_join,  
b.tgl_efektif AS tgl_efektif,  
CAST(@tglkinerja AS DATE) AS kinerja, 
MAX(CAST(a.tgl_inout AS DATE))AS max_,  
CAST(a.tgl_inout AS DATE) AS normal,  
b.nama_sales AS sales,  
c.tgl_out AS tgl_resign_spv,  
CAST(a.tgl_inout AS DATE) AS tgl_masuk,  
MAX(CAST(a.tgl_inout AS DATE))AS tgl_keluar, 
IF(MAX(CAST(a.tgl_inout AS DATE))=CAST(a.tgl_inout AS DATE),"Dapat0",IF(CAST(@tglkinerja AS DATE)<IFNULL(b.tgl_out,"Dapat1"),  
IF(IFNULL(c.tgl_non_aktif,"Dapat0")="Dapat0",IF(MONTH(IFNULL(b.tgl_out,""))> MONTH(CAST(@tglkinerja AS DATE)),"Dapat0",   
IF(IFNULL(b.tgl_out,"")="","Dapat0",IF(b.tgl_out>=@tglkinerja,"Dapat0","Dapat1"))), 
IF(CAST(c.tgl_non_aktif AS DATE)>=CAST(@tglkinerja AS DATE), "Dapat0", "Tidak")),"Tidak"))AS kondisi ,  
CAST(c.tgl_non_aktif AS DATE) AS tglNonAktifSpv, 
MAX(CAST(a.tgl_inout AS DATE) ) AS tglInOut,  
IF(IFNULL(c.tgl_non_aktif,"")="","A",IF(MAX(CAST(a.tgl_inout AS DATE))>=CAST(@tglkinerja AS DATE),"A","N")) AS status_nonAktif, 
IF(IFNULL(b.tgl_out,"A")="A",IF(MAX(CAST(a.tgl_inout AS DATE))=CAST(a.tgl_inout AS DATE),"A", 
IF(MAX(CAST(a.tgl_inout AS DATE))>=CAST(@tglkinerja AS DATE),"A",IF(CAST(tgl_inout AS DATE )<=CAST(@tgl_komisi AS DATE), "A", "N"))),  
IF(b.mutasi="Y","A",IF(b.tgl_out>=CAST(@tglkinerja AS DATE),"A","N") )) AS status_aktif,  
CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_awal AS DATE) AS tgl_awal, CAST(@tgl_akhir AS DATE) AS tgl_cutOff, b.nama_om, 
CAST(a.tgl_inout AS DATE) AS tgl_inout2, CAST(@tgl_komisi AS DATE ) AS tgl_komisi,  
a.kode_sales AS kode_spv, a.kode_salesman AS kode_sales,  
a.tipe, a.tgl_inout, a.status, 
b.kode_kry AS kode_kry_sales, IF(b.aktif = "N", CONCAT(b.nama_sales," (N)"), b.nama_sales) AS nama_sales,  
b.mutasi, b.tgl_out,"", b.aktif,  
c.kode_kry,c.nama_sales AS nama_spv, 
c.aktif AS aktifSpv, 
c.mutasi AS mutasi_spv  
FROM tb_d_sales_spv a  
 LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_salesman  
LEFT JOIN tb_m_sales c ON c.kode_sales = a.kode_sales  
WHERE c.kode_kry= :kode_kry  AND c.aktif ="Y"
AND a.status = "Y"  
GROUP BY a.kode_salesman  
) a    
LEFT JOIN (  
SELECT tipe, tgl_inout, kode_sales, kode_salesman  FROM tb_d_sales_spv 
) d ON CAST(d.tgl_inout AS DATE) = a.max_ AND d.kode_sales = a.kode_spv AND d.kode_salesman = a.kode_sales 
 WHERE (a.status_aktif ="A") AND (a.status_nonAktif = "A") 
  GROUP BY a.kode_salesman    
) a   
WHERE  ((a.kondisi = "Dapat0") AND (a.kondisi_final ="Dapat Final")
    ) 
AND 
    ( 
      ( a.max_ <= a.tgl_akhir AND a.tipe2 = "IN" ) OR 
      ( a.max_ >= a.kinerja AND a.tipe2 = "OUT" ) OR 
      ( a.max_ > a.tgl_akhir AND a.tipe2 = "IN" ) 
    ) 
;
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_kry: params.param3,
    },
  });
};
const simpanQuAppKomisi = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_app_komisi_sales (kode_generate, kode_kry, nama_sales, insentif_sales, hutang_komisi, nett_insentif_sales, nett_hold, nett_hold_mu, insentif_uang_saku, uang_saku_hold, uang_saku_hold_mu, insentif_dibagikan, insentif_dihold, status_approval, user_app, tgl_app, entitas, user_id, jabatan, tahun, bulan, ket_batal, tgl_efektif, tgl_resign, tgl_generate, persen_penjualan, persen_kunjungan, persen_outlet, persen_tagih, rp_penjualan, rp_kunjungan, rp_outlet, rp_tagih, rp_bonus, nama_spv, nama_om, bank_account, bank_code, account_name, jenis_komisi_spv, tgl_in, masakerja, minimal_jual) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const replacements = [
      body.kode_generate || null,
      body.kode_kry || null,
      body.nama_sales || null,
      body.insentif_sales || null,
      body.hutang_komisi || null,
      body.nett_insentif_sales || null,
      body.nett_hold || null,
      body.nett_hold_mu || null,
      body.insentif_uang_saku || null,
      body.uang_saku_hold || null,
      body.uang_saku_hold_mu || null,
      body.insentif_dibagikan || null,
      body.insentif_dihold || null,
      body.status_approval || null,
      body.user_app || null,
      body.tgl_app || null,
      body.Entitas || null,
      body.user_id || null,
      body.jabatan || null,
      body.tahun || null,
      body.bulan || null,
      body.ket_batal || null,
      body.tgl_efektif || null,
      body.tgl_resign || null,
      body.tgl_generate || null,
      body.persen_penjualan || null,
      body.persen_kunjungan || null,
      body.persen_outlet || null,
      body.persen_tagih || null,
      body.rp_penjualan || null,
      body.rp_kunjungan || null,
      body.rp_outlet || null,
      body.rp_tagih || null,
      body.rp_bonus || null,
      body.nama_spv || null,
      body.nama_om || null,
      body.bank_account || null,
      body.bank_code || null,
      body.account_name || null,
      body.jenis_komisi_spv || null,
      body.tgl_in || null,
      body.masakerja || null,
      body.minimal_jual || null,
    ];
    await dbEnt.query(query, {
      replacements: replacements,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const quCek = async (dbEnt, params) => {
  try {
    const bulan = `SET @bulan = :bulan; `;
    const tahun = `SET @tahun = :tahun; `;
    const tglAwal = `SET @tglAwal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH); `;
    const tgl_akhir = `SET @tgl_akhir= CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59"); `;
    const tglkinerja = `SET @tglkinerja= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH); `;
    const query = `SELECT DISTINCT CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_awal AS DATE) AS tgl_awal, CAST(@tgl_akhir AS DATE) AS tgl_cutOff, 
           kode_sales, nama_sales,jabatan, kode_kry,  
           tgl_out, IF(IFNULL(tgl_out,"A")="A","A","N") AS status_aktif  FROM tb_m_sales  
           WHERE  
           komisi="Y"  
           AND jabatan="Sales Supervisor"  
           AND (tgl_out > @tglAwal  
           OR IFNULL(tgl_out,"")= "")  
           AND (tgl_non_aktif > @tglAwal  
           OR IFNULL(tgl_non_aktif,"")= "")  
           ORDER BY nama_sales;`;
    await dbEnt.query(bulan, {
      replacements: {
        bulan: params.param1,
      },
    });
    await dbEnt.query(tahun, {
      replacements: {
        tahun: params.param2,
      },
    });
    await dbEnt.query(tglAwal);
    await dbEnt.query(tgl_akhir);
    await dbEnt.query(tglkinerja);

    return dbEnt.query(query);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const KomisiSPV = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const variable = {
    vJual: 0,
    vKunjung: 0,
    vtagih: 0,
    vOutlet: 0,
    vBonus: 0,
    vJualSpv: 0,
    vBonusSpv: 0,
    vKunjungSpv: 0,
    vOutletSpv: 0,
    vtagihSpv: 0,
    vJualOm: 0,
    vkunjungOm: 0,
    vtagihOm: 0,
    vOutletOm: 0,
    vBonusOm: 0,
    Bulat: 0,
    vStatusAktifSPV: '',
    vStatusAktifResign: '',
    vKodeSalesSpv: '',
  };
  let allTotalKomisiSpv = 0;
  let allTotalKomisiSales = 0;
  let vtSpv = [];
  let vtQuAppKomisi = [];
  let vtKadepo = [];
  let dtTglJoinSpv = new Date();
  let dtTglOut = new Date();
  let cbBulanSpv = params.param3;
  const [quListRes] = await quList(ent, {
    param1: params.param3,
    param2: params.param4,
    param3: params.param5,
  });
  let vStatusAktif = quListRes[0].status_aktif;
  let vOmSales = quListRes[0].nama_om;
  let vKodeSalesSpv = quListRes[0].kode_spv;
  if (quListRes.length > 0) {
    for (const quList of quListRes) {
      let vTglOut = new Date(quList.tgl_out);
      let vTglKinerja = new Date(quList.tgl_Kinerja);
      let vTglCutOff = new Date(quList.tgl_cutOff);
      let vTglAwal = new Date(quList.tgl_awal);
      let vStatusAktifResign = quList.status_aktif;
      let vStatusAktifSPV = quList.aktifSpv;
      let vTglInOut = new Date(quList.tgl_inout2);
      let vTglKomisi = new Date(quList.tgl_komisi);
      let vTglOutSales = new Date(quList.max_);
      let vTglInSales = new Date(quList.normal);
      let vTipe = quList.tipe2;
      let vTglAkhir = new Date(quList.tgl_akhir);
      let vTglJoin = new Date(quList.tgl_join);
      let vTglEfektif = new Date(quList.tgl_efektif);
      let vTglJualAkhir = LastDayOfMonth(new Date(quList.tgl_Kinerja));

      const [quAppKomisiRes] = await dbEnt.query(
        `SELECT * FROM tb_app_komisi_sales 
         WHERE tahun = :tahun AND bulan = :bulan
         AND kode_kry = :kode_kry;`,
        {
          replacements: {
            kode_kry: quList.kode_kry_sales,
            bulan: params.param3,
            tahun: params.param4,
          },
        },
      );

      if (quAppKomisiRes.length > 0) {
        for (const quAppKomisi of quAppKomisiRes) {
          if (quAppKomisi.jabatan === 'Salesman') {
            const [quListRes] = await dbEnt.query(
              `SELECT * FROM tb_app_komisi_sales 
               WHERE tahun = :tahun AND bulan = :bulan 
               AND jabatan LIKE '%Supervisor Penjualan%'`,
              {
                replacements: {
                  tahun: params.param4,
                  bulan: params.param3,
                },
              },
            );
            let vNamaSpv = quListRes[0]?.kode_kry || '';
            const [quListResOM] = await dbEnt.query(
              `SELECT * FROM tb_app_komisi_sales 
               WHERE tahun = :tahun AND bulan = :bulan 
               AND jabatan LIKE '%[OM] Operasional Manajer%'`,
              {
                replacements: {
                  tahun: params.param4,
                  bulan: params.param3,
                },
              },
            );
            let vNamaOMSales = quListResOM[0]?.nama_sales || '';
            const [quList2] = await dbEnt.query(`SELECT * FROM tb_m_sales WHERE kode_kry = :kode_kry`, {
              replacements: {
                kode_kry: quAppKomisi.kode_kry,
              },
            });

            // PENJUALAN
            let newObject = {
              kode_generate: quAppKomisi.kode_generate,
              nama_sales: quAppKomisi.nama_sales,
              jenis_komisi: 'PENJUALAN',
            };
            if (vStatusAktifResign === 'N') {
              newObject.komisi_salesman = vTglKinerja < vTglOut ? quAppKomisi.rp_penjualan || 0 : 0;
            } else {
              if (vTipe === 'IN' && vTglOutSales <= vTglKinerja) {
                newObject.komisi_salesman = quAppKomisi.rp_penjualan || 0;
              } else if (vTipe === 'OUT' && vTglOutSales >= vTglKinerja) {
                newObject.komisi_salesman = quAppKomisi.rp_penjualan || 0;
              } else if (
                vTipe === 'IN' &&
                vTglJoin.getTime() === vTglEfektif.getTime() &&
                vTglJoin >= vTglKinerja &&
                vTglJoin <= vTglJualAkhir
              ) {
                newObject.komisi_salesman = quAppKomisi.rp_penjualan || 0;
              } else {
                newObject.komisi_salesman = 0;
              }
            }
            newObject.status_aktif = quAppKomisi.jenis_komisi_spv;
            newObject.komisi_spv = !newObject.komisi_salesman ? 0 : (newObject.komisi_salesman * 25) / 100;
            variable.vJualSpv = parseFloat(newObject.komisi_spv || 0);
            variable.vJual = parseFloat(newObject.komisi_salesman || 0);
            vtSpv.push(newObject);

            // KUNJUNGAN
            const newObject2 = { jenis_komisi: 'KUNJUNGAN' };
            if (vStatusAktifResign === 'N') {
              newObject2.komisi_salesman = vTglKinerja < vTglOut ? quAppKomisi.rp_kunjungan || 0 : 0;
            } else {
              if (vTipe === 'IN' && vTglOutSales <= vTglKinerja) {
                newObject2.komisi_salesman = quAppKomisi.rp_kunjungan || 0;
              } else if (vTipe === 'OUT' && vTglOutSales >= vTglKinerja) {
                newObject2.komisi_salesman = quAppKomisi.rp_kunjungan || 0;
              } else if (
                vTipe === 'IN' &&
                vTglJoin.getTime() === vTglEfektif.getTime() &&
                vTglJoin >= vTglKinerja &&
                vTglJoin <= vTglJualAkhir
              ) {
                newObject2.komisi_salesman = quAppKomisi.rp_kunjungan || 0;
              } else {
                newObject2.komisi_salesman = 0;
              }
            }
            newObject2.komisi_spv = !newObject2.komisi_salesman ? 0 : (newObject2.komisi_salesman * 25) / 100;
            variable.vKunjungSpv = parseFloat(newObject2.komisi_spv || 0);
            variable.vKunjung = parseFloat(newObject2.komisi_salesman || 0);
            vtSpv.push(newObject2);

            // OUTLET
            const newObject3 = { jenis_komisi: 'OUTLET' };
            if (vStatusAktifResign === 'N') {
              newObject3.komisi_salesman = vTglKinerja < vTglOut ? quAppKomisi.rp_outlet || 0 : 0;
            } else {
              if (vTipe === 'IN' && vTglOutSales <= vTglKinerja) {
                newObject3.komisi_salesman = quAppKomisi.rp_outlet || 0;
              } else if (vTipe === 'OUT' && vTglOutSales >= vTglKinerja) {
                newObject3.komisi_salesman = quAppKomisi.rp_outlet || 0;
              } else if (
                vTipe === 'IN' &&
                vTglJoin.getTime() === vTglEfektif.getTime() &&
                vTglJoin >= vTglKinerja &&
                vTglJoin <= vTglJualAkhir
              ) {
                newObject3.komisi_salesman = quAppKomisi.rp_outlet || 0;
              } else {
                newObject3.komisi_salesman = 0;
              }
            }
            newObject3.komisi_spv = !newObject3.komisi_salesman ? 0 : (newObject3.komisi_salesman * 25) / 100;
            variable.vOutletSpv = parseFloat(newObject3.komisi_spv || 0);
            variable.vOutlet = parseFloat(newObject3.komisi_salesman || 0);
            vtSpv.push(newObject3);

            // TAGIHAN
            const newObject4 = { jenis_komisi: 'TAGIHAN' };
            if (vStatusAktifResign === 'N') {
              newObject4.komisi_salesman = vTglKinerja > vTglOut ? quAppKomisi.rp_tagih || 0 : 0;
            } else {
              if (
                (vTglOutSales <= vTglKinerja && vTipe === 'IN' && vStatusAktifSPV === 'Y') ||
                vTglOutSales <= vTglKinerja
              ) {
                newObject4.komisi_salesman = quAppKomisi.rp_tagih || 0;
              } else if (
                vTglOutSales >= vTglAwal &&
                vTipe === 'OUT' &&
                vStatusAktifSPV === 'Y' &&
                vTglOutSales >= vTglKinerja
              ) {
                newObject4.komisi_salesman = quAppKomisi.rp_tagih || 0;
              } else {
                newObject4.komisi_salesman = 0;
              }
            }
            newObject4.komisi_spv = !newObject4.komisi_salesman ? 0 : (newObject4.komisi_salesman * 25) / 100;
            variable.vtagihSpv = parseFloat(newObject4.komisi_spv || 0);
            variable.vtagih = parseFloat(newObject4.komisi_salesman || 0);
            vtSpv.push(newObject4);

            // BONUS
            const newObject5 = {
              jenis_komisi: 'BONUS',
              komisi_salesman: quAppKomisi.rp_bonus || 0,
            };
            newObject5.komisi_spv = !newObject5.komisi_salesman ? 0 : (newObject5.komisi_salesman * 25) / 100;
            variable.vBonusSpv += parseFloat(newObject5.komisi_spv || 0);
            variable.vBonus += parseFloat(newObject5.komisi_salesman || 0);
            vtSpv.push(newObject5);

            // TOTAL
            const newObject6 = {
              jenis_komisi: '<<<<< TOTAL >>>>>',
              komisi_salesman:
                variable.vJual + variable.vKunjung + variable.vtagih + variable.vOutlet + variable.vBonus,
            };
            variable.Bulat = Trunc(parseFloat(newObject6.komisi_salesman) / 1000) * 1000 + 1000;
            if (variable.Bulat - newObject6.komisi_salesman === 1000) {
              newObject6.komisi_salesman = newObject6.komisi_salesman;
            } else {
              newObject6.komisi_salesman = variable.Bulat;
            }

            newObject6.komisi_spv =
              variable.vJualSpv + variable.vKunjungSpv + variable.vtagihSpv + variable.vOutletSpv + variable.vBonusSpv;
            variable.Bulat = Trunc(newObject6.komisi_spv / 1000) * 1000 + 1000;
            if (variable.Bulat - parseFloat(newObject6.komisi_spv) == 1000) {
              newObject6.komisi_spv = newObject6.komisi_spv;
            } else {
              newObject6.komisi_spv = variable.Bulat;
            }
            vtSpv.push(newObject6);

            allTotalKomisiSales += parseFloat(newObject6.komisi_salesman || 0);
            allTotalKomisiSpv += parseFloat(newObject6.komisi_spv || 0);
          }
        }
        const [quListTglJoin] = await dbEnt.query(
          `SELECT DISTINCT m.*, s.nama_sales 
        FROM tb_m_kry m 
        LEFT JOIN tb_m_sales s ON s.nip=m.kode_hrm  
        WHERE  s.kode_kry= :kode_kry and s.aktif ="Y" 
        GROUP BY s.kode_kry`,
          {
            replacements: {
              kode_kry: params.param5,
            },
          },
        );
        try {
          dtTglJoinSpv = quListTglJoin[0].tgl_masuk;
          dtTglOut = quListTglJoin[0].tgl_keluar;
        } catch (error) {
          dtTglJoinSpv = null;
          dtTglOut = null;
        }
      }
    }
  }
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.param3,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.param4,
    },
  });
  await dbEnt.query(`SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY);`);
  const [quTglRes] = await dbEnt.query(
    `SELECT DISTINCT m.*, s.nama_sales, s.nama_om, CAST(@tgl_komisi AS DATE ) AS tgl_komisi 
    FROM tb_m_kry m 
    LEFT JOIN tb_m_sales s ON s.nip=m.kode_hrm 
    WHERE  s.jabatan = "Sales Supervisor" AND s.kode_kry= :kode_kry and s.aktif ="Y" 
    GROUP BY s.kode_kry;`,
    {
      replacements: {
        kode_kry: params.param5,
      },
    },
  );
  let vNamaSpv = quTglRes[0]?.nama_sales || '';
  let vNamaOMSales = quTglRes[0]?.nama_om || '';
  let vTglKomisi = quTglRes[0]?.tgl_komisi || null;
  // InputSPV 2
  const [quListRes2] = await dbEnt.query(
    ` select * from tb_app_komisi_sales where tahun = :tahun  
  and bulan = :bulan and nama_sales LIKE :nama_sales
   and jenis_komisi_spv = :jenis_komisi_spv AND jabatan <> "Salesman"`,
    {
      replacements: {
        tahun: params.param4,
        bulan: params.param3,
        nama_sales: `%${vNamaSpv}%`,
        jenis_komisi_spv: vStatusAktif,
      },
    },
  );
  if (!quListRes2.length) {
    const [quListRes3] = await dbEnt.query(
      `SELECT DISTINCT m.*, s.nama_sales, s.nama_om, s.jabatan AS jabatan_sales 
    FROM tb_m_kry m 
    LEFT JOIN tb_m_sales s ON s.nip=m.kode_hrm
    WHERE  s.jabatan = "Sales Supervisor" AND s.kode_kry=:kode_kry and s.aktif ="Y" 
    GROUP BY s.kode_kry`,
      {
        replacements: {
          kode_kry: params.param5,
        },
      },
    );
    const newObject = {
      Entitas: ent,
      kode_kry: quListRes3[0].kode_kry,
      nama_sales: quListRes3[0].nama_sales,
    };
    if ((vStatusAktif = 'A')) {
      newObject.kode_generate = 'BNS-A-' + params.param4 + params.param3 + quListRes3[0].kode_kry;
    } else {
      newObject.kode_generate = 'BNS-N-' + params.param4 + params.param3 + quListRes3[0].kode_kry;
    }
    newObject.jenis_komisi_spv = vStatusAktif;
    newObject.bank_account = quListRes3[0].bank_account;
    newObject.bank_code = quListRes3[0].bank_code;
    newObject.account_name = quListRes3[0].account_name;
    if (allTotalKomisiSpv < 0) {
      newObject.insentif_sales = 0;
    } else {
      newObject.insentif_sales = allTotalKomisiSpv;
    }
    if (newObject.insentif_sales === null) {
      newObject.hutang_komisi = 0;
    } else {
      newObject.hutang_komisi = (allTotalKomisiSpv * 10) / 100;
    }
    if (quListRes3[0].tgl_masuk === null) {
      newObject.tgl_efektif = null;
    } else {
      newObject.tgl_efektif = quListRes3[0].tgl_masuk;
    }
    if (quListRes3[0].tgl_keluar === null) {
      newObject.tgl_resign = null;
      newObject.insentif_dibagikan = newObject.insentif_sales - newObject.hutang_komisi;
      newObject.insentif_dihold = 0;
    } else {
      if (newObject.tgl_resign <= vTglKomisi) {
        newObject.tgl_resign = quListRes3[0].tgl_keluar;
        newObject.insentif_dibagikan = 0;
        newObject.insentif_dihold = newObject.insentif_sales - newObject.hutang_komisi;
        newObject.nett_hold = 'Y';
      } else {
        newObject.insentif_dibagikan = newObject.insentif_sales - newObject.hutang_komisi;
        newObject.insentif_dihold = 0;
      }
    }
    newObject.status_approval = '1';
    newObject.nama_spv = '-';
    newObject.nama_om = vOmSales;
    newObject.tahun = params.param4;
    newObject.bulan = params.param3;
    newObject.user_id = params.param6;
    newObject.jabatan = quListRes3[0].jabatan_sales;

    newObject.persen_penjualan = 0;
    newObject.persen_kunjungan = 0;
    newObject.persen_outlet = 0;
    newObject.persen_tagih = 0;
    newObject.rp_penjualan = 0;
    newObject.rp_kunjungan = 0;
    newObject.rp_outlet = 0;
    newObject.rp_tagih = 0;
    newObject.rp_bonus = 0;
    newObject.tgl_generate = moment().format('YYYY-MM-DD HH:mm:ss');
    await dbEnt.transaction(async (t) => {
      await simpanQuAppKomisi(newObject, dbEnt, t);
    });
  }

  return {
    vtSpv,
    allTotalKomisiSpv,
    allTotalKomisiSales,
    dtTglJoinSpv,
    dtTglOut,
  };
};
const KomisiOM = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let variable = {
    vTerimaKomisi: 0,
    vPersen: 0,
    vPersenEd: 0,
    tempOM: '',
    vCekJumSpv: 0,
    vCekJumSpvKomisi: 0,
    dttglJoinOm: null,
    dttgloutOm: null,
    edPersen: 0,
    lblTotalSpv: null,
    AllTotalKomisiSpv2: 0,
    AllTotalkomisiOM2: 0,
    lblKomisiSpv: null,
    lblKomisiOm: null,
    lblTerimaKomisi: null,
  };
  let vtKadepo = [];
  if (params.param5 === '') {
    throw new Error('List OM Kosong. Cek kondisi tgl. mutasi/promosi/resign');
  } else {
    variable.tempOM = params.param5;
    const [quCekRes] = await quCek(dbEnt, {
      param1: params.param3,
      param2: params.param4,
    });
    console.log('quCekRes', quCekRes);
    variable.vCekJumSpv = quCekRes.length;

    const [quSQlRes] = await dbEnt.query(
      `SELECT * from tb_app_komisi_sales where tahun = :tahun AND bulan = :bulan AND jabatan LIKE "%Supervisor Penjualan%"`,
      {
        replacements: {
          tahun: params.param4,
          bulan: params.param3,
        },
      },
    );
    variable.vCekJumSpvKomisi = quSQlRes.length;
    // TODO: NANTI UNCOMMENT
    if (variable.vCekJumSpvKomisi !== variable.vCekJumSpv) {
      return {
        message: 'Jumlah Supervisor tidak sama dengan jumlah Supervisor Komisi',
        SpvTerdaftar: variable.vCekJumSpv,
        SpvKomisi: variable.vCekJumSpvKomisi,
      };
      // throw new Error('Jumlah Supervisor tidak sama dengan jumlah Supervisor Komisi');
    }
    await dbEnt.query(`SET @bulan = :bulan;`, {
      replacements: {
        bulan: params.param3,
      },
    });
    await dbEnt.query(`SET @tahun = :tahun;`, {
      replacements: {
        tahun: params.param4,
      },
    });
    await dbEnt.query(`SET @tgl_awal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 0 MONTH);`);
    await dbEnt.query(
      `SET @tgl_akhir= CAST(CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59") AS DATETIME);`,
    );
    await dbEnt.query(
      `SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);`,
    );
    await dbEnt.query(`SET @tgl_akhir_kinerja= CAST(LAST_DAY(@tglkinerja)AS DATETIME);`);
    await dbEnt.query(`SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY);`);
    const [quTglRes] = await dbEnt.query(
      `SELECT *FROM( 
          SELECT 
          CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_akhir_kinerja AS DATE) AS tgl_akhir_kinerja,  CAST(@tgl_awal AS DATE) AS tgl_awal, 
          CAST(@tgl_komisi AS DATE ) AS tgl_komisi , tgl_keluar, tgl_gabung, nama_kry, kode_kry, 


          IF((IFNULL(tgl_keluar,"")=""),  IF(EXTRACT(YEAR_MONTH FROM tgl_gabung) <= EXTRACT(YEAR_MONTH FROM @tglkinerja) , "Terima", "Tidak"), 
          IF(IFNULL(tgl_keluar,"") < CAST(@tglkinerja AS DATE), "Tidak", 

          IF(EXTRACT(YEAR_MONTH FROM @tglkinerja) = EXTRACT(YEAR_MONTH FROM tgl_keluar), IF(tgl_keluar <= CAST(@tgl_akhir_kinerja AS DATE), "Tidak ", "Terima"), 
          IF(tgl_gabung > CAST(@tglkinerja AS DATE), "Tidak", "Terima")  ) )) AS komisi 
           FROM tb_m_kry 
          WHERE kode_kry = :tempOM
           ) a;`,
      {
        replacements: {
          tempOM: variable.tempOM,
        },
      },
    );

    if (quTglRes[0].komisi === 'Tidak') {
      throw new Error('OM tidak mendapat komisi');
    } else {
      let vOmSales = quTglRes[0].nama_kry;
      variable.dttglJoinOm = quTglRes[0].tgl_gabung ?? null;
      variable.dttgloutOm = quTglRes[0].tgl_keluar ?? null;
    }
    await dbEnt.query(`SET @bulan = :bulan;`, {
      replacements: {
        bulan: params.param3,
      },
    });
    await dbEnt.query(`SET @tahun = :tahun;`, {
      replacements: {
        tahun: params.param4,
      },
    });
    await dbEnt.query(
      `SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);`,
    );
    const [quTglRes2] = await dbEnt.query(
      `SELECT CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(LAST_DAY(@tglkinerja) AS DATE) AS tgl_akhir`,
    );
    const [quLRNewRes] = await dbEnt.query(
      `SELECT a.*,
  (IFNULL(a.LR_kotor,0)+IFNULL(a.LR_Usaha_lain,0)+IFNULL(a.LR_Luar_Usaha,0))AS "Laba Bersih"
FROM 
(SELECT a.tipe,a.no_akun,
   IF(IFNULL(a.tingkat,1)=1,a.nama_akun,
     IF(a.grp='Y',(CASE tingkat
                 WHEN 2 THEN CONCAT(SPACE(2),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(6),a.nama_akun)
                 ELSE CONCAT(SPACE(8),a.nama_akun) END),
                (CASE a.tingkat
                 WHEN 2 THEN CONCAT(SPACE(4),a.nama_akun)
                 WHEN 3 THEN CONCAT(SPACE(6),a.nama_akun)
                 WHEN 4 THEN CONCAT(SPACE(8),a.nama_akun)
                 ELSE CONCAT(SPACE(10),a.nama_akun) END)))
   AS namaakun,
   a.tingkat,a.header,a.normal,

   (SELECT (SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)
        AS "Penjualan Bersih",

   (SELECT SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1)
        AS "Jumlah BB Opp",

   ((SELECT (SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha" OR subtipe="HPP") AND tingkat=1)-
       (SELECT SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))
        FROM tb_m_akun
        WHERE (subtipe="Beban Usaha" OR subtipe="Beban Adm dan Umum")
        AND tingkat=1))
        AS "LR_Kotor",

   (SELECT (SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Usaha Lain" OR subtipe="Beban Usaha Lain")
              AND tingkat=1)AS "LR_Usaha_Lain",

   (SELECT (SUM(udf_saldomutasigl(kode_akun, :awal, :akhir))*-1)
        FROM tb_m_akun
        WHERE (subtipe="Pendapatan Lain-Lain" OR subtipe="Beban Lain-Lain")
              AND tingkat=1)
        AS "LR_Luar_Usaha",

  IF(a.tipe="Pendapatan" OR a.tipe="Pendapatan Lain-lain" OR a.tipe="HPP",
    (udf_saldomutasigl(a.kode_akun, :awal, :akhir)*-1),
    (udf_saldomutasigl(a.kode_akun, :awal, :akhir))) AS mutasi,

  (CASE a.subtipe
   WHEN "Pendapatan Usaha" THEN 1
   WHEN "HPP" THEN 2
   WHEN "Beban Usaha" THEN 3
   WHEN "Beban Adm dan Umum" THEN 4
   WHEN "Pendapatan Usaha Lain" THEN 5
   WHEN "Beban Usaha Lain" THEN 6
   WHEN "Pendapatan Lain-lain" THEN 7
   WHEN "Beban Lain-lain" THEN 8
   END) AS id

FROM tb_m_akun a
WHERE #a.aktif="Y" AND
  (a.tipe="Pendapatan" OR a.tipe ="Pendapatan Lain-lain" OR a.tipe="HPP"
   OR a.tipe="Beban" OR a.tipe="Beban Lain-lain")
ORDER BY id, a.no_akun
) a`,
      {
        replacements: {
          awal: quTglRes2[0].tgl_Kinerja,
          akhir: quTglRes2[0].tgl_akhir + ' 23:59:59',
        },
      },
    );
    variable.vPersen = 0;
    variable.vPersenEd = (parseFloat(quLRNewRes[0]['Laba Bersih']) / parseFloat(quLRNewRes[0]['mutasi'])) * 100;
    if (variable.vPersenEd < 0) {
      variable.edPersen = 0;
    } else {
      variable.edPersen = parseFloat(variable.vPersenEd).toFixed(2);
    }
    variable.vPersen = parseFloat(variable.edPersen).toFixed(2);
    variable.vTerimaKomisi = 0;
    const [quSettingRes] = await getSetting(ent);
    if (quSettingRes[0].komisi_bulanan === 'Y') {
      variable.AllTotalKomisiSpv2 = 0;
      variable.AllTotalkomisiOM2 = 0;
      const [quListRes] = await dbEnt.query(
        'SELECT * from tb_app_komisi_sales where tahun = :tahun and bulan = :bulan AND jabatan like "%Supervisor Penjualan%" AND insentif_sales > 0',
        {
          replacements: {
            tahun: params.param4,
            bulan: params.param3,
          },
        },
      );
      let vNamaSpv = quListRes[0]?.kode_kry;
      if (quListRes.length > 0) {
        variable.lblTotalSpv = quListRes.length + ' Orang';
        for (const quList of quListRes) {
          let newObject = {
            kode_spv: quList.kode_kry,
            nama_sales: quList.nama_sales,
            jabatan: quList.jabatan,
          };
          if (quList.insentif_sales === null || parseFloat(quList.insentif_sales) === 0) {
            newObject.komisi_spv = 0;
          } else {
            newObject.komisi_spv = parseFloat(quList.insentif_sales);
          }
          newObject.komisi_om = quSettingRes[0].nilai_kali_komisi * newObject.komisi_spv;
          newObject.status_aktif = quList.jenis_komisi_spv;
          vtKadepo.push(newObject);
          variable.AllTotalKomisiSpv2 += parseFloat(newObject.komisi_spv);
          variable.AllTotalkomisiOM2 += parseFloat(newObject.komisi_om);
          variable.lblKomisiSpv = 'Rp. ' + formatNumber(variable.AllTotalKomisiSpv2);
        }
        if (parseFloat(variable.vPersen) <= 1.5) {
          variable.vTerimaKomisi = 0;
        }
        if (parseFloat(variable.vPersen) > 1.5 && parseFloat(variable.vPersen) < 5) {
          variable.vTerimaKomisi =
            (parseFloat(variable.vPersen) / 100 / (5 / 100)) * (variable.AllTotalkomisiOM2 / quListRes.length);
        }
        if (parseFloat(variable.vPersen) >= 5) {
          variable.vTerimaKomisi = variable.AllTotalkomisiOM2 / quListRes.length;
        }
        variable.lblKomisiOm = 'Rp. ' + formatNumber(variable.AllTotalkomisiOM2);
        variable.lblTerimaKomisi = 'Rp. ' + formatNumber(variable.vTerimaKomisi);
      }
    }
  }

  return {
    variable,
    vtKadepo,
  };
};
const ListKomisiSalesman = async (ent, params) => {
  if (params.param2 === 'KS') {
    if (params.param3 === 'BK') {
      return await BonusKomisi(ent, params);
    } else if (params.param3 === 'PP') {
      console.log('masuk');
      return await PencapainPenjualan(ent, params);
    } else if (params.param3 === 'CO') {
      return await CallOutlet(ent, params);
    } else if (params.param3 === 'T') {
      return await Tagihan(ent, params);
    }
  } else if (params.param2 === 'SPV') {
    return await KomisiSPV(ent, params);
  } else if (params.param2 === 'OM') {
    return await KomisiOM(ent, params);
  }
};
const ListSupervisor = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select distinct kode_kry, kode_sales, nama_sales,jabatan from tb_m_sales 
               where aktif="Y" and komisi="Y" and jabatan="Sales Supervisor" 
               order by nama_sales 
   `;
  return dbEnt.query(selectSql);
};
const ListOperasionalManager = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const bulan = 'SET @bulan = :bulan;';
  const tahun = 'SET @tahun = :tahun;';
  const tgl_awal = 'SET @tgl_awal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 0 MONTH);';
  const tgl_akhir =
    'SET @tgl_akhir= CAST(CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59") AS DATETIME);';
  const tglkinerja =
    'SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);';
  const tgl_akhir_kinerja = 'SET @tgl_akhir_kinerja= CAST(LAST_DAY(@tglkinerja)AS DATETIME);';
  const tgl_komisi = 'SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY);';
  await dbEnt.query(bulan, {
    replacements: { bulan: params.param2 },
  });
  await dbEnt.query(tahun, {
    replacements: { tahun: params.param3 },
  });
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tglkinerja);
  await dbEnt.query(tgl_akhir_kinerja);
  await dbEnt.query(tgl_komisi);
  let selectSql = `
  SELECT *FROM( 
          SELECT aktif, 
          CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_akhir_kinerja AS DATE) AS tgl_akhir_kinerja,  CAST(@tgl_awal AS DATE) AS tgl_awal, 
          CAST(@tgl_komisi AS DATE ) AS tgl_komisi , tgl_keluar, tgl_gabung, nama_kry, kode_kry, 
          IF((IFNULL(tgl_keluar,"")=""),  IF(EXTRACT(YEAR_MONTH FROM tgl_gabung) <= EXTRACT(YEAR_MONTH FROM @tglkinerja) , "Terima", "Tidak"), 
          IF(IFNULL(tgl_keluar,"") < CAST(@tglkinerja AS DATE), "Tidak", 
          IF(EXTRACT(YEAR_MONTH FROM @tglkinerja) = EXTRACT(YEAR_MONTH FROM tgl_keluar), IF(tgl_keluar <= CAST(@tgl_akhir_kinerja AS DATE), "Tidak ", "Terima"), 
          IF(tgl_gabung > CAST(@tglkinerja AS DATE), "Tidak", "Terima")  ) )) AS komisi 
           FROM tb_m_kry 
           WHERE jabatan="[OM] Operasional Manajer"
           ) a 
           WHERE a.komisi = "Terima" AND a.aktif = "Y"; 
   `;
  return dbEnt.query(selectSql);
};
const ListSalesMan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const bulan = `SET @bulan = :bulan; `;
  const tahun = `SET @tahun = :tahun; `;
  const tglAwal = `SET @tglAwal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH); `;
  await dbEnt.query(bulan, {
    replacements: { bulan: params.param2 },
  });
  await dbEnt.query(tahun, {
    replacements: { tahun: params.param3 },
  });
  await dbEnt.query(tglAwal);
  let selectSql = ` SELECT DISTINCT ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS periode_tgl,
     aktif, kode_sales,IF(aktif = "N", CONCAT(nama_sales," (N)"), nama_sales) AS nama_sales,jabatan, 
     IF(tgl_out ="1899-12-30",NULL,tgl_out) AS tgl_out FROM tb_m_sales 
     WHERE 
     komisi="Y" 
     AND (tgl_out > @tglAwal 
     OR IFNULL(tgl_out,"")= "" or tgl_out ="1899-12-30") 
     ORDER BY nama_sales  `;
  return dbEnt.query(selectSql);
};
const AutoChecklistSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const vtSalesman = [];
  const variable = {
    kodeSpvInsentif: '',
    vStatusAktif: '',
    vStatusAktif: '',
    vTglOut: '',
    vTglKinerja: '',
    vTglCutOff: '',
    vTglAwal: '',
  };
  const bulan = `SET @bulan = :bulan;`;
  const tahun = `SET @tahun = :tahun; `;
  const tgl_awal = `SET @tgl_awal= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME); `;
  const tgl_awal1 = `SET @tgl_awal= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -1 MONTH); `;
  const tgl_akhir = `SET @tgl_akhir= CAST(CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59") AS DATETIME); `;
  const tglkinerja = `SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME); `;
  const tgl_komisi = `SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY); `;
  await dbEnt.query(bulan, {
    replacements: { bulan: params.param2 },
  });
  await dbEnt.query(tahun, {
    replacements: { tahun: params.param3 },
  });
  await dbEnt.query(tgl_awal1);
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tglkinerja);
  await dbEnt.query(tgl_komisi);
  const [ListSalesManRes] = await ListSalesMan(ent, {
    param2: params.param2,
    param3: params.param3,
  });
  // return ListSalesManRes;
  const [quListRes] = await dbEnt.query(
    `SELECT d.tipe, a.*   FROM(
    SELECT
    b.tgl_out AS keluar,
    CAST(@tglkinerja AS DATE) AS kinerja,
    MAX(CAST(a.tgl_inout AS DATE))AS max_,
    CAST(a.tgl_inout AS DATE) AS normal,
    b.nama_sales AS sales,
    c.tgl_out AS tgl_resign_spv,
    CAST(a.tgl_inout AS DATE) AS tgl_masuk,
    MAX(CAST(a.tgl_inout AS DATE))AS tgl_keluar,
    CASE WHEN IFNULL(c.tgl_out,"")="" AND c.aktif="Y" AND e.tipe="IN" THEN "Dapat Final"
     WHEN e.tipe="OUT" AND IFNULL(c.tgl_out,"")="" AND c.aktif="Y"  AND  MAX(CAST(a.tgl_inout AS DATE)) >=CAST(@tglkinerja AS DATE)    THEN "Dapat Final"
     WHEN IFNULL(c.tgl_out,"")<>"" AND  CAST(c.tgl_out AS DATE)>=CAST(@tglkinerja AS DATE) THEN "Dapat Final"
     WHEN c.mutasi="Y" AND c.aktif="Y" AND IFNULL(c.tgl_out,"")<>"" AND IFNULL(b.tgl_out,"")<=CAST(@tglkinerja AS DATE)
          AND MONTH(IFNULL(a.tgl_inout,""))=MONTH(CAST(@tglkinerja AS DATE))
          AND (YEAR(CAST(a.tgl_inout AS DATE)) = @tahun)
          THEN "Dapat Final"
     WHEN  MAX(CAST(a.tgl_inout AS DATE)) <=CAST(@tglkinerja + INTERVAL 1 MONTH AS DATE)
          AND YEAR(MAX(CAST(a.tgl_inout AS DATE)))<= @tahun  AND  e.tipe<>"OUT"
          THEN "Dapat Final"
    ELSE "gak dapet"
    END AS kondisi_final,
    IF(MAX(CAST(a.tgl_inout AS DATE))=CAST(a.tgl_inout AS DATE),"Dapat0",IF(CAST(@tglkinerja AS DATE)<IFNULL(b.tgl_out,"Dapat1"),
    IF(IFNULL(c.tgl_non_aktif,"Dapat0")="Dapat0",IF(MONTH(IFNULL(b.tgl_out,""))> MONTH(CAST(@tglkinerja AS DATE)),"Dapat0",
    IF(IFNULL(b.tgl_out,"")="","Dapat0",IF(b.tgl_out>=@tglkinerja,"Dapat0","Dapat1"))),
    IF(CAST(c.tgl_non_aktif AS DATE)>=CAST(@tglkinerja AS DATE), "Dapat0", "Tidak")),"Tidak"))AS kondisi ,
    CAST(c.tgl_non_aktif AS DATE) AS tglNonAktifSpv,
    MAX(CAST(a.tgl_inout AS DATE) ) AS tglInOut,
    IF(IFNULL(c.tgl_non_aktif,"")="","A",IF(MAX(CAST(a.tgl_inout AS DATE))>=CAST(@tglkinerja AS DATE),"A","N")) AS status_nonAktif,
    IF(IFNULL(b.tgl_out,"A")="A",IF(MAX(CAST(a.tgl_inout AS DATE))=CAST(a.tgl_inout AS DATE),"A",
    IF(MAX(CAST(a.tgl_inout AS DATE))>=CAST(@tglkinerja AS DATE),"A",IF(CAST(tgl_inout AS DATE )<=CAST(@tgl_komisi AS DATE), "A", "N"))),
    IF(b.mutasi="Y","A",IF(b.tgl_out>=CAST(@tglkinerja AS DATE) OR b.tgl_out="1899-12-30","A","N") )) AS status_aktif,
    CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_awal AS DATE) AS tgl_awal, CAST(@tgl_akhir AS DATE) AS tgl_cutOff, b.nama_om,
    CAST(a.tgl_inout AS DATE) AS tgl_inout2, CAST(@tgl_komisi AS DATE ) AS tgl_komisi,
    a.kode_sales AS kode_spv, a.kode_salesman AS kode_sales,
    a.tipe, a.tgl_inout, a.status,
    b.kode_kry AS kode_kry_sales, IF(b.aktif = "N", CONCAT(b.nama_sales," (N)"), b.nama_sales) AS nama_sales,
    b.mutasi, b.tgl_out,"", b.aktif,
    c.kode_kry,c.nama_sales AS nama_spv,
    c.aktif AS aktifSpv,
    c.mutasi AS mutasi_spv
    FROM tb_d_sales_spv a
     LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_salesman
    LEFT JOIN tb_m_sales c ON c.kode_sales = a.kode_sales
    LEFT JOIN (
    SELECT  MAX(CAST(e.tgl_inout AS DATE)) AS max_inout, e.kode_sales, e.kode_salesman,e.tipe  FROM tb_d_sales_spv e
    GROUP BY e.kode_sales,e.kode_salesman,e.tipe
    ORDER BY max_inout DESC
    ) e ON e.kode_sales = a.kode_sales AND e.kode_salesman=a.kode_salesman
    WHERE c.kode_sales= :kode_spv
    AND a.status = "Y"
    GROUP BY a.kode_salesman
    ) a
    LEFT JOIN (
    SELECT tipe, tgl_inout, kode_sales, kode_salesman  FROM tb_d_sales_spv
    ) d ON CAST(d.tgl_inout AS DATE) = a.max_ AND d.kode_sales = a.kode_spv AND d.kode_salesman = a.kode_sales
    WHERE (a.status_aktif ="A") AND (a.status_nonAktif = "A")
    AND (a.kondisi = "Dapat0") AND (a.kondisi_final ="Dapat Final")
    ;`,
    {
      replacements: {
        kode_spv: params.param4,
      },
    },
  );
  if (ListSalesManRes.length === 0) {
    return 'Data Tidak Ditemukan';
  }

  // Buat Set untuk lookup yang lebih efisien
  const quListNamaSales = new Set(quListRes.map((item) => item.nama_sales));

  // Proses setiap item di ListSalesManRes
  for (const salesManItem of ListSalesManRes) {
    const newObject = {
      ...salesManItem,
      // Cek apakah nama_sales ada di quListRes dan jabatan adalah 'Salesman'
      checked: quListNamaSales.has(salesManItem.nama_sales) && salesManItem.jabatan === 'Salesman',
    };

    vtSalesman.push(newObject);
  }
  variable.kodeSpvInsentif = params.param4;
  variable.vStatusAktif = '';
  const bulan1 = `SET @bulan = :bulan;`;
  const tahun1 = `SET @tahun = :tahun;`;
  const tglAwal = `SET @tglAwal= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);`;
  const tgl_akhir1 = `SET @tgl_akhir= CAST(CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY))," 23:59:59") AS DATETIME);`;
  const tglkinerja1 = `SET @tglkinerja= CAST(ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL -3 MONTH) AS DATETIME);`;
  await dbEnt.query(bulan1, { replacements: { bulan: params.param2 } });
  await dbEnt.query(tahun1, { replacements: { tahun: params.param3 } });
  await dbEnt.query(tglAwal);
  await dbEnt.query(tgl_akhir1);
  await dbEnt.query(tglkinerja1);
  const [quListRes2] = await dbEnt.query(
    `SELECT DISTINCT CAST(@tglkinerja AS DATE) AS tgl_Kinerja, CAST(@tgl_awal AS DATE) AS tgl_awal, CAST(@tgl_akhir AS DATE) AS tgl_cutOff,
       kode_sales, nama_sales,jabatan, kode_kry,
       tgl_out, IF(IFNULL(tgl_out,"A")="A","A","N") AS status_aktif  FROM tb_m_sales
       WHERE
       komisi="Y"
       AND jabatan="Sales Supervisor"
       AND (tgl_out > @tglAwal
       OR IFNULL(tgl_out,"")= "")
        AND kode_sales = :kdSales
        ORDER BY nama_sales;`,
    {
      replacements: {
        kdSales: params.param4,
      },
    },
  );
  variable.vStatusAktif = quListRes2[0]?.status_aktif;
  variable.vTglOut = quListRes2[0]?.tgl_out;
  variable.vTglKinerja = quListRes2[0]?.tgl_Kinerja;
  variable.vTglCutOff = quListRes2[0]?.tgl_cutOff;
  variable.vTglAwal = quListRes2[0]?.tgl_awal;
  return {
    variable,
    vtSalesman,
  };
};

const UpdateRekeningKomisiSalesman = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_app_komisi_sales SET nama_sales = ?, insentif_sales = ?, hutang_komisi = ?, nett_insentif_sales = ?, nett_hold = ?, nett_hold_mu = ?, insentif_uang_saku = ?, uang_saku_hold = ?, uang_saku_hold_mu = ?, insentif_dibagikan = ?, insentif_dihold = ?, status_approval = ?, user_app = ?, tgl_app = ?, entitas = ?, user_id = ?, jabatan = ?, ket_batal = ?, tgl_efektif = ?, tgl_resign = ?, tgl_generate = ?, persen_penjualan = ?, persen_kunjungan = ?, persen_outlet = ?, persen_tagih = ?, rp_penjualan = ?, rp_kunjungan = ?, rp_outlet = ?, rp_tagih = ?, rp_bonus = ?, nama_spv = ?, nama_om = ?, bank_account = ?, bank_code = ?, account_name = ?, jenis_komisi_spv = ?, tgl_in = ?, masakerja = ?, minimal_jual = ? WHERE kode_generate = ? AND id = ? AND kode_kry = ? AND entitas = ? AND tahun = ? AND bulan = ?`;

    for (const item of body.quAppKomisi) {
      const [quCheckRekening] = await dbEnt.query(`select * from tb_m_kry where kode_kry = :kode_kry`, {
        replacements: {
          kode_kry: item.kode_kry,
        },
      });

      if (quCheckRekening.length > 0) {
        const bankCodeReplace = StringReplace(quCheckRekening[0].bank_code, '_DEFAULT', '', 'rfrfReplaceAll');
        const values = [
          item.nama_sales,
          item.insentif_sales,
          item.hutang_komisi,
          item.nett_insentif_sales,
          item.nett_hold,
          item.nett_hold_mu,
          item.insentif_uang_saku,
          item.uang_saku_hold,
          item.uang_saku_hold_mu,
          item.insentif_dibagikan,
          item.insentif_dihold,
          item.status_approval,
          item.user_app,
          item.tgl_app,
          item.entitas,
          item.user_id,
          item.jabatan,
          item.ket_batal,
          item.tgl_efektif,
          item.tgl_resign,
          item.tgl_generate,
          item.persen_penjualan,
          item.persen_kunjungan,
          item.persen_outlet,
          item.persen_tagih,
          item.rp_penjualan,
          item.rp_kunjungan,
          item.rp_outlet,
          item.rp_tagih,
          item.rp_bonus,
          item.nama_spv,
          item.nama_om,
          quCheckRekening[0].bank_account,
          bankCodeReplace,
          quCheckRekening[0].account_name,
          item.jenis_komisi_spv,
          item.tgl_in,
          item.masakerja,
          item.minimal_jual,
          item.kode_generate,
          item.id,
          item.kode_kry,
          item.entitas,
          item.tahun,
          item.bulan,
        ];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const HapusKomisiSalesman = async (body, dbEnt, t) => {
  try {
    dbEnt.query('delete from tb_app_komisi_jual where bulan= ? and tahun = ?', {
      replacements: [body.bulan, body.tahun],
      transaction: t,
    });

    dbEnt.query('delete from tb_app_komisi_outlet where bulan= ? and tahun = ?', {
      replacements: [body.bulan, body.tahun],
      transaction: t,
    });

    dbEnt.query('delete from tb_app_komisi_sales where bulan= ? and tahun = ?', {
      replacements: [body.bulan, body.tahun],
      transaction: t,
    });

    dbEnt.query('delete from tb_app_komisi_tagih where bulan= ? and tahun = ?', {
      replacements: [body.bulan, body.tahun],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const lbPeriodeTag = async (ent, Tag, Tahun, Bulan) => {
  let model8Data = {
    edTargetJual: '85',
    edMinBonus1: '110',
    edBonus1: '20',
    edMinBonus2: '125',
    edBonus2: '45',
    edTargetTagih: '90',
    lbBonusTagih: 'Bonus Tagihan dari Hasil Tagihan                            =                 % ',
    edBonusTagih: '0.1',
    edPersenSPV: '25',
    edTargetCall: '',
    edMinCall: '',
    edBonusCall: '',
    edTargetEfektif: '',
    edMinEfektif: '',
    edBonusEfektif: '',
    edHariOverdue: '',
    edKunjungan: '',
    edUangSaku: '',
    edPersenAch: '',
  };
  if (Tag == 8 || Tag === '8') {
    await SettingModel8(ent, {
      param1: Tahun,
      param2: Bulan,
    }).then(([res]) => {
      model8Data.edTargetCall = res[0]?.starget_call ?? null;
      model8Data.edMinCall = res[0]?.smin_call ?? null;
      model8Data.edBonusCall = res[0]?.sbonus_call ?? null;
      model8Data.edTargetEfektif = res[0]?.sefektif_outlet ?? null;
      model8Data.edMinEfektif = res[0]?.smin_efektif ?? null;
      model8Data.edBonusEfektif = res[0]?.sbonus_efektif ?? null;
      model8Data.edHariOverdue = res[0]?.shari_overdue2.toString('utf8') ?? null;
    });
    await getSetting(ent).then(([res]) => {
      model8Data.edKunjungan = res[0]?.total_kunjungan_harian ?? null;
      model8Data.edUangSaku = res[0]?.tarif_uang_saku ?? null;
      model8Data.edPersenAch = res[0]?.persentase_ach_uang_saku ?? null;
    });
  }
  return model8Data;
};
const DataFaQuList = async (dbEnt, params) => {
  let selectSql = `
        SELECT a.*, k.kode_kry, b.tgl_inout AS tgl_in_sales, c.tgl_inout AS tgl_out_sales FROM ( 
                SELECT DISTINCT kode_sales, nama_sales, nama_spv, nama_om, jabatan, tgl_out FROM tb_m_sales 
                WHERE 
                komisi="Y" 
                AND (tgl_out > ADDDATE(DATE(CONCAT(YEAR(NOW()),"-",LPAD(MONTH(NOW()),2,"0"),"-01")), INTERVAL -3 MONTH)
                OR IFNULL(tgl_out,"")= "") 
                 and  (${generateSTRSalesman(params, 'Salesman')}) AND jabatan = "Salesman" 
                ORDER BY nama_sales 
                )a 
                LEFT JOIN ( 
                  SELECT a.* 
                    FROM (    
                      SELECT a.* FROM tb_d_sales_spv a  
                        LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                         WHERE b.jabatan = "Sales Supervisor" 
                     ) a 
                      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_salesman 
                   WHERE a.tipe = "IN" 
                    AND a.kode_inout IN ( SELECT MAX(a.kode_inout) AS kode_inout 
                               FROM tb_d_sales_spv a 
                             LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                          WHERE a.tipe = "IN" AND b.jabatan = "Sales Supervisor" 
                          GROUP BY a.kode_salesman 
                           ) 
                ) b ON b.kode_salesman = a.kode_sales AND b.tipe = "IN" 
                LEFT JOIN ( 
                  SELECT a.* 
                    FROM ( 
                      SELECT a.* FROM tb_d_sales_spv a 
                        LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                         WHERE b.jabatan = "Sales Supervisor" 
                     ) a 
                      LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_salesman 
                   WHERE a.tipe = "OUT" 
                    AND a.kode_inout IN ( SELECT MAX(a.kode_inout) AS kode_inout 
                               FROM tb_d_sales_spv a 
                             LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales 
                          WHERE a.tipe = "OUT" AND b.jabatan = "Sales Supervisor" 
                          GROUP BY a.kode_salesman 
                           ) 
                ) c ON c.kode_salesman = a.kode_sales AND c.tipe = "OUT" 
                LEFT JOIN tb_m_kry k ON k.kode_sales = a.kode_sales; 
   `;
  return dbEnt.query(selectSql);
};
const DataFaquInsentifJual13 = async (dbEnt, Bulan, Tahun, KodeSales, Model, iHari) => {
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const bulan = `SET @bulan= :Bulan;`;
  const tahun = `SET @tahun= :Tahun;`;
  const kode_sales = `SET @kode_sales= :KodeSales;`;
  const model = `SET @model=IFNULL(:Model,12);`;
  const plafond1 = `SET @plafond1=200000000;`;
  const plafond2 = `SET @plafond2=500000000;`;
  const od_hari = `SET @od_hari =:overdueHari;`;
  const persen_m1 = `SET @persen_m1=0.20;`;
  const persen_m2 = `SET @persen_m2=0.125;`;
  const persen_m3 = `SET @persen_m3=0.00;`;
  const target = `SET @target=85;`;
  const defproduk = `SET @defproduk=IFNULL((SELECT produk FROM tb_d_insentif_nilai LIMIT 1,1),'-');`;
  const tgl_awal = `SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -3 MONTH); `;
  const tgl_awal1 = `SET @tgl_awal1=DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `;
  const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_awl = `SET @tgl_awl=ADDDATE(DATE(@tgl_awal), INTERVAL -2 MONTH);`;
  const bulan1 = `SET @bulan=MONTH(@tgl_awal);`;
  const tahun1 = `SET @tahun=YEAR(@tgl_awal);`;
  const tgl_aw = `SET @tgl_aw=DATE(ADDDATE(@tgl_akhir, INTERVAL 1 DAY));`;
  const tgl_kurang = `SET @tgl_kurang=CONCAT(ADDDATE(ADDDATE(@tgl_aw, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_tagih = `SET @tgl_tagih=DATE(ADDDATE(@tgl_aw, INTERVAL 1 MONTH));`;
  const tgl_ak = `SET @tgl_ak=CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL 2 MONTH)),' 23:59:59');`;
  const tgl_od = `SET @tgl_od=CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY)),' 23:59:59');`;
  const tgl_ppi = `SET @tgl_ppi=CONCAT(ADDDATE(@tgl_awal1, INTERVAL 9 DAY),' 23:59:59');`;
  await dbEnt.query(Collation_Connection);
  await dbEnt.query(SQL_WARNINGS);
  await dbEnt.query(bulan, {
    replacements: {
      Bulan: Bulan,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      Tahun: Tahun,
    },
  });
  await dbEnt.query(kode_sales, {
    replacements: {
      KodeSales: KodeSales,
    },
  });
  await dbEnt.query(model, {
    replacements: {
      Model: Model,
    },
  });

  await dbEnt.query(plafond1);
  await dbEnt.query(plafond2);
  console.log(iHari);
  await dbEnt.query(od_hari, {
    replacements: {
      overdueHari: iHari,
    },
  });
  await dbEnt.query(persen_m1);
  await dbEnt.query(persen_m2);
  await dbEnt.query(persen_m3);
  await dbEnt.query(target);
  await dbEnt.query(defproduk);
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_awal1);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tgl_awl);
  await dbEnt.query(bulan1);
  await dbEnt.query(tahun1);
  await dbEnt.query(tgl_aw);
  await dbEnt.query(tgl_kurang);
  await dbEnt.query(tgl_tagih);
  await dbEnt.query(tgl_ak);
  await dbEnt.query(tgl_od);
  await dbEnt.query(tgl_ppi);

  let selectSql = `
  SELECT *,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) AS bonus_m1,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) AS bonus_m2,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_m3,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m1_3*@persen_m1/100 ,0) AS DECIMAL(18,4)) AS bonus_m1_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m2_3*@persen_m2/100 ,0) AS DECIMAL(18,4)) AS bonus_m2_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m3_3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_m3_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m1_3*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m2_3*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m3_3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS komisi,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m1_3-bonus_m1_4)*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m2_3-bonus_m2_4)*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m3_3-bonus_m3_4)*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS komisi_spv
FROM
(
SELECT a.sales_spv, a.kode_sales, a.nama_sales, a.nama_spv, a.produk, 
       SUM(a.target) AS target,
       SUM(a.realisasi) AS realisasi, 
       SUM(a.target_berat) AS target_berat,      
       SUM(a.realisasi_berat) AS realisasi_berat,
       -- SUM(penjualan) AS penjualan,       
       -- SUM(over65) AS over65,
       SUM(a.penjualan_m1) AS penjualan_m1, SUM(a.over65_m1) AS over65_m1, SUM(a.jual_m1) AS jual_m1,
       SUM(a.penjualan_m2) AS penjualan_m2, SUM(a.over65_m2) AS over65_m2, SUM(a.jual_m2) AS jual_m2,
       SUM(a.penjualan_m3) AS penjualan_m3, SUM(a.over65_m3) AS over65_m3, SUM(a.jual_m3) AS jual_m3,      
       SUM(a.penjualan_sni) AS penjualan_sni, SUM(a.over65_sni) AS over65_sni, SUM(a.jual_sni) AS jual_sni,

       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL((SUM(a.jual_m1)+SUM(a.jual_m2)+SUM(a.jual_m3))
             /SUM(a.ach1)*100, 0) AS DECIMAL(18,2)) )  AS ach,
             
       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL(SUM(a.realisasi_berat)
             /SUM(a.target_berat)*100, 0) AS DECIMAL(18,2)) )  AS ach_berat,
             
       CAST(IFNULL((SUM(a.ach_sni1) )
             /SUM(a.ach_sni2)*100, 0) AS DECIMAL(18,2)) AS ach_sni,
             
       a.persen_target, 
       a.persen_m1, 
       a.persen_m2, 
       a.persen_m3,
                                               
       potongan,
       reward,                 
       SUM(a.target) AS target_spv,
       SUM(a.realisasi) AS realisasi_spv,       
       -- (a.penjualan) AS penjualan_spv,       
       -- (a.over65) AS over65_spv,
       SUM(a.penjualan_m1) AS penjualan_m1_spv,       
       SUM(a.over65_m1) AS over65_m1_spv,
       SUM(a.penjualan_m2) AS penjualan_m2_spv,              
       SUM(a.over65_m2) AS over65_m2_spv,
       SUM(a.penjualan_m3) AS penjualan_m3_spv,       
       SUM(a.over65_m3) AS over65_m3_spv,       
       SUM(a.penjualan_sni) AS penjualan_sni_spv,         
       SUM(a.over65_sni) AS over65_sni_spv,
       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL((SUM(a.ach2))
             /SUM(a.ach1)*100, 0) AS DECIMAL(18,2)) )  AS ach_spv,
       CAST(IFNULL((SUM(a.ach_sni1) )
             /SUM(a.ach_sni2)*100, 0) AS DECIMAL(18,2)) AS ach_sni_spv,
       a.persen_target AS persen_target_spv, 
       a.persen_m1 AS persen_m1_spv, 
       a.persen_m2 AS persen_m2_spv, 
       a.persen_m3 AS persen_m3_spv,
       
       SUM(a.bonus_m1_3) AS bonus_m1_3,
       SUM(a.bonus_m2_3) AS bonus_m2_3,
       SUM(a.bonus_m3_3) AS bonus_m3_3,
                       
       a.potongan AS potongan_spv,
       a.reward AS reward_spv,
       
       SUM(a.bonus_m1_4) AS bonus_m1_4,
       SUM(a.bonus_m2_4) AS bonus_m2_4,
       SUM(a.bonus_m3_4) AS bonus_m3_4
       
FROM (
SELECT b.nama_sales, spv.nama_sales AS nama_spv, a.*,
  0.0000 AS potongan,
  0.0000 AS reward,
  bonus AS komisi FROM (
SELECT sales_spv,kode_sales, a.produk, a.kode_dokumen, a.no_dokumen, a.tgl_dokumen, a.tgl_ppi, a.umur,
       CAST((IF(jenis='1',jumlah,0)) AS DECIMAL(18,4)) AS target,
       CAST((IF(jenis='2',jumlah,0)) AS DECIMAL(18,4)) AS realisasi,  
       CAST((IF(jenis='1',berat,0)) AS DECIMAL(18,4)) AS target_berat,       
       CAST((IF(jenis='3',berat,0)) AS DECIMAL(18,4)) AS realisasi_berat,     

       CAST((IF(jenis='2',realisasi_penjualan_m1,0)) AS DECIMAL(18,4)) AS penjualan_m1,       
       CAST((IF(jenis='2',realisasi_penjualan65_m1,0)) AS DECIMAL(18,4)) AS over65_m1,
       CAST((IF(jenis='2',realisasi_penjualan_m2,0)) AS DECIMAL(18,4)) AS penjualan_m2,           
       CAST((IF(jenis='2',realisasi_penjualan65_m2,0)) AS DECIMAL(18,4)) AS over65_m2,    
       CAST((IF(jenis='2',realisasi_penjualan_m3,0)) AS DECIMAL(18,4)) AS penjualan_m3,         
       CAST((IF(jenis='2',realisasi_penjualan65_m3,0)) AS DECIMAL(18,4)) AS over65_m3,  
       CAST((IF(jenis='2',sni_realisasi_penjualan,0)) AS DECIMAL(18,4)) AS penjualan_sni, 
       CAST((IF(jenis='2',sni_realisasi_penjualan65,0)) AS DECIMAL(18,4)) AS over65_sni,  
       
       CAST((IF(jenis='3',penjualan_m1,0)) AS DECIMAL(18,4)) AS jual_m1,       
       CAST((IF(jenis='3',penjualan_m2,0)) AS DECIMAL(18,4)) AS jual_m2,              
       CAST((IF(jenis='3',penjualan_m3,0)) AS DECIMAL(18,4)) AS jual_m3,           
       CAST((IF(jenis='3',sni_penjualan,0)) AS DECIMAL(18,4)) AS jual_sni, 
                    
       IF(jenis='1',jumlah,0) AS ach1, 
       IF(jenis='2',jumlah,0) AS ach2,     
       IF(jenis='2',sni_realisasi_penjualan,0) AS ach_sni1, 
       IF(jenis='1',jumlah,0) AS ach_sni2,           
       CAST(@target AS DECIMAL(10,4)) AS persen_target, 
       CAST(@persen_m1 AS DECIMAL(10,4)) AS persen_m1, 
       CAST(@persen_m2 AS DECIMAL(10,4)) AS persen_m2, 
       CAST(@persen_m3 AS DECIMAL(10,4)) AS persen_m3,
       IF(jenis='2',jumlah,0) AS bonus_m1_1, 
       IF(jenis='1',jumlah,0) AS bonus_m1_2, 
       IF(jenis='2',realisasi_penjualan_m1,0) AS bonus_m1_3,       
       IF(jenis='2',realisasi_penjualan65_m1,0) AS bonus_m1_4,           
       IF(jenis='2',jumlah,0) AS bonus_m2_1, 
       IF(jenis='1',jumlah,0) AS bonus_m2_2, 
       IF(jenis='2',realisasi_penjualan_m2,0) AS bonus_m2_3,
       IF(jenis='2',realisasi_penjualan65_m2,0) AS bonus_m2_4,            
       IF(jenis='2',jumlah,0) AS bonus_m3_1, 
       IF(jenis='1',jumlah,0) AS bonus_m3_2, 
       IF(jenis='2',realisasi_penjualan_m3,0) AS bonus_m3_3,
       IF(jenis='2',realisasi_penjualan65_m3,0) AS bonus_m3_4,                    
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) ) 
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2)) >= @target,
            ((IF(jenis='2',realisasi_penjualan_m1,0))-(IF(jenis='2',realisasi_penjualan65_m1,0)))*@persen_m1/100 ,0) AS DECIMAL(18,4)) +     
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) )
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2))>=@target,
            ((IF(jenis='2',realisasi_penjualan_m2,0))-(IF(jenis='2',realisasi_penjualan65_m2,0)))*@persen_m2/100 ,0) AS DECIMAL(18,4)) +         
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) )
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2))>=@target,
            ((IF(jenis='2',realisasi_penjualan_m3,0))-(IF(jenis='2',realisasi_penjualan65_m3,0)))*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus 
FROM
(
#================ Target Penjualan ==================
(SELECT IFNULL(c.kode_sales,'-') AS sales_spv,a.* 
	FROM ( 
			SELECT m.kode_sales,'' AS produk, '1' AS jenis,  
			       '' AS kode_dokumen, '' AS no_dokumen, '' AS tgl_dokumen, '' AS tgl_ppi, '' AS umur,
				(IFNULL(m.qty,0)*(CASE
    WHEN m.bulan="1" THEN t.harga1
    WHEN m.bulan="2" THEN t.harga2
    WHEN m.bulan="3" THEN t.harga3
    WHEN m.bulan="4" THEN t.harga4
    WHEN m.bulan="5" THEN t.harga5
    WHEN m.bulan="6" THEN t.harga6
    WHEN m.bulan="7" THEN t.harga7
    WHEN m.bulan="8" THEN t.harga8
    WHEN m.bulan="9" THEN t.harga9
    WHEN m.bulan="10" THEN t.harga10
    WHEN m.bulan="11" THEN t.harga11
    WHEN m.bulan="12" THEN t.harga12
    END)) AS jumlah,
    IFNULL(m.qty,0)*IFNULL(t.berat,0) AS berat,
				0.0000 AS realisasi_penjualan_m1, 
				0.0000 AS realisasi_penjualan_m2, 
				0.0000 AS realisasi_penjualan_m3, 
				0.0000 AS sni_realisasi_penjualan,
				0.0000 AS realisasi_penjualan65_m1, 
				0.0000 AS realisasi_penjualan65_m2, 
				0.0000 AS realisasi_penjualan65_m3, 
				0.0000 AS sni_realisasi_penjualan65,
				0.0000 AS penjualan_m1, 0.0000 AS penjualan_m2, 0.0000 AS penjualan_m3, 0.0000 AS sni_penjualan,
				0.0000 AS penjualan65_m1, 0.0000 AS penjualan65_m2, 0.0000 AS penjualan65_m3, 0.0000 AS sni_penjualan65   
				FROM tb_m_targetjual_item m
					LEFT JOIN tb_m_targetjual t ON t.tahun=m.tahun AND t.kategori=m.kategori AND t.kelompok=m.kelompok 
			    WHERE m.jenis="F" AND m.tahun=@tahun AND m.bulan=@bulan AND m.kode_item IS NOT NULL AND m.kode_sales LIKE @kode_sales      
			    -- GROUP BY e.kode_sales, CAST(IFNULL(j.produk,@defproduk) AS CHAR(10))
		)a 
		LEFT JOIN (
			SELECT a.* 
				FROM tb_d_sales_spv a 
			    WHERE a.tipe = 'IN'
				  AND (SELECT MAX(tgl_inout) AS tglin 
					      FROM tb_d_sales_spv 
					   WHERE tipe = 'IN' AND status = 'Y'
					   GROUP BY tipe
				      ) = a.tgl_inout
				  AND a.status = 'Y'
			    GROUP BY a.tipe		    
		)b ON b.kode_salesman = a.kode_sales
		LEFT JOIN (
			SELECT a.*, b.jabatan 
			       FROM tb_d_sales a
				     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
				WHERE b.jabatan <> 'Telesales'
		)c ON c.kode_salesman = a.kode_sales
)
# ================ End Target Penjualan =================
UNION ALL
# ================ Pencapaian Penjualan =================
-- Tanggal Pencairan <= Tanggal Cut Off
(
SELECT a.sales_spv, a.kode_penjual AS kode_sales, '' AS produk, '2' AS jenis, 
       a.kode_fj AS kode_dokumen, a.no_fj AS no_dokumen, -- a.tgl_fj AS tgl_dokumen, perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj AS tgl_dokumen,
       a.tgl_ppi, a.umur, 
       a.jumlah, 
       0.0000 AS berat,
       a.realisasi_penjualan_m1, a.realisasi_penjualan_m2, a.realisasi_penjualan_m3, a.sni_realisasi_penjualan,
       a.realisasi_penjualan65_m1, a.realisasi_penjualan65_m2, a.realisasi_penjualan65_m3, a.sni_realisasi_penjualan65,
       0.0000 AS penjualan_m1, 0.0000 AS penjualan_m2, 0.0000 AS penjualan_m3, 0.0000 AS sni_penjualan,
	0.0000 AS penjualan65_m1, 0.0000 AS penjualan65_m2, 0.0000 AS penjualan65_m3, 0.0000 AS sni_penjualan65   
	FROM (
		(
		SELECT DISTINCT /*IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_fj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
					  ),'-'
				       ) AS sales_spv, perubahan dari tgl_fj ke tgl_trxfj */
			IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_trxfj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
					  ),'-'
				       ) AS sales_spv,
		       a.kode_penjual,	       
		       -- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk, 
		       a.no_fj, a.kode_fj, -- a.tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
		       a.tgl_trxfj,
		       a.tgl_ppi, a.umur, a.jumlah,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m1,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m2,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m3,
		       0 AS sni_realisasi_penjualan,
		       -- (IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk, @defproduk)='BESI',IFNULL(a.under65,0),0)) AS sni_realisasi_penjualan,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m1,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m2,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m3,
		       0 AS sni_realisasi_penjualan65
		       -- (IF(IFNULL(a.over65,0) > 0,IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk,@defproduk)='BESI',IFNULL(a.over65,0),0),0)) AS sni_realisasi_penjualan65
		       FROM (
				SELECT mf.kode_cust, mf.kode_penjual, a.kode_fj, mf.no_fj AS no_fj, -- mf.tgl_fj AS tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
					mf.tgl_trxfj AS tgl_trxfj, 
					a.tanggal AS tgl_ppi, 
					/*DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) <= @od_hari, IFNULL(a.bayar,0), 0) AS under65,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) > @od_hari, IFNULL(a.bayar,0), 0) AS over65 perubahan dari tgl_fj ke tgl_trxfj */
					DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					/*IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) <= DATEDIFF(DATE(@tgl_awal1),DATE(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + 5 DAY))), IFNULL(a.bayar,0), 0) AS under65,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) > DATEDIFF(DATE(@tgl_awal1),DATE(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + 5 DAY))), IFNULL(a.bayar,0), 0) AS over65*/
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) >= a.tanggal, IFNULL(a.bayar,0), 0) AS under65,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) < a.tanggal, IFNULL(a.bayar,0), 0) AS over65			   
					FROM (       
						(
							SELECT d.kode_fj, (b.tgl_dokumen) AS tanggal, a.bayar_mu AS bayar -- tanggal sebeleumnya adalah tgl_ttp, diganti menjadi tanggal dokumen
								FROM tb_d_penerimaan a
									LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
									LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
							   WHERE (b.tgl_dokumen BETWEEN @tgl_awal AND @tgl_ppi) AND d.kode_penjual LIKE @kode_sales -- Perubahan
								 AND (IFNULL(b.kosong, "") = "") 
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)
						UNION ALL
						(
							SELECT d.kode_fj, (b.tgl_pengakuan) AS tanggal, a.bayar_mu AS bayar
								FROM tb_d_penerimaan a
									LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
									LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
							   WHERE (b.tgl_pengakuan BETWEEN @tgl_awal AND @tgl_ppi) AND d.kode_penjual LIKE @kode_sales -- Perubahan
								 AND (b.kosong = "C")
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)
						UNION ALL
						(
							SELECT a.kode_fj, (a.tgl_mk) AS tanggal, a.netto_mu bayar
								FROM tb_m_mk a 
									LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj 
							   WHERE (a.tgl_mk BETWEEN @tgl_awal AND @tgl_ppi) AND a.kode_sales LIKE @kode_sales
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)     
					    ) a  
						LEFT JOIN tb_m_fj mf ON mf.kode_fj = a.kode_fj
						LEFT JOIN tb_m_termin t ON t.kode_termin=mf.kode_termin
			    )a
				LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
				LEFT JOIN tb_d_fj d ON d.kode_fj = a.kode_fj
				LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
				-- LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10
				LEFT JOIN (
					SELECT a.* 
						FROM tb_d_sales_spv a 
					   WHERE a.tipe = 'IN'
						AND ( SELECT MAX(tgl_inout) AS tglin 
							     FROM tb_d_sales_spv 
							  WHERE tipe = 'IN' AND status = 'Y'
							  GROUP BY tipe
						    ) = a.tgl_inout
						AND a.status = 'Y'
					   GROUP BY a.tipe		    
				)bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN (
				      SELECT a.*, b.jabatan 
					     FROM tb_d_sales a
						  LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
					 WHERE b.jabatan <> 'Telesales'
				)cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN (
				    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
				) hp ON hp.kode_cust = a.kode_cust
		      WHERE -- a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir perubahan dari tgl_fj ke tgl_trxfj
			    a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
		            AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
		            AND LOWER(c.tipe) <> 'cabang'
		            AND i.tipe='Persediaan'
		      GROUP BY a.no_fj, a.jumlah, a.tgl_ppi ASC
		)
		UNION ALL
		(
		SELECT IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(m.tgl_mk, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
				 ),'-'
			      ) AS sales_spv,
			m.kode_sales AS kode_penjual,
			-- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk,
			m.kode_mk AS kode_fj, m.no_mk AS no_fj, m.tgl_mk AS tgl_trxfj, 
			'' tgl_ppi, '' AS umur, (IFNULL(m.netto_mu,0))*-1 AS jumlah,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m1,
		        (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m2,
		        (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m3,
		        0.0000 AS sni,
			0 AS realisasi_penjualan65_m1,
			0 AS realisasi_penjualan65_m2,
			0 AS realisasi_penjualan65_m3, -- select * from tb_m_mk 
			0.0000 AS sisa_sni
			FROM tb_d_mk d
				LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
				LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
				LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
				LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
				-- LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10 
				LEFT JOIN (
					SELECT a.* 
						FROM tb_d_sales_spv a 
					    WHERE a.tipe = 'IN'
						  AND ( SELECT MAX(tgl_inout) AS tglin 
								FROM tb_d_sales_spv 
							    WHERE tipe = 'IN' AND status = 'Y'
							    GROUP BY tipe
						       ) = a.tgl_inout
						  AND a.status = 'Y'
					    GROUP BY a.tipe		    
				)bb ON bb.kode_salesman = m.kode_sales
				LEFT JOIN (
					SELECT a.*, b.jabatan 
						FROM tb_d_sales a
							LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
						WHERE b.jabatan <> 'Telesales'
				)cc ON cc.kode_salesman = m.kode_sales
				LEFT JOIN (
				    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
				) hp ON hp.kode_cust = m.kode_cust  
			WHERE m.tgl_mk BETWEEN @tgl_awal AND @tgl_akhir
			      AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
			      AND LOWER(c.tipe) <> 'cabang'
			      AND i.tipe='Persediaan'
			-- GROUP BY m.kode_sales, CAST(IFNULL(j.produk,@defproduk) AS CHAR(10))
		)
	     )a

)
# ================ End Pencapaian Penjualan ================ 
UNION ALL
# ================ Data Penjualan Yang Belum Terealisasi ================ 
(
SELECT a.sales_spv, a.kode_penjual AS kode_sales, '' AS produk, '3' AS jenis, 
       a.kode_fj AS kode_dokumen, a.no_fj AS no_dokumen, -- a.tgl_fj AS tgl_dokumen, perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj AS tgl_dokumen,
       a.tgl_ppi, a.umur, 
       a.jumlah, 
       b.berat AS berat, 
       0.0000 AS realisasi_penjualan_m1, 
       0.0000 AS realisasi_penjualan_m2, 
       0.0000 AS realisasi_penjualan_m3, 
       0.0000 AS sni_realisasi_penjualan,
       0.0000 AS realisasi_penjualan65_m1, 
       0.0000 AS realisasi_penjualan65_m2, 
       0.0000 AS realisasi_penjualan65_m3, 
       0.0000 AS sni_realisasi_penjualan65, 
       a.penjualan_m1, a.penjualan_m2, a.penjualan_m3, a.sni_penjualan,
       a.penjualan65_m1, a.penjualan65_m2, a.penjualan65_m3, a.sni_penjualan65 
	FROM (
		SELECT DISTINCT IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_trxfj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
							  ),'-'
				       ) AS sales_spv,
			a.kode_penjual,	       
			-- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk, 
			a.no_fj, a.kode_fj, -- a.tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
			a.tgl_trxfj,
			a.tgl_ppi, a.umur, a.jumlah,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.under65,0),0)) AS penjualan_m1,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.under65,0),0)) AS penjualan_m2,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.under65,0),0)) AS penjualan_m3,
			0 AS sni_penjualan,
			-- (IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk, @defproduk)='BESI',IFNULL(a.under65,0),0)) AS sni_penjualan,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.over65,0),0)) AS penjualan65_m1,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.over65,0),0)) AS penjualan65_m2,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.over65,0),0)) AS penjualan65_m3,
			0 AS sni_penjualan65
			-- (IF(IFNULL(a.over65,0) > 0,IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk,@defproduk)='BESI',IFNULL(a.over65,0),0),0)) AS sni_penjualan65
			FROM (
				SELECT mf.kode_cust, mf.kode_penjual, a.kode_fj, mf.no_fj AS no_fj, -- mf.tgl_fj AS tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
					mf.tgl_trxfj AS tgl_trxfj, 
					a.tanggal AS tgl_ppi, 
					DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) >= a.tanggal, IFNULL(a.bayar,0), 0) AS under65,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) < a.tanggal, IFNULL(a.bayar,0), 0) AS over65			   
					FROM (       
						SELECT a.kode_fj, (a.tgl_trxfj) AS tanggal, a.netto_mu AS bayar -- tanggal sebeleumnya adalah tgl_ttp, diganti menjadi tanggal dokumen
							FROM tb_m_fj a
						   WHERE (a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
							 # AND a.lunas_mu = 0     
					) a  
					LEFT JOIN tb_m_fj mf ON mf.kode_fj = a.kode_fj
					LEFT JOIN tb_m_termin t ON t.kode_termin=mf.kode_termin
			)a
			LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
			LEFT JOIN tb_d_fj d ON d.kode_fj = a.kode_fj
			LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
			LEFT JOIN (
			    SELECT a.* 
				   FROM tb_d_sales_spv a 
				WHERE a.tipe = 'IN'
				      AND ( SELECT MAX(tgl_inout) AS tglin 
						   FROM tb_d_sales_spv 
						WHERE tipe = 'IN' AND status = 'Y'
						GROUP BY tipe
				      ) = a.tgl_inout
				      AND a.status = 'Y'
				GROUP BY a.tipe		    
			)bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN (
			    SELECT a.*, b.jabatan 
				   FROM tb_d_sales a
					LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
				WHERE b.jabatan <> 'Telesales'
			)cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN (
			    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
			) hp ON hp.kode_cust = a.kode_cust
		WHERE a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
		      AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
		      AND LOWER(c.tipe) <> 'cabang'
		      AND i.tipe='Persediaan'
		GROUP BY a.no_fj, a.jumlah, a.tgl_ppi ASC
	)a
	LEFT JOIN (
	  SELECT d.kode_fj,
            SUM(CAST(
              
              #====== Ini yg musti diupdate untuk kembalikan kondisi januari 2023
              #====== bisa dikembalikan ke kondisi normal apabila sdh bulan 7-2023 keatas
              #IF(DATE_FORMAT(@tgl_awal,'%Y%m') < '202304',
              #IF(IFNULL(ic.tebal,0)>0 AND IFNULL(ic.panjang,0)>0, 
              #IFNULL(ic.tebal,0)*IFNULL(ic.tebal,0)*0.006165*IFNULL(ic.panjang,0),IFNULL(ic.berat,0))*d.qty_std,
              udf_berat_item(d.kode_item,0)*d.qty_std
              #)
              #==================================================================

            AS DECIMAL(16,2))) AS berat
          FROM tb_d_fj d
          LEFT JOIN tb_m_fj dm ON dm.kode_fj=d.kode_fj
          LEFT JOIN tb_m_sales ds ON ds.kode_sales = dm.kode_penjual
          LEFT JOIN tb_m_cust dc ON dc.kode_cust = dm.kode_cust
          
          #====== Ini yg musti diupdate untuk kembalikan kondisi januari 2023
          #====== bisa dikembalikan ke kondisi normal apabila sdh bulan 7-2023 keatas
          LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
          #LEFT JOIN tb_m_item_copy ic ON ic.kode_item=d.kode_item
          #==================================================================

          WHERE dm.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
	    AND ds.jabatan='Salesman' AND ds.kode_sales LIKE @kode_sales
	    AND LOWER(dc.tipe) <> 'cabang'
	    AND i.tipe='Persediaan'                          
          GROUP BY d.kode_fj 			  
	) b ON b.kode_fj=a.kode_fj 
)
# ================ End Data Penjualan Yang Belum Terealisasi ================

)a
)a
	LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	LEFT JOIN tb_m_sales spv ON spv.kode_sales = a.sales_spv
)a GROUP BY a.produk, a.sales_spv
)a
-- END
  `;
  return dbEnt.query(selectSql);
};
const DataFaquInsentifKunjung = async (
  dbEnt,
  Bulan,
  Tahun,
  KodeSales,
  TargetCall,
  MinCall,
  BonusCall,
  TargetEfektif,
  MinEfektif,
  BonusEfektif,
) => {
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const bulan = `SET @bulan=:bulan;`;
  const tahun = `SET @tahun=:tahun;`;
  const kode_sales = `SET @kode_sales= :KodeSales;`;
  const targetcall = `SET @targetcall=:targetcall;`;
  const mincall = `SET @mincall=:mincall;`;
  const bonuscall = `SET @bonuscall=:bonuscall;`;
  const targetefektif = `SET @targetefektif=:targetefektif; `;
  const minefektif = `SET @minefektif=:minefektif;`;
  const bonusefektif = `SET @bonusefektif=:bonusefektif;`;
  const tgl_awal = `SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -3 MONTH); `;
  const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_ak3 = `SET @tgl_ak3=ADDDATE(@tgl_awal, INTERVAL -1 SECOND);`;
  const tgl_aw3 = `SET @tgl_aw3=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -1 MONTH), INTERVAL 1 DAY));`;
  const tgl_ak2 = `SET @tgl_ak2=ADDDATE(@tgl_aw3, INTERVAL -1 SECOND);`;
  const tgl_aw2 = `SET @tgl_aw2=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -2 MONTH), INTERVAL 1 DAY));`;
  const tgl_ak1 = `SET @tgl_ak1=ADDDATE(@tgl_aw2, INTERVAL -1 SECOND);`;
  const tgl_aw1 = `SET @tgl_aw1=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -3 MONTH), INTERVAL 1 DAY));`;
  let selectSql = `
        SELECT a.*, a.target AS target_spv, a.kunjung AS kunjung_spv, a.efektif AS efektif_spv, 
       a.minimal AS minimal_spv, a.percall AS percall_spv, a.komisi AS komisi_spv FROM (
SELECT 
    kt.sales_spv, s.kode_sales, 
    IFNULL(@targetcall,0) AS target,  
    SUM(IFNULL(kt.kunjung,0)) AS kunjung, SUM(IFNULL(kt.kunjung,0)) AS efektif, 
    IFNULL(@targetcall,0)*(@mincall/100) AS minimal,
    IFNULL(@bonuscall,0) AS percall,
    CAST(IF(SUM(IFNULL(kt.kunjung,0))>=IFNULL(@targetcall,0)*(@mincall/100), SUM(IFNULL(kt.kunjung,0))*IFNULL(@bonuscall,0),0) 
     AS DECIMAL(18,4)) AS komisi
FROM tb_m_sales s

#============== Rencana Kunjungan Salesman yg dikunjungi ================
LEFT JOIN
  (SELECT a.sales_spv, a.kode_sales, COUNT(a.tanggal) AS hari, SUM(a.kunjung) AS kunjung FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, k.kode_sales,
      a.tanggal,
      SUM(a.kunjung = 'Y') AS kunjung,
      c.kode_area
   FROM
     tb_dsp_rks a
     LEFT JOIN tb_msp_rks k ON k.kode_rks = a.kode_rks
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = k.kode_sales
      /*LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = k.kode_sales*/
      LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
		  AND a.status = 'Y'
		  AND a.kode_salesman LIKE @kode_sales
	    ORDER BY a.tgl_inout DESC LIMIT 1
      )cc ON cc.kode_salesman = k.kode_sales
     WHERE
       a.tanggal BETWEEN @tgl_awal AND @tgl_akhir
       AND a.validasi = 'Y'
       GROUP BY k.kode_sales,c.kode_area
   ) a GROUP BY a.kode_sales,a.kode_area
   ) kt ON (kt.kode_sales=s.kode_sales)

WHERE s.jabatan='Salesman' 
      AND IF(s.aktif='N',IF(DATEDIFF(s.tgl_out, NOW())*-1 <= 90, s.aktif='N', s.aktif='Y'), s.aktif='Y') --  DATEDIFF('2022-01-01', '2022-05-12') 
	-- AND s.aktif='Y' 
      AND s.kode_sales LIKE @kode_sales 
GROUP BY kode_sales

UNION ALL

#==================== Kunjungan pelanggan mendapat order ==================
SELECT 
    ku.sales_spv AS sales_spv,s.kode_sales,
    @targetefektif AS target,   
    SUM(IFNULL(ku.kunjung_ko,0)) AS kunjung, 
    SUM(IFNULL(ku.kunjung_ko,0)) AS efektif, 
    IF(CEIL((SUM(IFNULL(ku.kunjung_k1,0))+SUM(IFNULL(ku.kunjung_k2,0))+SUM(IFNULL(ku.kunjung_k3,0)))/3)
       <IFNULL(@targetefektif,0), IFNULL(@targetefektif,0), 
       CEIL((SUM(IFNULL(ku.kunjung_k1,0))+SUM(IFNULL(ku.kunjung_k2,0))+SUM(IFNULL(ku.kunjung_k3,0)))/3))*(@minefektif/100) AS minimal, 
    IFNULL(@bonusefektif,0) AS percall,
    CAST(IF(SUM(IFNULL(ku.kunjung_ko,0))>=IFNULL(@targetefektif,0)*(@minefektif/100), 
    SUM(IFNULL(ku.kunjung_ko,0))*IFNULL(@bonusefektif,0),0) 
    AS DECIMAL(18,4)) AS komisi

FROM tb_m_sales s

#============== Aktif Outlet Rata-Rata 3 bulan ================
LEFT JOIN (
SELECT * FROM (
  (SELECT a.sales_spv, a.kode_sales, COUNT(a.kode_cust) AS kunjung_k1, a.kunjung_k2, a.kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      c.kode_cust,
      0 AS kunjung_k2,
      0 AS kunjung_k3,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw1 AND @tgl_ak1 -- perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj BETWEEN @tgl_aw1 AND @tgl_ak1
       GROUP BY c.kode_cust
    ) a WHERE total_rp > 5000000
    GROUP BY a.kode_cust
   ) 

UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, COUNT(a.kode_cust) AS kunjung_k2, a.kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      c.kode_cust,
      0 AS kunjung_k3,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_Penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw2 AND @tgl_ak2 -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_aw2 AND @tgl_ak2
       GROUP BY c.kode_cust
    ) a WHERE total_rp > 5000000
    GROUP BY a.kode_cust
   ) 

UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, a.kunjung_k2, COUNT(a.kode_cust) AS kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      0 AS kunjung_k2,
      c.kode_cust,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw3 AND @tgl_ak3 -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_aw3 AND @tgl_ak3
       GROUP BY c.kode_cust
    ) a WHERE total_rp > 5000000
    GROUP BY a.kode_cust
   )
      
#============== Aktif Outlet bulan realisasi ==================
UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, a.kunjung_k2, a.kunjung_k3, COUNT(a.kode_cust) AS kunjung_ko, SUM(a.total_rp) AS total_rp FROM(
SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      0 AS kunjung_k2,
      0 AS kunjung_k3,
      c.kode_cust,
     -- a.no_fj,
     -- a.kode_penjual,
       -- COUNT( DISTINCT c.kode_cust) AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir -- and a.kode_sales = 'SL0000000151'
     GROUP BY c.kode_cust
    ) a WHERE total_rp > 5000000
     GROUP BY  a.kode_cust
    ) 
   )a
 )ku ON (ku.kode_sales=s.kode_sales)     
WHERE s.jabatan='Salesman' 
	AND IF(s.aktif='N',IF(DATEDIFF(s.tgl_out, NOW())*-1 <= 90, s.aktif='N', s.aktif='Y'), s.aktif='Y') --  DATEDIFF('2022-01-01', '2022-05-12') 
	-- AND s.aktif='Y'  
	AND s.kode_sales LIKE @kode_sales
GROUP BY kode_sales
)a
   `;
  await dbEnt.query(Collation_Connection);
  await dbEnt.query(SQL_WARNINGS);
  await dbEnt.query(bulan, {
    replacements: {
      bulan: Bulan,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      tahun: Tahun,
    },
  });
  await dbEnt.query(kode_sales, {
    replacements: {
      KodeSales: KodeSales,
    },
  });
  await dbEnt.query(targetcall, {
    replacements: {
      targetcall: TargetCall,
    },
  });
  await dbEnt.query(mincall, {
    replacements: {
      mincall: MinCall,
    },
  });
  await dbEnt.query(bonuscall, {
    replacements: {
      bonuscall: BonusCall,
    },
  });
  await dbEnt.query(targetefektif, {
    replacements: {
      targetefektif: TargetEfektif,
    },
  });
  await dbEnt.query(minefektif, {
    replacements: {
      minefektif: MinEfektif,
    },
  });
  await dbEnt.query(bonusefektif, {
    replacements: {
      bonusefektif: BonusEfektif,
    },
  });
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tgl_ak3);
  await dbEnt.query(tgl_aw3);
  await dbEnt.query(tgl_ak2);
  await dbEnt.query(tgl_aw2);
  await dbEnt.query(tgl_ak1);
  await dbEnt.query(tgl_aw1);
  return dbEnt.query(selectSql);
};
const DataFaquInsentifKunjungB = async (
  dbEnt,
  Bulan,
  Tahun,
  KodeSales,
  TargetCall,
  MinCall,
  BonusCall,
  TargetEfektif,
  MinEfektif,
  BonusEfektif,
  Entitas,
) => {
  const Collation_Connection = `SET Collation_Connection='latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  const bulan = `SET @bulan=:bulan;`;
  const tahun = `SET @tahun=:tahun;`;
  const kode_sales = `SET @kode_sales= :KodeSales;`;
  const targetcall = `SET @targetcall=:targetcall;`;
  const mincall = `SET @mincall=:mincall;`;
  const bonuscall = `SET @bonuscall=:bonuscall;`;
  const targetefektif = `SET @targetefektif=:targetefektif; `;
  const minefektif = `SET @minefektif=:minefektif;`;
  const bonusefektif = `SET @bonusefektif=:bonusefektif;`;
  const entitas = `SET @entitas=:entitas;`;
  const tgl_awal = `SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -3 MONTH); `;
  const tgl_akhir = `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_ak3 = `SET @tgl_ak3=ADDDATE(@tgl_awal, INTERVAL -1 SECOND);`;
  const tgl_aw3 = `SET @tgl_aw3=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -1 MONTH), INTERVAL 1 DAY));`;
  const tgl_ak2 = `SET @tgl_ak2=ADDDATE(@tgl_aw3, INTERVAL -1 SECOND);`;
  const tgl_aw2 = `SET @tgl_aw2=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -2 MONTH), INTERVAL 1 DAY));`;
  const tgl_ak1 = `SET @tgl_ak1=ADDDATE(@tgl_aw2, INTERVAL -1 SECOND);`;
  const tgl_aw1 = `SET @tgl_aw1=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -3 MONTH), INTERVAL 1 DAY));`;
  let selectSql = `SELECT a.*,@entitas as entitas, a.target AS target_spv, a.kunjung AS kunjung_spv, a.efektif AS efektif_spv, 
       a.minimal AS minimal_spv, a.percall AS percall_spv, a.komisi AS komisi_spv FROM (
SELECT 
    kt.sales_spv, s.kode_sales, 
    IFNULL(@targetcall,0) AS target,  
    SUM(IFNULL(kt.kunjung,0)) AS kunjung, SUM(IFNULL(kt.kunjung,0)) AS efektif, 
    IFNULL(@targetcall,0)*(@mincall/100) AS minimal,
    IFNULL(@bonuscall,0) AS percall,
    CAST(IF(SUM(IFNULL(kt.kunjung,0))>=IFNULL(@targetcall,0)*(@mincall/100), SUM(IFNULL(kt.kunjung,0))*IFNULL(@bonuscall,0),0) 
     AS DECIMAL(18,4)) AS komisi
FROM tb_m_sales s

#============== Rencana Kunjungan Salesman yg dikunjungi ================
LEFT JOIN
  (SELECT a.sales_spv, a.kode_sales, COUNT(a.tanggal) AS hari, SUM(a.kunjung) AS kunjung FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, k.kode_sales,
      a.tanggal,
      SUM(a.kunjung = 'Y') AS kunjung,
      c.kode_area
   FROM
     tb_dsp_rks a
     LEFT JOIN tb_msp_rks k ON k.kode_rks = a.kode_rks
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = k.kode_sales
      /*LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = k.kode_sales*/
      LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
		  AND a.status = 'Y'
		  AND a.kode_salesman LIKE @kode_sales
	    ORDER BY a.tgl_inout DESC LIMIT 1
      )cc ON cc.kode_salesman = k.kode_sales
     WHERE
       a.tanggal BETWEEN @tgl_awal AND @tgl_akhir
       AND a.validasi = 'Y'
       GROUP BY k.kode_sales,c.kode_area
   ) a GROUP BY a.kode_sales,a.kode_area
   ) kt ON (kt.kode_sales=s.kode_sales)

WHERE s.jabatan='Salesman' 
      AND IF(s.aktif='N',IF(DATEDIFF(s.tgl_out, NOW())*-1 <= 90, s.aktif='N', s.aktif='Y'), s.aktif='Y') --  DATEDIFF('2022-01-01', '2022-05-12') 
	-- AND s.aktif='Y' 
      AND s.kode_sales LIKE @kode_sales 
GROUP BY kode_sales

UNION ALL

#==================== Kunjungan pelanggan mendapat order ==================
SELECT 
    ku.sales_spv AS sales_spv,s.kode_sales,
    @targetefektif AS target,   
    SUM(IFNULL(ku.kunjung_ko,0)) AS kunjung, 
    SUM(IFNULL(ku.kunjung_ko,0)) AS efektif, 
    IF(CEIL((SUM(IFNULL(ku.kunjung_k1,0))+SUM(IFNULL(ku.kunjung_k2,0))+SUM(IFNULL(ku.kunjung_k3,0)))/3)
       <IFNULL(@targetefektif,0), IFNULL(@targetefektif,0), 
       CEIL((SUM(IFNULL(ku.kunjung_k1,0))+SUM(IFNULL(ku.kunjung_k2,0))+SUM(IFNULL(ku.kunjung_k3,0)))/3))*(@minefektif/100) AS minimal, 
    IFNULL(@bonusefektif,0) AS percall,
    CAST(IF(SUM(IFNULL(ku.kunjung_ko,0))>=IFNULL(@targetefektif,0)*(@minefektif/100), 
    SUM(IFNULL(ku.kunjung_ko,0))*IFNULL(@bonusefektif,0),0) 
    AS DECIMAL(18,4)) AS komisi

FROM tb_m_sales s

#============== Aktif Outlet Rata-Rata 3 bulan ================
LEFT JOIN (
SELECT * FROM (
  (SELECT a.sales_spv, a.kode_sales, COUNT(a.kode_cust) AS kunjung_k1, a.kunjung_k2, a.kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      c.kode_cust,
      0 AS kunjung_k2,
      0 AS kunjung_k3,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw1 AND @tgl_ak1 -- perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj BETWEEN @tgl_aw1 AND @tgl_ak1 AND a.kode_penjual LIKE @kode_sales
       GROUP BY c.kode_cust
    ) a WHERE total_rp >= 5000000
    GROUP BY a.kode_cust
   ) 

UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, COUNT(a.kode_cust) AS kunjung_k2, a.kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      c.kode_cust,
      0 AS kunjung_k3,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_Penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw2 AND @tgl_ak2 -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_aw2 AND @tgl_ak2 AND a.kode_penjual LIKE @kode_sales
       GROUP BY c.kode_cust
    ) a WHERE total_rp >= 5000000
    GROUP BY a.kode_cust
   ) 

UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, a.kunjung_k2, COUNT(a.kode_cust) AS kunjung_k3, a.kunjung_ko, SUM(a.total_rp) AS total_rp FROM (SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      0 AS kunjung_k2,
      c.kode_cust,
      0 AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_aw3 AND @tgl_ak3 -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_aw3 AND @tgl_ak3 AND a.kode_penjual LIKE @kode_sales
       GROUP BY c.kode_cust
    ) a WHERE total_rp >= 5000000
    GROUP BY a.kode_cust
   )
      
#============== Aktif Outlet bulan realisasi ==================
UNION ALL
  (SELECT a.sales_spv, a.kode_sales, a.kunjung_k1, a.kunjung_k2, a.kunjung_k3, COUNT(a.kode_cust) AS kunjung_ko, SUM(a.total_rp) AS total_rp FROM(
SELECT
      DISTINCT IFNULL(cc.kode_sales,'-') AS sales_spv, a.kode_penjual AS kode_sales,-- a.kode_sales, 
      0 AS kunjung_k1,
      0 AS kunjung_k2,
      0 AS kunjung_k3,
      c.kode_cust,
     -- a.no_fj,
     -- a.kode_penjual,
       -- COUNT( DISTINCT c.kode_cust) AS kunjung_ko,
      SUM(a.total_rp) AS total_rp
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     LEFT JOIN (
	SELECT a.* 
		FROM tb_d_sales_spv a 
	    WHERE a.tipe = 'IN'
	          AND ( SELECT MAX(tgl_inout) AS tglin 
			       FROM tb_d_sales_spv 
			    WHERE tipe = 'IN' AND status = 'Y'
			    GROUP BY tipe
		       ) = a.tgl_inout
		  AND a.status = 'Y'
	    GROUP BY a.tipe		    
      )bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
      LEFT JOIN (
	 SELECT a.*, b.jabatan 
		FROM tb_d_sales a
		     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	    WHERE b.jabatan <> 'Telesales'
      )cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
     WHERE
       #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir -- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir AND a.kode_penjual LIKE @kode_sales -- and a.kode_sales = 'SL0000000151'
     GROUP BY c.kode_cust
    ) a WHERE total_rp >= 5000000
     GROUP BY  a.kode_cust
    ) 
   )a
 )ku ON (ku.kode_sales=s.kode_sales)     
WHERE s.jabatan='Salesman' 
	AND IF(s.aktif='N',IF(DATEDIFF(s.tgl_out, NOW())*-1 <= 90, s.aktif='N', s.aktif='Y'), s.aktif='Y') --  DATEDIFF('2022-01-01', '2022-05-12') 
	-- AND s.aktif='Y'  
	AND s.kode_sales LIKE @kode_sales
GROUP BY kode_sales
)a`;
  await dbEnt.query(Collation_Connection);
  await dbEnt.query(SQL_WARNINGS);
  await dbEnt.query(bulan, {
    replacements: {
      bulan: Bulan,
    },
  });
  await dbEnt.query(tahun, {
    replacements: {
      tahun: Tahun,
    },
  });
  await dbEnt.query(kode_sales, {
    replacements: {
      KodeSales: KodeSales,
    },
  });
  await dbEnt.query(targetcall, {
    replacements: {
      targetcall: TargetCall,
    },
  });
  await dbEnt.query(mincall, {
    replacements: {
      mincall: MinCall,
    },
  });
  await dbEnt.query(bonuscall, {
    replacements: {
      bonuscall: BonusCall,
    },
  });
  await dbEnt.query(targetefektif, {
    replacements: {
      targetefektif: TargetEfektif,
    },
  });
  await dbEnt.query(minefektif, {
    replacements: {
      minefektif: MinEfektif,
    },
  });
  await dbEnt.query(bonusefektif, {
    replacements: {
      bonusefektif: BonusEfektif,
    },
  });
  await dbEnt.query(entitas, {
    replacements: {
      entitas: Entitas,
    },
  });
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(tgl_ak3);
  await dbEnt.query(tgl_aw3);
  await dbEnt.query(tgl_ak2);
  await dbEnt.query(tgl_aw2);
  await dbEnt.query(tgl_ak1);
  await dbEnt.query(tgl_aw1);
  return dbEnt.query(selectSql);
};
const DataFaquInsentifTagih = async (
  dbEnt,
  Entitas,
  Bulan,
  Tahun,
  KodeSales,
  MinBonus1,
  Bonus1,
  MinBonus2,
  Bonus2,
  TargetTagih,
  TargetOD,
  BonusTagih,
  iHari,
) => {
  const Collation_Connection = `SET Collation_Connection = 'latin1_general_ci';`;
  const SQL_WARNINGS = `SET SQL_WARNINGS=0;`;
  await dbEnt.query(Collation_Connection);
  await dbEnt.query(SQL_WARNINGS);
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: Bulan,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: Tahun,
    },
  });
  await dbEnt.query(`SET @kode_sales=:kode_sales;`, {
    replacements: {
      kode_sales: KodeSales,
    },
  });
  await dbEnt.query(`SET @minbonus1=:minbonus1;`, {
    replacements: {
      minbonus1: MinBonus1,
    },
  });
  await dbEnt.query(`SET @bonus1=:bonus1;`, {
    replacements: {
      bonus1: Bonus1,
    },
  });
  await dbEnt.query(`SET @minbonus2=:minbonus2;`, {
    replacements: {
      minbonus2: MinBonus2,
    },
  });
  await dbEnt.query(`SET @bonus2=:bonus2;`, {
    replacements: {
      bonus2: Bonus2,
    },
  });
  await dbEnt.query(`SET @targettagih=:targettagih;`, {
    replacements: {
      targettagih: TargetTagih,
    },
  });
  await dbEnt.query(`SET @targetod=:targetod;`, {
    replacements: {
      targetod: TargetOD,
    },
  });
  await dbEnt.query(`SET @bonustagih=:bonustagih;`, {
    replacements: {
      bonustagih: BonusTagih,
    },
  });
  await dbEnt.query(`SET @od_hari=:od_hari;`, {
    replacements: {
      od_hari: iHari,
    },
  });
  await dbEnt.query(`SET @entitas= :entitas;`, {
    replacements: {
      entitas: Entitas,
    },
  });

  const tgl_awal = `SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -1 MONTH); `;
  const tgl_jalan = `SET @tgl_jalan=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_akhir = `SET @tgl_akhir = CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY)),' 23:59:59');`;
  const jt_tempo = `SET @jt_tempo = CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_aw = `SET @tgl_aw=DATE(ADDDATE(@jt_tempo, INTERVAL 1 DAY));`;
  const tgl_kurang = `SET @tgl_kurang= CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY)),' 23:59:59');`;
  const tgl_tagih = `SET @tgl_tagih=DATE(ADDDATE(@tgl_aw, INTERVAL -1 MONTH));`;
  const tgl_ak = `SET @tgl_ak=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`;
  const tgl_od = `SET @tgl_od=CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY)),' 23:59:59');`;
  const selectSql = `SELECT @entitas as entitas,a.*,
      CAST(IF(persen>=@targettagih, bonus, 0) AS DECIMAL(18,4)) AS komisi
FROM
(
SELECT  aktif,kode_sales,piutang1, piutang2, piutang3, piutang4, piutang5, piutang6, target, realisasi1, realisasi2, realisasi3, realisasi4, realisasi5, realisasi6, realisasi, bonus,
realisasi7, realisasi8, realisasi9, realisasi10, realisasi11,realisasi12, realisasi13, realisasi14, (piutang6 - (realisasi13+realisasi14)) AS sisa_cbd, realisasi_od, bonus_od,
	CAST( CASE WHEN target=0 AND realisasi >0 THEN 100
		   ELSE  persen END AS DECIMAL(18,4)) AS persen ,
	CAST( CASE WHEN target=0 AND realisasi >0 THEN 100
		   ELSE  persen_od END AS DECIMAL(18,4)) AS persen_od
FROM
(
SELECT
  s.kode_sales, IF(s.aktif='N','Tidak Aktif','Aktif') AS aktif, 

  # Sisa Piutang > @od_hari Hari 
  SUM(IFNULL(tta.target_all1,0)) AS piutang1,
  # Sisa Piutang <= @od_hari Hari
  SUM(IFNULL(tta.target_all2,0)) AS piutang2, 
  # Sisa Piutang Bulan Berjalan
  SUM(IFNULL(ttb.target_all3,0)) AS piutang3,
  # Sisa Piutang Limpahan Kode Sales Aktif
  SUM(IFNULL(ttl.target_all4,0)) AS piutang4,
  # Sisa Piutang Limpahan Kode Sales Tidak Aktif
  SUM(IFNULL(tt2.target_all5,0)) AS piutang5,
  SUM(IFNULL(ttc.target_all6,0)) AS piutang6,     
  # Total Target Tagihan 
  IF(SUM(IFNULL(tta.target_all1,0)) = 0 AND SUM(IFNULL(tta.target_all2,0)) = 0 AND SUM(IFNULL(tta.target_all1,0))=0, 0, 
  SUM(IFNULL(tta.target_all1,0)) +
  SUM(IFNULL(tta.target_all2,0)) +
  SUM(IFNULL(ttb.target_all3,0)) +
  SUM(IFNULL(ttl.target_all4,0)) +
  SUM(IFNULL(tt2.target_all5,0)) +
  SUM(IFNULL(ttc.target_all6,0)) ) AS target,    
  # Realisasi Hasil Tagihan > @od_hari Hari
  SUM(IFNULL(rt.total_realisasi1,0)) AS realisasi1,
  # Realisasi Hasil Tagihan <= @od_hari Hari
  SUM(IFNULL(rt.total_realisasi2,0)) AS realisasi2,
  # # Realisasi Piutang Bulan Berjalan
  SUM(IFNULL(rt.total_realisasi3,0)) AS realisasi3,
  # Realisasi Faktur kurang dari Jatuh tempo
  SUM(IFNULL(rt.total_realisasi4,0)) AS realisasi4, 
  # Realisasi Limpahan Kode Sales Status Aktif
  SUM(IFNULL(rt.total_realisasi5,0)) AS realisasi5,
  # Realisasi Limpahan Kode Sales Status Tidak Aktif
  SUM(IFNULL(rt.total_realisasi6,0)) AS realisasi6,
  SUM(IFNULL(re.total_realisasi13,0)) AS realisasi13,
  # Total Realisasi Hasil Tagihan
  #deden 
  #SUM(IFNULL(rt.total_realisasi,0)) AS realisasi, 
  SUM(IFNULL(rt.total_realisasi2,0)+IFNULL(rt.total_realisasi3,0)+IFNULL(rt.total_realisasi5,0)+IFNULL(re.total_realisasi13,0)) AS realisasi,
  # Prosentase pencapaian realisasi hasil tagihan
  #deden
  #CAST(IFNULL(SUM(IFNULL(rt.total_realisasi,0)) / 
  #    (
  #     SUM(IFNULL(tta.target_all1,0)) +
  #     SUM(IFNULL(tta.target_all2,0)) +
  #     SUM(IFNULL(ttb.target_all3,0)) +
  #     SUM(IFNULL(ttl.target_all4,0)) 
  #      ) * 100, 0) 
  #   AS DECIMAL(18,4)) AS persen,
  
  
   CAST(IFNULL(
      (
       #SUM(IFNULL(rt.total_realisasi1,0)) +
       SUM(IFNULL(rt.total_realisasi2,0)) +
       SUM(IFNULL(rt.total_realisasi3,0)) +
       SUM(IFNULL(rt.total_realisasi5,0)) +
       SUM(IFNULL(rt.total_realisasi6,0)) +
       SUM(IFNULL(rt.total_realisasi4,0)) +
       SUM(IFNULL(rr.total_realisasi7,0)) +
       SUM(IFNULL(rr.total_realisasi8,0)) +
       SUM(IFNULL(rr.total_realisasi9,0)) +
       SUM(IFNULL(rr.total_realisasi11,0)) +
       SUM(IFNULL(rr.total_realisasi12,0)) +
       SUM(IFNULL(re.total_realisasi13,0)) + 
       SUM(IFNULL(rw.total_realisasi14,0))
        ) / 
      (
       SUM(IFNULL(tta.target_all1,0)) +
       SUM(IFNULL(tta.target_all2,0)) + 
       SUM(IFNULL(ttb.target_all3,0)) # +
       # SUM(IFNULL(ttc.target_all6,0)) 
       )* 100, 0) 
     AS DECIMAL(18,4)) AS persen,
         
  # Bonus Tagihan 
  #deden    
  #CAST(SUM(IFNULL(rt.total_realisasi2,0)+IFNULL(rt.total_realisasi4,0)+IFNULL(rt.total_realisasi5,0))*@bonustagih/100
  CAST(SUM(IFNULL(rt.total_realisasi2,0)+IFNULL(rt.total_realisasi3,0)+IFNULL(rt.total_realisasi5,0)+IFNULL(rt.total_realisasi4,0)+IFNULL(re.total_realisasi13,0))*@bonustagih/100   
     AS DECIMAL(18,4)) AS bonus ,
     
  # Realisasi Hasil Tagihan > @od_hari Hari
  SUM(IFNULL(rr.total_realisasi7,0)) AS realisasi7,
  # Realisasi Hasil Tagihan <= @od_hari Hari
  SUM(IFNULL(rr.total_realisasi8,0)) AS realisasi8,
  # Realisasi Piutang Bulan Berjalan
  SUM(IFNULL(rr.total_realisasi9,0)) AS realisasi9, 
  # Realisasi Faktur kurang dari Jatuh tempo
  SUM(IFNULL(rr.total_realisasi10,0)) AS realisasi10, 
  # Realisasi Limpahan Kode Sales Status Aktif
  SUM(IFNULL(rr.total_realisasi11,0)) AS realisasi11,
  # Realisasi Limpahan Kode Sales Status Tidak Aktif
  SUM(IFNULL(rr.total_realisasi12,0)) AS realisasi12,
  SUM(IFNULL(rw.total_realisasi14,0)) AS realisasi14,
  # Total Realisasi Hasil Tagihan
  SUM(IFNULL(rr.total_realisasi,0))+SUM(IFNULL(rw.total_realisasi,0)) AS realisasi_od,
  #deden   
  # Prosentase pencapaian realisasi hasil tagihan
  #CAST(IFNULL(SUM(IFNULL(rr.total_realisasi,0)) / 
  #    (
  #     SUM(IFNULL(tta.target_all1,0)) +
  #     SUM(IFNULL(tta.target_all2,0)) +
  #     SUM(IFNULL(ttb.target_all3,0)) #+
  #     #SUM(IFNULL(ttl.target_all4,0)) 
  #      ) * 100, 0) 
  #   AS DECIMAL(18,4)) AS persen_od,
    CAST(IFNULL(SUM(IFNULL(rt.total_realisasi,0)) / 
      (
       #SUM(IFNULL(rt.total_realisasi1,0)) +
       SUM(IFNULL(rt.total_realisasi2,0)) +
       SUM(IFNULL(rt.total_realisasi3,0)) +
       SUM(IFNULL(rt.total_realisasi5,0)) +
       SUM(IFNULL(rt.total_realisasi6,0)) +
       SUM(IFNULL(rt.total_realisasi4,0)) +
       SUM(IFNULL(rr.total_realisasi7,0)) +
       SUM(IFNULL(rr.total_realisasi8,0)) +
       SUM(IFNULL(rr.total_realisasi9,0)) +
       SUM(IFNULL(rr.total_realisasi11,0)) +
       SUM(IFNULL(rr.total_realisasi12,0)) +
       SUM(IFNULL(re.total_realisasi13,0)) + 
       SUM(IFNULL(rw.total_realisasi14,0))
        ) * 100, 0) 
     AS DECIMAL(18,4)) AS persen_od,    
  # Bonus Tagihan  
  #deden   
  #CAST(SUM(IFNULL(rr.total_realisasi8,0)+IFNULL(rr.total_realisasi10,0)+IFNULL(rr.total_realisasi11,0))*@bonustagih/100
  #   AS DECIMAL(18,4)) AS bonus_od
   CAST(SUM(IFNULL(rr.total_realisasi8,0)+IFNULL(rr.total_realisasi9,0)+IFNULL(rr.total_realisasi11,0)+IFNULL(rw.total_realisasi14,0))*@bonustagih/100
     AS DECIMAL(18,4)) AS bonus_od       
     
FROM tb_m_sales s 

# =========================================================================================
# Target tagihan dari seluruh piutang OTD => 1 dan 2  =====================================
# =========================================================================================
LEFT JOIN (
SELECT kode_sales, jatuh_tempo, jatuh_tempo2, tempo, (jumlah) AS target_all,
##       SUM(IF(tempo>@od_hari,jumlah,0)) AS target_all1, 
##       SUM(IF(tempo<=@od_hari,jumlah,0)) AS target_all2
       SUM(IF(jatuh_tempo<@tgl_awal,jumlah,0)) AS target_all1, 
       SUM(IF(jatuh_tempo>=@tgl_awal,jumlah,0)) AS target_all2      
FROM 
((
	SELECT 
	  a.kode_sales AS kode_sales, 
	  #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY ) AS jatuh_tempo,
	  #ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + 5 DAY) AS jatuh_tempo2,
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
	  #DATEDIFF(@tgl_kurang,a.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  DATEDIFF(@tgl_kurang,a.tgl_trxfj) AS tempo,
	  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
	  # ============== Memo Kredit =====================
	  IFNULL((SELECT SUM(netto_mu)
		  FROM tb_m_mk  
		  WHERE tgl_mk <= @tgl_kurang AND kode_fj=a.kode_fj 
	  ),0) -
	  # ============== Penerimaan Piutang ==============
	  (IF(
	  IFNULL((
	    SELECT SUM(aa.bayar_mu) 
	    FROM tb_d_penerimaan aa
	    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
	    WHERE aa.kode_fj=a.kode_fj
	      AND bb.tgl_dokumen <= @tgl_kurang 
	      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
	  ),0) >0, 
	  IFNULL((
	    SELECT SUM(aa.bayar_mu) 
	    FROM tb_d_penerimaan aa
	    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
	    WHERE aa.kode_fj=a.kode_fj
	      AND bb.tgl_dokumen <= @tgl_kurang 
	      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
	  ),0),
	  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
	FROM tb_m_fj a
	LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #a.tgl_fj <= @tgl_od  -- perubahan dari tgl_fj ke tgl_trxfj
	      a.tgl_trxfj <= @tgl_od
	      AND t.nama_termin <> 'CBD'
	      AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	  #(a.tgl_fj <= @tgl_od) AND a.kode_sales LIKE @kode_sales 
	 HAVING (jumlah > 0) -- AND (tempo >= 0) 
	) 
UNION ALL 
	(
	SELECT
	  a.kode_sales, a.jatuh_tempo, a.jatuh_tempo2, a.tempo, a.jumlah
	FROM 
	(
	SELECT #ADDDATE(DATE(c.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo,  
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
		
	  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, #c.tgl_fj, -- perubahan dari tgl_fj ke tgl_trxfj
	  c.kode_sales AS kode_sales, c.kode_penjual AS kode_penjual,
	  #DATEDIFF(@tgl_kurang,c.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  DATEDIFF(@tgl_kurang,c.tgl_trxfj) AS tempo,
	  IFNULL(b.bayar_mu,0)  AS jumlah
	FROM 
	tb_m_keuangan a 
	LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
	LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
	LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
	WHERE (a.dokumen="PU") AND (c.tgl_trxfj <= @tgl_od) #(c.tgl_fj <= @tgl_od) -- perubahan dari tgl_fj ke tgl_trxfj
	AND t.nama_termin <> 'CBD'
	  #(c.tgl_fj <= @tgl_od)
	AND 
	(
	a.kosong="B"
	-- OR (a.kosong="T" AND tgl_pengakuan > @tgl_kurang)
	OR (a.kosong="C" AND tgl_pengakuan > @tgl_kurang)
	)
	 AND a.tgl_dokumen <= @tgl_kurang 
	) AS a
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #(a.tgl_fj <= @tgl_akhir) -- perubahan dari tgl_fj ke tgl_trxfj
		(a.tgl_trxfj <= @tgl_akhir)
		AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	HAVING (jumlah > 0) -- AND (tempo >= 0)  
	
)) a WHERE a.jatuh_tempo <= @jt_tempo 
 GROUP BY kode_sales
) tta ON (tta.kode_sales=s.kode_sales)  
## ==========================DONE===================================

## =====================================================================
# Target tagihan Piutang Dari Bulan Berjalan Untuk CBD   ===============
## =====================================================================
LEFT JOIN (
SELECT kode_sales, jatuh_tempo, tempo,SUM(IF(jatuh_tempo>=@tgl_awal AND jatuh_tempo <= @tgl_jalan,jumlah,0)) AS target_all3
FROM (
(
SELECT 
	  a.tgl_trxfj, a.kode_sales AS kode_sales, 
	  #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY ) AS jatuh_tempo,
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
	  #DATEDIFF(@tgl_kurang,a.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  t.tempo AS tempo,
	  (IFNULL(a.netto_mu,0)
          # perubahan bu tesy 14-04-2025
          # ============== Memo Kredit =====================
          - IFNULL(a.uang_muka_mu,0) -   
	    IFNULL((SELECT SUM(netto_mu)
		  FROM tb_m_mk  
		  WHERE tgl_mk <= @tgl_jalan AND kode_fj=a.kode_fj 
	     ),0) 	 
	  # ============== Memo Kredit ===================== 
          ) AS jumlah
	FROM tb_m_fj a
	LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #a.tgl_fj <= @tgl_od  -- perubahan dari tgl_fj ke tgl_trxfj
	      a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan 
	      AND t.nama_termin <> 'CBD'
	      AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	  #(a.tgl_fj <= @tgl_od) AND a.kode_sales LIKE @kode_sales 
	  HAVING (jumlah > 0) 
) 

UNION ALL 

(
SELECT
	  a.tgl_trxfj, a.kode_sales, a.jatuh_tempo, a.jatuh_tempo2, a.tempo, a.jumlah
	FROM 
	(
	SELECT #ADDDATE(DATE(c.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo,  
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
		
	  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, #c.tgl_fj, -- perubahan dari tgl_fj ke tgl_trxfj
	  c.kode_sales AS kode_sales, c.kode_penjual AS kode_penjual,
	  #DATEDIFF(@tgl_kurang,c.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  DATEDIFF(@tgl_kurang,c.tgl_trxfj) AS tempo,
	  IFNULL(b.bayar_mu,0)  AS jumlah
	FROM 
	tb_m_keuangan a 
	LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
	LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
	LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
	WHERE (a.dokumen="PU") AND (c.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan) #(c.tgl_fj <= @tgl_od) -- perubahan dari tgl_fj ke tgl_trxfj
	AND t.nama_termin <> 'CBD'
	  #(c.tgl_fj <= @tgl_od)
	AND 
	(
	a.kosong="B"
	-- OR (a.kosong="T" AND tgl_pengakuan > @tgl_awal AND tgl_pengakuan <= @tgl_jalan)
	OR (a.kosong="C" AND tgl_pengakuan > @tgl_awal AND tgl_pengakuan <= @tgl_jalan)
	)
	 AND a.tgl_dokumen BETWEEN @tgl_awal AND @tgl_jalan
	) AS a
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #(a.tgl_fj <= @tgl_akhir) -- perubahan dari tgl_fj ke tgl_trxfj
		(a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan)
		AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	HAVING (jumlah > 0) 
)) a WHERE a.jatuh_tempo <= @jt_tempo 
  GROUP BY kode_sales
) ttb ON (ttb.kode_sales=s.kode_sales) 

-- =====================================================================
# Target Tagihan Faktur Limpahan Dengan Kode Penjual Masih Aktif  ======
-- =====================================================================
LEFT JOIN (
SELECT a.tgl_trxfj,  a.tgl_limpahan, a.jenis_limpahan,#a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj 
	a.kode_tagih, a.kode_sales, b.aktif AS aktif_sales, a.jatuh_tempo, SUM(IF(IFNULL(a.jenis_limpahan,'') = '0',IFNULL(a.jumlah,0),0))  AS target_all4
FROM 
(
	(
	SELECT 
	  a.no_fj, 
	  a.tgl_trxfj,  a.tgl_limpahan, a.jenis_limpahan, #a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj  
	  a.kode_sales AS kode_tagih,a.kode_penjual AS kode_sales, ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo, #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
	  DATEDIFF(@tgl_kurang,a.tgl_trxfj) AS tempo, #DATEDIFF(@tgl_kurang,a.tgl_fj) AS tempo,-- perubahan dari tgl_fj ke tgl_trxfj 
	  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
	  # ============== Memo Kredit =====================
	  IFNULL((SELECT SUM(netto_mu)
		  FROM tb_m_mk  
		  WHERE tgl_mk <= @tgl_kurang AND kode_fj=a.kode_fj 
	  ),0) -
	  # ============== Penerimaan Piutang ==============
	  (IF(   
	  IFNULL((
	    SELECT SUM(aa.bayar_mu) 
	    FROM tb_d_penerimaan aa
	    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
	    WHERE aa.kode_fj=a.kode_fj
	      AND bb.tgl_dokumen <= @tgl_kurang 
	      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
	  ),0) >0, 
	  IFNULL((
	    SELECT SUM(aa.bayar_mu) 
	    FROM tb_d_penerimaan aa
	    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
	    WHERE aa.kode_fj=a.kode_fj
	      AND bb.tgl_dokumen <= @tgl_kurang 
	      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
	  ),0),
	  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
	FROM tb_m_fj a
	LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE a.tgl_trxfj <= @tgl_od #a.tgl_fj <= @tgl_od-- perubahan dari tgl_fj ke tgl_trxfj
		AND t.nama_termin <> 'CBD'
		AND a.kode_sales LIKE @kode_sales AND a.kode_penjual <> @kode_sales
		OR a.jenis_limpahan = '0'
	  #(a.tgl_fj <= @tgl_od) AND a.kode_sales LIKE @kode_sales 
	HAVING (jumlah > 0) -- AND (tempo >= 0) 
	) 
		  -- select*from tb_m_fj where no_fj ='0113.1301.00143'
UNION ALL 

	(
		SELECT
		  a.no_fj, 
		  a.tgl_trxfj,  a.tgl_limpahan, a.jenis_limpahan, #a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
		  a.kode_tagih,a.kode_sales, a.jatuh_tempo, a.tempo, a.jumlah
		FROM 
		(
		SELECT ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo, 
		  c.jenis_limpahan,#ADDDATE(DATE(c.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
		  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, #c.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
		  c.kode_penjual AS kode_sales, c.kode_sales AS kode_tagih,
		  DATEDIFF(@tgl_kurang,c.tgl_trxfj) AS tempo,  c.tgl_limpahan,  #DATEDIFF(@tgl_kurang,c.tgl_fj) AS tempo,-- perubahan dari tgl_fj ke tgl_trxfj
		  IFNULL(b.bayar_mu,0)  AS jumlah 
		FROM 
		tb_m_keuangan a 
		LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
		LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
		LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
		WHERE (a.dokumen="PU") AND (c.tgl_trxfj <= @tgl_od) #(c.tgl_fj <= @tgl_od)-- perubahan dari tgl_fj ke tgl_trxfj
		  #(c.tgl_fj <= @tgl_od)
		  AND t.nama_termin <> 'CBD'
		AND 
		(
		a.kosong="B"
		-- OR (a.kosong="T" AND tgl_pengakuan > @tgl_kurang)
		OR (a.kosong="C" AND tgl_pengakuan > @tgl_kurang)
		)
		 AND a.tgl_dokumen <= @tgl_kurang 
		) AS a
		LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
		WHERE (a.tgl_trxfj <= @tgl_akhir) #(a.tgl_fj <= @tgl_akhir)-- perubahan dari tgl_fj ke tgl_trxfj
			AND a.kode_tagih LIKE @kode_sales AND a.kode_sales <> @kode_sales
		HAVING (jumlah > 0) -- AND (tempo >= 0)  
	)
) a 
	LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
WHERE a.jatuh_tempo <= @jt_tempo 
      AND a.kode_sales <> @kode_sales 
      AND a.tgl_limpahan <= IFNULL(b.tgl_out,a.tgl_limpahan)
     AND IFNULL(b.tgl_out,'') = ''
 GROUP BY kode_tagih)ttl ON (ttl.kode_tagih = s.kode_sales) 

-- =====================================================================
# Target Tagihan Faktur Limpahan Dengan Kode Penjual Masih Tidak Aktif =
-- =====================================================================
LEFT JOIN (
SELECT a.tgl_trxfj, a.jenis_limpahan, #a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
a.kode_tagih, a.kode_sales, b.aktif AS aktif_sales, a.jatuh_tempo, SUM(IF(IFNULL(a.jenis_limpahan,'') = '1',IFNULL(a.jumlah,0),0)) AS target_all5
FROM ((
SELECT 
  a.tgl_trxfj, a.tgl_limpahan, a.jenis_limpahan,#a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
  a.kode_sales AS kode_tagih,a.kode_penjual AS kode_sales, ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo, #DDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
  DATEDIFF(@tgl_kurang,a.tgl_trxfj) AS tempo, #DATEDIFF(@tgl_kurang,a.tgl_fj) AS tempo,-- perubahan dari tgl_fj ke tgl_trxfj
  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu)
          FROM tb_m_mk  
          WHERE tgl_mk <= @tgl_kurang AND kode_fj=a.kode_fj 
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_kurang 
      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @tgl_kurang 
      AND IF(DATE(@tgl_kurang)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
FROM tb_m_fj a
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
WHERE a.tgl_trxfj <= @tgl_od #a.tgl_fj <= @tgl_od -- perubahan dari tgl_fj ke tgl_trxfj
AND t.nama_termin <> 'CBD'
AND a.kode_sales LIKE @kode_sales AND a.kode_penjual <> @kode_sales OR a.jenis_limpahan ='0'
  #(a.tgl_fj <= @tgl_od) AND a.kode_sales LIKE @kode_sales 
HAVING (jumlah > 0) -- AND (tempo >= 0) 
) 
UNION ALL 
(
SELECT
  a.tgl_trxfj, a.tgl_limpahan,  a.jenis_limpahan, #a.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
  a.kode_tagih,a.kode_sales, a.jatuh_tempo, a.tempo, a.jumlah
FROM 
(
SELECT ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo, #ADDDATE(DATE(c.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, c.jenis_limpahan,#c.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
  c.kode_penjual AS kode_sales, c.kode_sales AS kode_tagih,
  DATEDIFF(@tgl_kurang,c.tgl_trxfj) AS tempo, c.tgl_limpahan, #DATEDIFF(@tgl_kurang,c.tgl_fj) AS tempo,-- perubahan dari tgl_fj ke tgl_trxfj
  IFNULL(b.bayar_mu,0)  AS jumlah
FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
WHERE (a.dokumen="PU") AND (c.tgl_trxfj <= @tgl_od) #(c.tgl_fj <= @tgl_od)-- perubahan dari tgl_fj ke tgl_trxfj
  #(c.tgl_fj <= @tgl_od)
  AND t.nama_termin <> 'CBD'
AND 
(
a.kosong="B"
-- OR (a.kosong="T" AND tgl_pengakuan > @tgl_kurang)
OR (a.kosong="C" AND tgl_pengakuan > @tgl_kurang)
)
 AND a.tgl_dokumen <= @tgl_kurang 
) AS a
LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
WHERE  (a.jenis_limpahan ='1') OR (a.tgl_trxfj <= @tgl_akhir) #(a.tgl_fj <= @tgl_akhir)-- perubahan dari tgl_fj ke tgl_trxfj
	AND a.kode_tagih LIKE @kode_sales AND a.kode_sales <> @kode_sales  
HAVING (jumlah > 0) -- AND (tempo >= 0) 
 
)
) a 
	LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
WHERE a.jatuh_tempo <= @jt_tempo 
      AND a.kode_sales <> @kode_sales 
      -- AND b.aktif = 'N'
      AND IFNULL(b.tgl_out,'') <> ''
            AND a.tgl_limpahan >= IFNULL(b.tgl_out,a.tgl_limpahan)
             -- OR (a.jenis_limpahan ='0')
 GROUP BY kode_tagih
)tt2 ON (tt2.kode_tagih = s.kode_sales)

## =====================================================================
# Target tagihan Piutang Dari Bulan Berjalan Untuk CBD   ===============
## =====================================================================
LEFT JOIN (
SELECT kode_sales, jatuh_tempo, tempo,SUM(IF(jatuh_tempo>=@tgl_awal AND jatuh_tempo <= @tgl_jalan,jumlah,0)) AS target_all6
FROM (
(
SELECT 
	  a.tgl_trxfj, a.kode_sales AS kode_sales, 
	  #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo DAY ) AS jatuh_tempo,
	  ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
	  #DATEDIFF(@tgl_kurang,a.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  t.tempo AS tempo,
	  (IFNULL(a.netto_mu,0)) AS jumlah
	FROM tb_m_fj a
	LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #a.tgl_fj <= @tgl_od  -- perubahan dari tgl_fj ke tgl_trxfj
	      a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan 
	      AND t.nama_termin = 'CBD'
	      AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	  #(a.tgl_fj <= @tgl_od) AND a.kode_sales LIKE @kode_sales 
	  HAVING (jumlah > 0) 
) 

UNION ALL 

(
SELECT
	  a.tgl_trxfj, a.kode_sales, a.jatuh_tempo, a.jatuh_tempo2, a.tempo, a.jumlah
	FROM 
	(
	SELECT #ADDDATE(DATE(c.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo, -- perubahan dari tgl_fj ke tgl_trxfj
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo DAY) AS jatuh_tempo,  
		ADDDATE(DATE(c.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2,
		
	  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, #c.tgl_fj, -- perubahan dari tgl_fj ke tgl_trxfj
	  c.kode_sales AS kode_sales, c.kode_penjual AS kode_penjual,
	  #DATEDIFF(@tgl_kurang,c.tgl_fj) AS tempo, -- perubahan dari tgl_fj ke tgl_trxfj
	  DATEDIFF(@tgl_kurang,c.tgl_trxfj) AS tempo,
	  IFNULL(b.bayar_mu,0)  AS jumlah
	FROM 
	tb_m_keuangan a 
	LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
	LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
	LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
	WHERE (a.dokumen="PU") AND (c.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan) #(c.tgl_fj <= @tgl_od) -- perubahan dari tgl_fj ke tgl_trxfj
	  #(c.tgl_fj <= @tgl_od)
	  AND t.nama_termin <> 'CBD'
	AND 
	(
	a.kosong="B"
	-- OR (a.kosong="T" AND tgl_pengakuan > @tgl_awal AND tgl_pengakuan <= @tgl_jalan)
	OR (a.kosong="C" AND tgl_pengakuan > @tgl_awal AND tgl_pengakuan <= @tgl_jalan)
	)
	 AND a.tgl_dokumen BETWEEN @tgl_awal AND @tgl_jalan
	) AS a
	LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
	WHERE #(a.tgl_fj <= @tgl_akhir) -- perubahan dari tgl_fj ke tgl_trxfj
		(a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_jalan)
		AND a.kode_sales LIKE @kode_sales AND a.kode_penjual LIKE @kode_sales
	HAVING (jumlah > 0) 
)) a WHERE a.jatuh_tempo <= @jt_tempo 
  GROUP BY kode_sales
) ttc ON (ttc.kode_sales=s.kode_sales) 

# =========================================================================================
# Realisasi tagihan periode  untuk tagihan tidak overdue ==============================================================
# =========================================================================================
LEFT JOIN (
SELECT a.jatuh_tempo2, a.jatuh_tempo,a.tgl, a.tempo, a.kode_sales, a.tgl_trxfj,
       SUM(IFNULL(a.bayar, 0)) AS total_realisasi,
       SUM(IF(a.jatuh_tempo<DATE_FORMAT(a.tgl,'%Y-%m-%d') AND a.kode_sales = a.sales_fj,(IFNULL(a.bayar, 0)),0)) AS total_realisasi1, -- POINT A SISA PIUTANG OD
       SUM(IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak AND a.tgl_trxfj <= @tgl_awal AND a.kode_sales = a.sales_fj,(IFNULL(a.bayar, 0)),0)) AS total_realisasi2, -- POINT B SISA PIUTANG BELUM OD,
       SUM(IF(a.tgl_trxfj>=@tgl_awal AND a.tgl_trxfj <= @tgl_ak AND a.kode_sales = a.sales_fj, IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak,(IFNULL(a.bayar, 0)),0),0)) AS total_realisasi3, -- POINT C ,
       SUM(IF(a.jatuh_tempo > @tgl_ak,(IFNULL(bayar, 0)),0)) AS total_realisasi4, -- POINT F
       SUM(IF(IFNULL(a.jenis_limpahan,'') = '0', IF(a.sales_fj<>a.kode_sales AND a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak 

# permintaan bu tesi tidak baca dokumen tgl out 10-01-2025
#AND IF(IFNULL(a.tgl_out,'') <> '', IF(a.aktif_sales_fj='N', IF(a.tgl_dokumen < a.tgl_out, a.aktif_sales_fj='N', a.aktif_sales_fj='Y'
#			), a.aktif_sales_fj='Y'
#	), a.aktif_sales_fj='Y'
#									   )
,(IFNULL(bayar, 0)),0),0)) AS total_realisasi5, -- POINT D 
       SUM(IF(IFNULL(a.jenis_limpahan,'') = '1', IF(a.sales_fj<>a.kode_sales AND a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak
# permintaan bu tesi tidak baca dokumen tgl out 10-01-2025
# AND IF(IFNULL(a.tgl_out,'') = '', a.aktif_sales_fj = 'N', IF(a.aktif_sales_fj='N', IF(a.tgl_dokumen > a.tgl_out, a.aktif_sales_fj='N', a.aktif_sales_fj='Y'
#		), a.aktif_sales_fj='N'
#	)
#   )
,(IFNULL(bayar, 0)),0),0)) AS total_realisasi6 -- POINT E  
       FROM (
SELECT a.kode_termin, ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo, 
	ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2, #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl, a.tempo, a.kode_sales, a.bayar, a.sales_fj, s.aktif AS aktif_sales_fj, a.tgl_dokumen, s.tgl_out, a.jenis_limpahan, a.tgl_trxfj
FROM
  (
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
    b.tgl_dokumen AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo,  
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_dokumen BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (IFNULL(b.kosong, "") = "" OR b.kosong = "B") 
       AND (IFNULL(b.kosong, "") = "")
       AND t.nama_termin <> 'CBD'
     )
    UNION ALL
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj 
    b.tgl_pengakuan AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo, 
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_pengakuan BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (b.kosong = "T" OR b.kosong = "C")
       AND (b.kosong = "C")
       AND t.nama_termin <> 'CBD'
    )   
  ) a 
	LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
	LEFT JOIN tb_m_sales s ON s.kode_sales = a.sales_fj  
  )a
  WHERE jatuh_tempo>=DATE_FORMAT(a.tgl,'%Y-%m-%d')
 GROUP BY a.kode_sales

)rt ON (rt.kode_sales=s.kode_sales) 

# =========================================================================================
# Realisasi tagihan periode  untuk tagihan overdue ==============================================================
# =========================================================================================
LEFT JOIN (
SELECT a.jatuh_tempo2, a.jatuh_tempo,a.tgl, a.tempo, a.kode_sales, a.tgl_trxfj,
       SUM(IFNULL(a.bayar, 0)) AS total_realisasi,
       SUM(IF(a.jatuh_tempo<@tgl_awal AND a.kode_sales = a.sales_fj,(IFNULL(a.bayar, 0)),0)) AS total_realisasi7, -- POINT A SISA PIUTANG OD
       SUM(IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak AND a.tgl_trxfj < @tgl_awal AND a.kode_sales = a.sales_fj,(IFNULL(a.bayar, 0)),0)) AS total_realisasi8, -- POINT B SISA PIUTANG BELUM OD,
       SUM(IF(a.tgl_trxfj>=@tgl_awal AND a.tgl_trxfj <= @tgl_ak AND a.kode_sales = a.sales_fj, IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak,(IFNULL(a.bayar, 0)),0),0)) AS total_realisasi9, -- POINT C ,
       SUM(IF(a.jatuh_tempo > @tgl_ak,(IFNULL(bayar, 0)),0)) AS total_realisasi10, -- POINT F
       
       SUM(IF(IFNULL(a.jenis_limpahan,'') = '0', IF(a.sales_fj<>a.kode_sales AND a.jatuh_tempo < DATE_FORMAT(a.tgl,'%Y-%m-%d')

# permintaan bu tesi tidak baca dokumen tgl out 10-01-2025
# AND IF(IFNULL(a.tgl_out,'') <> '', IF(a.aktif_sales_fj='N', IF(a.tgl_dokumen < a.tgl_out, a.aktif_sales_fj='N', a.aktif_sales_fj='Y'
#																   ), a.aktif_sales_fj='Y'
#												          ), a.aktif_sales_fj='Y'
#									   )
       ,(IFNULL(bayar, 0)),0),0)) AS total_realisasi11, -- POINT D 
       SUM(IF(IFNULL(a.jenis_limpahan,'') = '1', IF(a.sales_fj<>a.kode_sales AND a.jatuh_tempo < DATE_FORMAT(a.tgl,'%Y-%m-%d')
# permintaan bu tesi tidak baca dokumen tgl out 10-01-2025
# AND IF(IFNULL(a.tgl_out,'') = '', a.aktif_sales_fj = 'N', IF(a.aktif_sales_fj='N', IF(a.tgl_dokumen > a.tgl_out, a.aktif_sales_fj='N', a.aktif_sales_fj='Y'
#			), a.aktif_sales_fj='N'
#		)
#	)
       ,(IFNULL(bayar, 0)),0),0)) AS total_realisasi12 -- POINT E   
       FROM (
SELECT a.kode_termin, ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo, 
	ADDDATE(DATE(a.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) AS jatuh_tempo2, #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl, a.tempo, a.kode_sales, a.bayar, a.sales_fj, s.aktif AS aktif_sales_fj, a.tgl_dokumen, s.tgl_out, a.jenis_limpahan, a.tgl_trxfj
FROM
  (
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
    b.tgl_dokumen AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo,  
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_dokumen BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (IFNULL(b.kosong, "") = "" OR b.kosong = "B") 
       AND (IFNULL(b.kosong, "") = "")
       AND t.nama_termin <> 'CBD'
     )
    UNION ALL
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj 
    b.tgl_pengakuan AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo, 
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_pengakuan BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (b.kosong = "T" OR b.kosong = "C")
       AND (b.kosong = "C")
       AND t.nama_termin <> 'CBD'
    )   
  ) a 
	LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
	LEFT JOIN tb_m_sales s ON s.kode_sales = a.sales_fj  
  )a
  WHERE jatuh_tempo<DATE_FORMAT(a.tgl,'%Y-%m-%d')
 GROUP BY a.kode_sales
)rr ON rr.kode_sales = s.kode_sales

# =========================================================================================
# Realisasi tagihan periode  untuk tagihan tidak overdue ==============================================================
# =========================================================================================
LEFT JOIN (
SELECT a.jatuh_tempo2, a.jatuh_tempo,a.tgl, a.tempo, a.kode_sales, a.tgl_trxfj,
       SUM(IFNULL(a.bayar, 0)) AS total_realisasi,
       SUM(IF(a.tgl_trxfj>=@tgl_awal AND a.tgl_trxfj <= @tgl_ak AND a.kode_sales = a.sales_fj, IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak,(IFNULL(a.bayar, 0)),0),0)) AS total_realisasi13 -- POINT G , 
       FROM (
SELECT a.kode_termin, ADDDATE(DATE(a.tgl_trxfj), t.tempo) AS jatuh_tempo, 
	ADDDATE(DATE(a.tgl_trxfj), t.tempo) AS jatuh_tempo2, #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl, a.tempo, a.kode_sales, a.bayar, a.sales_fj, s.aktif AS aktif_sales_fj, a.tgl_dokumen, s.tgl_out, a.jenis_limpahan, a.tgl_trxfj
FROM
  (
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
    b.tgl_dokumen AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo,  
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_dokumen BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (IFNULL(b.kosong, "") = "" OR b.kosong = "B") 
       AND (IFNULL(b.kosong, "") = "")
       AND t.nama_termin = 'CBD'
     )
    UNION ALL
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj 
    b.tgl_pengakuan AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo, 
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_pengakuan BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (b.kosong = "T" OR b.kosong = "C")
       AND (b.kosong = "C")
       AND t.nama_termin = 'CBD'
    )   
  ) a 
	LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
	LEFT JOIN tb_m_sales s ON s.kode_sales = a.sales_fj  
  )a
  WHERE jatuh_tempo>=DATE_FORMAT(a.tgl,'%Y-%m-%d')
 GROUP BY a.kode_sales

)re ON (re.kode_sales=s.kode_sales)

# =========================================================================================
# Realisasi tagihan periode  untuk tagihan overdue ==============================================================
# =========================================================================================
LEFT JOIN (
SELECT a.jatuh_tempo2, a.jatuh_tempo,a.tgl, a.tempo, a.kode_sales, a.tgl_trxfj,
       SUM(IFNULL(a.bayar, 0)) AS total_realisasi,
       SUM(IF(a.tgl_trxfj>=@tgl_awal AND a.tgl_trxfj <= @tgl_ak AND a.kode_sales = a.sales_fj, IF(a.jatuh_tempo>=@tgl_awal AND a.jatuh_tempo <= @tgl_ak,(IFNULL(a.bayar, 0)),0),0)) AS total_realisasi14 -- POINT C , 
       FROM (
SELECT a.kode_termin, ADDDATE(DATE(a.tgl_trxfj), t.tempo) AS jatuh_tempo, 
	ADDDATE(DATE(a.tgl_trxfj), t.tempo) AS jatuh_tempo2, #ADDDATE(DATE(a.tgl_fj), INTERVAL t.tempo DAY) AS jatuh_tempo,-- perubahan dari tgl_fj ke tgl_trxfj
       a.tgl, a.tempo, a.kode_sales, a.bayar, a.sales_fj, s.aktif AS aktif_sales_fj, a.tgl_dokumen, s.tgl_out, a.jenis_limpahan, a.tgl_trxfj
FROM
  (
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj
    b.tgl_dokumen AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo,  
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_dokumen BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (IFNULL(b.kosong, "") = "" OR b.kosong = "B") 
       AND (IFNULL(b.kosong, "") = "")
       AND t.nama_termin = 'CBD'
     )
    UNION ALL
    (SELECT b.tgl_dokumen, d.kode_termin, d.tgl_trxfj, d.jenis_limpahan, #d.tgl_fj,-- perubahan dari tgl_fj ke tgl_trxfj 
    b.tgl_pengakuan AS tgl, b.kode_sales, d.kode_penjual AS sales_fj,
            IF(b.kosong IS NOT NULL,
              IF(b.kosong = "C",DATEDIFF(DATE(b.tgl_pengakuan),DATE(d.tgl_trxfj)),
                 DATEDIFF(DATE(b.tgl_valuta), DATE(d.tgl_trxfj))),
              DATEDIFF(DATE(b.tgl_ttp), DATE(d.tgl_trxfj))
            ) AS tempo, 
            a.bayar_mu AS bayar
     FROM tb_d_penerimaan a
     LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
     LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
     LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
     WHERE (b.tgl_pengakuan BETWEEN @tgl_tagih AND @tgl_ak) AND b.kode_sales LIKE @kode_sales
       -- AND (b.kosong = "T" OR b.kosong = "C")
       AND (b.kosong = "C")
       AND t.nama_termin = 'CBD'
    )   
  ) a 
	LEFT JOIN tb_m_termin t ON t.kode_termin = a.kode_termin
	LEFT JOIN tb_m_sales s ON s.kode_sales = a.sales_fj  
  )a
  WHERE jatuh_tempo<DATE_FORMAT(a.tgl,'%Y-%m-%d')
 GROUP BY a.kode_sales
)rw ON rw.kode_sales = s.kode_sales

  WHERE s.jabatan='Salesman'  
	AND IF(s.aktif='N',IF(DATEDIFF(s.tgl_out, NOW())*-1 <= 90, s.aktif='N', s.aktif='Y'), s.aktif='Y') --  DATEDIFF('2022-01-01', '2022-05-12') 
	-- AND s.aktif='Y' 
	AND s.kode_sales LIKE @kode_sales
  GROUP BY kode_sales
 #====================

) a
) a`;
  await dbEnt.query(tgl_awal);
  await dbEnt.query(tgl_jalan);
  await dbEnt.query(tgl_akhir);
  await dbEnt.query(jt_tempo);
  await dbEnt.query(tgl_aw);
  await dbEnt.query(tgl_kurang);
  await dbEnt.query(tgl_tagih);
  await dbEnt.query(tgl_ak);
  await dbEnt.query(tgl_od);
  return dbEnt.query(selectSql);
};
const DataFaquUangSaku = async (dbEnt, Bulan, Tahun, KodeSales) => {
  await dbEnt.query('SET @bulan=:bulan;', {
    replacements: { bulan: Bulan },
  });
  await dbEnt.query('SET @tahun=:tahun;', {
    replacements: { tahun: Tahun },
  });
  await dbEnt.query('SET @kode_sales=:kode_sales;', {
    replacements: { kode_sales: KodeSales },
  });
  await dbEnt.query('SET @targetcall=160;');
  await dbEnt.query('SET @mincall=80;');
  await dbEnt.query('SET @bonuscall=1500;');
  await dbEnt.query('SET @targetefektif=25;');
  await dbEnt.query('SET @minefektif=80;');
  await dbEnt.query('SET @bonusefektif=3000;');
  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -1 MONTH); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @tgl_ak3=ADDDATE(@tgl_awal, INTERVAL -1 SECOND);`);
  await dbEnt.query(`SET @tgl_aw3=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -1 MONTH), INTERVAL 1 DAY));`);
  await dbEnt.query(`SET @tgl_ak2=ADDDATE(@tgl_aw3, INTERVAL -1 SECOND);`);
  await dbEnt.query(`SET @tgl_aw2=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -2 MONTH), INTERVAL 1 DAY));`);
  await dbEnt.query(`SET @tgl_ak1=ADDDATE(@tgl_aw2, INTERVAL -1 SECOND);`);
  await dbEnt.query(`SET @tgl_aw1=DATE(ADDDATE(ADDDATE(@tgl_ak3, INTERVAL -3 MONTH), INTERVAL 1 DAY));`);
  const selectSql = `SELECT 
    s.kode_sales, #ar.kode_area,
    IFNULL(@targetcall,0) AS target,  
    SUM(IFNULL(kt.kunjung,0)) AS kunjung, SUM(IFNULL(kt.kunjung,0)) AS efektif, 
    IFNULL(@targetcall,0)*(@mincall/100) AS minimal,
    IFNULL(@bonuscall,0) AS percall,
    CAST(IF(SUM(IFNULL(kt.kunjung,0))>=IFNULL(@targetcall,0)*(@mincall/100), SUM(IFNULL(kt.kunjung,0))*IFNULL(@bonuscall,0),0) 
     AS DECIMAL(18,4)) AS komisi
FROM tb_m_sales s
#LEFT JOIN tb_m_area ar ON ar.kode_sales=s.kode_sales

#============== Rencana Kunjungan Salesman yg dikunjungi ================
LEFT JOIN
  (SELECT
      k.kode_sales, #c.kode_area, 
      COUNT(DISTINCT a.tanggal) AS hari,
      SUM(a.kunjung = 'Y') AS kunjung
   FROM
     tb_dsp_rks a
     LEFT JOIN tb_msp_rks k ON k.kode_rks = a.kode_rks
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     WHERE
       a.tanggal BETWEEN @tgl_awal AND @tgl_akhir
   GROUP BY k.kode_sales,c.kode_area
   ) kt ON (kt.kode_sales=s.kode_sales) #AND (kt.kode_area=ar.kode_area)

WHERE s.jabatan='Salesman' AND s.aktif='Y' AND s.kode_sales LIKE @kode_sales
  #AND ar.kode_area IS NOT NULL 
GROUP BY kode_sales#,kode_area

UNION ALL

#==================== Kunjungan pelanggan mendapat order ==================
SELECT 
    s.kode_sales,
    @targetefektif AS target,   
    SUM(IFNULL(ko.kunjung,0)) AS kunjung, 
    SUM(IFNULL(ko.kunjung,0)) AS efektif, 
    IF(CEIL((SUM(IFNULL(k1.kunjung,0))+SUM(IFNULL(k2.kunjung,0))+SUM(IFNULL(k3.kunjung,0)))/3)
       <IFNULL(@targetefektif,0), IFNULL(@targetefektif,0), 
       CEIL((SUM(IFNULL(k1.kunjung,0))+SUM(IFNULL(k2.kunjung,0))+SUM(IFNULL(k3.kunjung,0)))/3))*(@minefektif/100) AS minimal, 
    IFNULL(@bonusefektif,0) AS percall,
   
    CAST(IF(SUM(IFNULL(ko.kunjung,0))>=IFNULL(@targetefektif,0)*(@minefektif/100), 
    SUM(IFNULL(ko.kunjung,0))*IFNULL(@bonusefektif,0),0) 
    AS DECIMAL(18,4)) AS komisi

FROM tb_m_sales s
#LEFT JOIN tb_m_area ar ON ar.kode_sales=s.kode_sales

#============== Aktif Outlet Rata-Rata 3 bulan ================
LEFT JOIN
  (SELECT
      a.kode_sales, #c.kode_area, 
      COUNT(DISTINCT c.kode_cust) AS kunjung
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     WHERE
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir-- perubahan dari tgl_fj ke tgl_trxfj
   GROUP BY a.kode_sales#, c.kode_area
   ) k1 ON (k1.kode_sales=s.kode_sales) #AND (kt.kode_area=ar.kode_area)

LEFT JOIN
  (SELECT
      a.kode_sales, #c.kode_area, 
      COUNT(DISTINCT c.kode_cust) AS kunjung
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     WHERE
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir-- perubahan dari tgl_fj ke tgl_trxfj
   GROUP BY a.kode_sales#, c.kode_area
   ) k2 ON (k2.kode_sales=s.kode_sales) #AND (kt.kode_area=ar.kode_area)

LEFT JOIN
  (SELECT
      a.kode_sales, #c.kode_area, 
      COUNT(DISTINCT c.kode_cust) AS kunjung
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     WHERE
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir-- perubahan dari tgl_fj ke tgl_trxfj
   GROUP BY a.kode_sales#, c.kode_area
   ) k3 ON (k3.kode_sales=s.kode_sales) #AND (kt.kode_area=ar.kode_area)
      
#============== Aktif Outlet bulan realisasi ==================
LEFT JOIN
  (SELECT
      a.kode_sales, #c.kode_area, 
      COUNT(DISTINCT c.kode_cust) AS kunjung
   FROM
     tb_m_fj a
     LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
     WHERE
       a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir #a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir-- perubahan dari tgl_fj ke tgl_trxfj
   GROUP BY a.kode_sales#, c.kode_area
   ) ko ON (ko.kode_sales=s.kode_sales) #AND (kt.kode_area=ar.kode_area)
       
WHERE s.jabatan='Salesman' AND s.aktif='Y' AND s.kode_sales LIKE @kode_sales
  #AND ar.kode_area IS NOT NULL 
GROUP BY kode_sales#, kode_area`;
  return dbEnt.query(selectSql);
};
const DataFaquUangSakuReg = async (dbEnt, Bulan, Tahun, KodeSales, Kunjung, Maksimal) => {
  await dbEnt.query(`SET @bulan_akhir=:bulan;`, {
    replacements: { bulan: Bulan },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: { tahun: Tahun },
  });
  await dbEnt.query(`SET @kode_sales=:kode_sales;`, {
    replacements: { kode_sales: KodeSales },
  });
  await dbEnt.query(`SET @kunjung=:kunjung;`, {
    replacements: { kunjung: Kunjung },
  });
  await dbEnt.query(`SET @tarif_maksimal = :maksimal;`, {
    replacements: { maksimal: Maksimal },
  });

  await dbEnt.query(
    `SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan_akhir,2,'0'),'-01')), INTERVAL -1 MONTH); `,
  );
  await dbEnt.query(`SET @bulan = MONTH(@tgl_awal);`);
  const selectSql = `SELECT a.kode_sales, SUM(a.bayar) AS bayar FROM (
SELECT a.*, IF(a.kunjung >= @kunjung, @tarif_maksimal, (@tarif_maksimal/@kunjung)*a.kunjung) AS bayar FROM (
SELECT a.kode_sales, a.tanggal, COUNT(a.kunjung) AS kunjung 
	FROM ( SELECT b.kode_sales, m.*, c.kelas, r.nama_relasi, r.alamat, 
		      DAY(m.tanggal) AS hari, IF(IFNULL(m.filegambar,'')='','N','Y') AS tombol
		      FROM tb_dsp_rks m
				LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
				LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
				LEFT OUTER JOIN tb_msp_rks b ON b.kode_rks = m.kode_rks
		   WHERE b.kode_sales = @kode_sales AND m.validasi = 'Y' 
			 AND MONTH(m.tanggal) = @bulan -- m.kode_rks='RK0000000881'
                         AND YEAR(m.tanggal) = IF(@bulan_akhir = '1', @tahun-1 , @tahun)
			 AND m.kunjung = 'Y'
		    ORDER BY m.tanggal,m.rowid
	      )a 
	GROUP BY  a.kode_sales, a.tanggal
) a 
) a GROUP BY a.kode_sales`;
  return dbEnt.query(selectSql);
};
const HRIS_MasaKerja = async (entitas, KodeKry) => {
  let masaKerja = 1;
  try {
    await axios
      .post('http://10.10.1.109/api/v1/hris/masa_kerja', null, {
        params: {
          param1: KodeKry,
          param2: entitas,
          param3: '',
        },
      })
      .then((response) => {
        masaKerja = response.data.data[0].masa_kerja;
      });
    return masaKerja;
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const DataFAquRekap = async (dbEnt, Bulan, Tahun, KodeSales) => {
  await dbEnt.query('SET @tahun=:tahun;', {
    replacements: { tahun: Tahun },
  });
  await dbEnt.query('SET @bulan=:bulan;', {
    replacements: { bulan: Bulan },
  });
  let selectSql = `SELECT tahun,bulan,nama_bln,kode_sales,no_sales,nama_sales,kode_kry,komisi,target_jual_minimal,
       SUM(qty) AS qty,SUM(jumlah) AS jumlah
FROM (
SELECT d.*,
       s.no_sales,s.nama_sales,s.kode_kry,s.komisi,   
       CAST(
         CASE bulan
         WHEN 1 THEN "Januari"
         WHEN 2 THEN "Februari"
         WHEN 3 THEN "Maret"
         WHEN 4 THEN "April"
         WHEN 5 THEN "Mei"
         WHEN 6 THEN "Juni"
         WHEN 7 THEN "Juli"
         WHEN 8 THEN "Agustus"
         WHEN 9 THEN "September"
         WHEN 10 THEN "Oktober"
         WHEN 11 THEN "November"
         WHEN 12 THEN "Desember"
         END 
       AS CHAR(10)) nama_bln,
       CAST(d.qty *
	 CASE bulan 
	 WHEN 1 THEN ROUND(m.beratfi1/m.qtyfi1,2)
	 WHEN 2 THEN ROUND(m.beratfi2/m.qtyfi2,2)
	 WHEN 3 THEN ROUND(m.beratfi3/m.qtyfi3,2)
	 WHEN 4 THEN ROUND(m.beratfi4/m.qtyfi4,2)
	 WHEN 5 THEN ROUND(m.beratfi5/m.qtyfi5,2)
	 WHEN 6 THEN ROUND(m.beratfi6/m.qtyfi6,2)
	 WHEN 7 THEN ROUND(m.beratfi7/m.qtyfi7,2)
	 WHEN 8 THEN ROUND(m.beratfi8/m.qtyfi8,2)
	 WHEN 9 THEN ROUND(m.beratfi9/m.qtyfi9,2)
	 WHEN 10 THEN ROUND(m.beratfi10/m.qtyfi10,2)
	 WHEN 11 THEN ROUND(m.beratfi11/m.qtyfi11,2)
	 WHEN 12 THEN ROUND(m.beratfi12/m.qtyfi12,2)
	 END 
       AS DECIMAL(18,2)) AS jumlah,
       IFNULL(s.target_jual,0) AS target_jual_minimal,      
       CONCAT(d.tahun,REPEAT("0",2-LENGTH(d.bulan)),d.bulan) AS periode,
       ADDDATE(CAST(CONCAT(d.tahun,"-",d.bulan,"-15") AS DATE), INTERVAL -1 MONTH) AS tgl_app
FROM tb_m_targetjual_item d
LEFT JOIN tb_m_targetjual m ON m.tahun=d.tahun AND m.kategori=d.kategori AND m.kelompok=d.kelompok
LEFT JOIN tb_m_sales s ON s.kode_sales=d.kode_sales
WHERE d.jenis="F" AND d.tahun=@tahun AND d.bulan=@bulan
) a
WHERE a.kode_sales = :kdSales
GROUP BY tahun,bulan,kode_sales
ORDER BY tahun DESC,CAST(bulan AS SIGNED),nama_sales
`;
  return dbEnt.query(selectSql, {
    replacements: { kdSales: KodeSales },
  });
};

const ExecuteGenerateKomisiSalesman = async (ent, sqlQuery) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  return dbEnt.query(`${sqlQuery}`);
};
const PrepareDataGenerateKomisiSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let data;
  if (params.param1 === 'Data.quList') {
    [data] = await DataFaQuList(dbEnt, params);
  } else if (params.param1 === 'DataFa.quInsentifJual13') {
    [data] = await DataFaquInsentifJual13(
      dbEnt,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.Model,
      params.iHari,
    );
  } else if (params.param1 === 'DataFa.quInsentifKunjung') {
    [data] = await DataFaquInsentifKunjung(
      dbEnt,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.TargetCall,
      params.MinCall,
      params.BonusCall,
      params.TargetEfektif,
      params.MinEfektif,
      params.BonusEfektif,
    );
  } else if (params.param1 === 'DataFa.quInsentifTagih') {
    [data] = await DataFaquInsentifTagih(
      dbEnt,
      params.entitas,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.MinBonus1,
      params.Bonus1,
      params.MinBonus2,
      params.Bonus2,
      params.TargetTagih,
      params.TargetOD,
      params.BonusTagih,
      params.iHari,
    );
  } else if (params.param1 === 'DataFa.quUangSakuReg') {
    [data] = await DataFaquUangSakuReg(
      dbEnt,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.Kunjung,
      params.Maksimal,
    );
  } else if (params.param1 === 'DataFa.quRekap') {
    [data] = await DataFAquRekap(dbEnt, params.Bulan, params.Tahun, params.KodeSales);
  }
  return data;
};
const DataFaquInsentifJual13B = async (dbEnt, Entitas, Bulan, Tahun, KodeSales, Model, iHari) => {
  await dbEnt.query(`SET Collation_Connection='latin1_general_ci';`);
  await dbEnt.query(`SET SQL_WARNINGS=0;`);
  await dbEnt.query(`SET @bulan=:bulan;`, {
    replacements: {
      bulan: Bulan,
    },
  });
  await dbEnt.query(`SET @tahun=:tahun;`, {
    replacements: {
      tahun: Tahun,
    },
  });
  await dbEnt.query(`SET @kode_sales=:kode_sales;`, {
    replacements: {
      kode_sales: KodeSales,
    },
  });
  await dbEnt.query(`SET @model=IFNULL(:model,12);`, {
    replacements: {
      model: Model,
    },
  });
  await dbEnt.query(`SET @plafond1=200000000;`);
  await dbEnt.query(`SET @plafond2=500000000;`);
  await dbEnt.query(`SET @od_hari=:od_hari;`, {
    replacements: {
      od_hari: iHari,
    },
  });
  await dbEnt.query(`SET @entitas=:entitas;`, {
    replacements: {
      entitas: Entitas,
    },
  });
  await dbEnt.query(`SET @persen_m1=if(@entitas='301',0.10,0.20);`);
  await dbEnt.query(`SET @persen_m2=if(@entitas='301',0.10,0.125);`);
  await dbEnt.query(`SET @persen_m3=if(@entitas='301',0.10,0.025);`);
  await dbEnt.query(`SET @target=85;`);
  await dbEnt.query(`SET @defproduk=IFNULL((SELECT produk FROM tb_d_insentif_nilai LIMIT 1,1),'-');`);
  await dbEnt.query(`SET @tgl_awal=ADDDATE(DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')), INTERVAL -3 MONTH); `);
  await dbEnt.query(`SET @tgl_awal1=DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `);
  await dbEnt.query(
    `SET @tgl_akhir=CONCAT(ADDDATE(ADDDATE(@tgl_awal, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @tgl_awl=ADDDATE(DATE(@tgl_awal), INTERVAL -2 MONTH);`);
  await dbEnt.query(`SET @bulan=MONTH(@tgl_awal);`);
  await dbEnt.query(`SET @tahun=YEAR(@tgl_awal);`);
  await dbEnt.query(`SET @tgl_aw=DATE(ADDDATE(@tgl_akhir, INTERVAL 1 DAY));`);
  await dbEnt.query(
    `SET @tgl_kurang=CONCAT(ADDDATE(ADDDATE(@tgl_aw, INTERVAL 1 MONTH), INTERVAL -1 DAY),' 23:59:59');`,
  );
  await dbEnt.query(`SET @tgl_tagih=DATE(ADDDATE(@tgl_aw, INTERVAL 1 MONTH));`);
  await dbEnt.query(`SET @tgl_ak=CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL 2 MONTH)),' 23:59:59');`);
  await dbEnt.query(`SET @tgl_od=CONCAT(LAST_DAY(ADDDATE(@tgl_awal, INTERVAL -1 DAY)),' 23:59:59');`);
  await dbEnt.query(`SET @tgl_ppi=CONCAT(ADDDATE(@tgl_awal1, INTERVAL 9 DAY),' 23:59:59');`);
  await dbEnt.query(`SET @tgl_awtonase =DATE('2025-04-01');`);
  await dbEnt.query(`SET @tgl_aktonase =DATE(CONCAT(@tahun,'-',LPAD(@bulan,2,'0'),'-01')); `);
  const selectSQL = `SELECT *,@entitas as entitas,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) AS bonus_m1,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) AS bonus_m2,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_m3,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m1_3*@persen_m1/100 ,0) AS DECIMAL(18,4)) AS bonus_m1_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m2_3*@persen_m2/100 ,0) AS DECIMAL(18,4)) AS bonus_m2_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m3_3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_m3_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m1_3*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m2_3*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,bonus_m3_3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus_spv,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m1*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m2*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,penjualan_m3*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS komisi,
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m1_3-bonus_m1_4)*@persen_m1/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m2_3-bonus_m2_4)*@persen_m2/100 ,0) AS DECIMAL(18,4)) +
  CAST(IF(IF(@model=11,ach,ach_berat)>=@target,(bonus_m3_3-bonus_m3_4)*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS komisi_spv
FROM
(
SELECT a.sales_spv, a.kode_sales, a.nama_sales, a.nama_spv, a.produk, 
       SUM(a.target) AS target,
       SUM(a.realisasi) AS realisasi, 
       SUM(a.target_berat) AS target_berat,      
       SUM(a.realisasi_berat) AS realisasi_berat,
       -- SUM(penjualan) AS penjualan,       
       -- SUM(over65) AS over65,
       SUM(a.penjualan_m1) AS penjualan_m1, SUM(a.over65_m1) AS over65_m1, SUM(a.jual_m1) AS jual_m1,
       SUM(a.penjualan_m2) AS penjualan_m2, SUM(a.over65_m2) AS over65_m2, SUM(a.jual_m2) AS jual_m2,
       SUM(a.penjualan_m3) AS penjualan_m3, SUM(a.over65_m3) AS over65_m3, SUM(a.jual_m3) AS jual_m3,      
       SUM(a.penjualan_sni) AS penjualan_sni, SUM(a.over65_sni) AS over65_sni, SUM(a.jual_sni) AS jual_sni,

       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL((SUM(a.jual_m1)+SUM(a.jual_m2)+SUM(a.jual_m3))
             /SUM(a.ach1)*100, 0) AS DECIMAL(18,2)) )  AS ach,
             
       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL(SUM(a.realisasi_berat)
             /SUM(a.target_berat)*100, 0) AS DECIMAL(18,2)) )  AS ach_berat,
             
       CAST(IFNULL((SUM(a.ach_sni1) )
             /SUM(a.ach_sni2)*100, 0) AS DECIMAL(18,2)) AS ach_sni,
             
       a.persen_target, 
       a.persen_m1, 
       a.persen_m2, 
       a.persen_m3,
                                               
       potongan,
       reward,                 
       SUM(a.target) AS target_spv,
       SUM(a.realisasi) AS realisasi_spv,       
       -- (a.penjualan) AS penjualan_spv,       
       -- (a.over65) AS over65_spv,
       SUM(a.penjualan_m1) AS penjualan_m1_spv,       
       SUM(a.over65_m1) AS over65_m1_spv,
       SUM(a.penjualan_m2) AS penjualan_m2_spv,              
       SUM(a.over65_m2) AS over65_m2_spv,
       SUM(a.penjualan_m3) AS penjualan_m3_spv,       
       SUM(a.over65_m3) AS over65_m3_spv,       
       SUM(a.penjualan_sni) AS penjualan_sni_spv,         
       SUM(a.over65_sni) AS over65_sni_spv,
       IF(SUM(a.ach1)<=0,100.00 ,
              CAST(IFNULL((SUM(a.ach2))
             /SUM(a.ach1)*100, 0) AS DECIMAL(18,2)) )  AS ach_spv,
       CAST(IFNULL((SUM(a.ach_sni1) )
             /SUM(a.ach_sni2)*100, 0) AS DECIMAL(18,2)) AS ach_sni_spv,
       a.persen_target AS persen_target_spv, 
       a.persen_m1 AS persen_m1_spv, 
       a.persen_m2 AS persen_m2_spv, 
       a.persen_m3 AS persen_m3_spv,
       
       SUM(a.bonus_m1_3) AS bonus_m1_3,
       SUM(a.bonus_m2_3) AS bonus_m2_3,
       SUM(a.bonus_m3_3) AS bonus_m3_3,
                       
       a.potongan AS potongan_spv,
       a.reward AS reward_spv,
       
       SUM(a.bonus_m1_4) AS bonus_m1_4,
       SUM(a.bonus_m2_4) AS bonus_m2_4,
       SUM(a.bonus_m3_4) AS bonus_m3_4
       
FROM (
SELECT b.nama_sales, spv.nama_sales AS nama_spv, a.*,
  0.0000 AS potongan,
  0.0000 AS reward,
  bonus AS komisi FROM (
SELECT sales_spv,kode_sales, a.produk, a.kode_dokumen, a.no_dokumen, a.tgl_dokumen, a.tgl_ppi, a.umur,
       CAST((IF(jenis='1',jumlah,0)) AS DECIMAL(18,4)) AS target,
       CAST((IF(jenis='2',jumlah,0)) AS DECIMAL(18,4)) AS realisasi,  
       CAST((IF(jenis='1',berat,0)) AS DECIMAL(18,4)) AS target_berat,       
       CAST((IF(jenis='3',berat,0)) AS DECIMAL(18,4)) AS realisasi_berat,     

       CAST((IF(jenis='2',realisasi_penjualan_m1,0)) AS DECIMAL(18,4)) AS penjualan_m1,       
       CAST((IF(jenis='2',realisasi_penjualan65_m1,0)) AS DECIMAL(18,4)) AS over65_m1,
       CAST((IF(jenis='2',realisasi_penjualan_m2,0)) AS DECIMAL(18,4)) AS penjualan_m2,           
       CAST((IF(jenis='2',realisasi_penjualan65_m2,0)) AS DECIMAL(18,4)) AS over65_m2,    
       CAST((IF(jenis='2',realisasi_penjualan_m3,0)) AS DECIMAL(18,4)) AS penjualan_m3,         
       CAST((IF(jenis='2',realisasi_penjualan65_m3,0)) AS DECIMAL(18,4)) AS over65_m3,  
       CAST((IF(jenis='2',sni_realisasi_penjualan,0)) AS DECIMAL(18,4)) AS penjualan_sni, 
       CAST((IF(jenis='2',sni_realisasi_penjualan65,0)) AS DECIMAL(18,4)) AS over65_sni,  
       
       CAST((IF(jenis='3',penjualan_m1,0)) AS DECIMAL(18,4)) AS jual_m1,       
       CAST((IF(jenis='3',penjualan_m2,0)) AS DECIMAL(18,4)) AS jual_m2,              
       CAST((IF(jenis='3',penjualan_m3,0)) AS DECIMAL(18,4)) AS jual_m3,           
       CAST((IF(jenis='3',sni_penjualan,0)) AS DECIMAL(18,4)) AS jual_sni, 
                    
       IF(jenis='1',jumlah,0) AS ach1, 
       IF(jenis='2',jumlah,0) AS ach2,     
       IF(jenis='2',sni_realisasi_penjualan,0) AS ach_sni1, 
       IF(jenis='1',jumlah,0) AS ach_sni2,           
       CAST(@target AS DECIMAL(10,4)) AS persen_target, 
       CAST(@persen_m1 AS DECIMAL(10,4)) AS persen_m1, 
       CAST(@persen_m2 AS DECIMAL(10,4)) AS persen_m2, 
       CAST(@persen_m3 AS DECIMAL(10,4)) AS persen_m3,
       IF(jenis='2',jumlah,0) AS bonus_m1_1, 
       IF(jenis='1',jumlah,0) AS bonus_m1_2, 
       IF(jenis='2',realisasi_penjualan_m1,0) AS bonus_m1_3,       
       IF(jenis='2',realisasi_penjualan65_m1,0) AS bonus_m1_4,           
       IF(jenis='2',jumlah,0) AS bonus_m2_1, 
       IF(jenis='1',jumlah,0) AS bonus_m2_2, 
       IF(jenis='2',realisasi_penjualan_m2,0) AS bonus_m2_3,
       IF(jenis='2',realisasi_penjualan65_m2,0) AS bonus_m2_4,            
       IF(jenis='2',jumlah,0) AS bonus_m3_1, 
       IF(jenis='1',jumlah,0) AS bonus_m3_2, 
       IF(jenis='2',realisasi_penjualan_m3,0) AS bonus_m3_3,
       IF(jenis='2',realisasi_penjualan65_m3,0) AS bonus_m3_4,                    
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) ) 
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2)) >= @target,
            ((IF(jenis='2',realisasi_penjualan_m1,0))-(IF(jenis='2',realisasi_penjualan65_m1,0)))*@persen_m1/100 ,0) AS DECIMAL(18,4)) +     
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) )
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2))>=@target,
            ((IF(jenis='2',realisasi_penjualan_m2,0))-(IF(jenis='2',realisasi_penjualan65_m2,0)))*@persen_m2/100 ,0) AS DECIMAL(18,4)) +         
       CAST(IF(CAST(IFNULL(((IF(jenis='2',jumlah,0)) )
             /(IF(jenis='1',jumlah,0))*100, 0) AS DECIMAL(18,2))>=@target,
            ((IF(jenis='2',realisasi_penjualan_m3,0))-(IF(jenis='2',realisasi_penjualan65_m3,0)))*@persen_m3/100 ,0) AS DECIMAL(18,4)) AS bonus 
FROM
(
#================ Target Penjualan ==================
(SELECT IFNULL(c.kode_sales,'-') AS sales_spv,a.* 
	FROM ( 
			SELECT m.kode_sales,'' AS produk, '1' AS jenis,  
			       '' AS kode_dokumen, '' AS no_dokumen, '' AS tgl_dokumen, '' AS tgl_ppi, '' AS umur,
				(IFNULL(m.qty,0)*(CASE
    WHEN m.bulan="1" THEN t.harga1
    WHEN m.bulan="2" THEN t.harga2
    WHEN m.bulan="3" THEN t.harga3
    WHEN m.bulan="4" THEN t.harga4
    WHEN m.bulan="5" THEN t.harga5
    WHEN m.bulan="6" THEN t.harga6
    WHEN m.bulan="7" THEN t.harga7
    WHEN m.bulan="8" THEN t.harga8
    WHEN m.bulan="9" THEN t.harga9
    WHEN m.bulan="10" THEN t.harga10
    WHEN m.bulan="11" THEN t.harga11
    WHEN m.bulan="12" THEN t.harga12
    END)) AS jumlah,
    IFNULL(m.qty,0)*IFNULL(t.berat,0) AS berat,
				0.0000 AS realisasi_penjualan_m1, 
				0.0000 AS realisasi_penjualan_m2, 
				0.0000 AS realisasi_penjualan_m3, 
				0.0000 AS sni_realisasi_penjualan,
				0.0000 AS realisasi_penjualan65_m1, 
				0.0000 AS realisasi_penjualan65_m2, 
				0.0000 AS realisasi_penjualan65_m3, 
				0.0000 AS sni_realisasi_penjualan65,
				0.0000 AS penjualan_m1, 0.0000 AS penjualan_m2, 0.0000 AS penjualan_m3, 0.0000 AS sni_penjualan,
				0.0000 AS penjualan65_m1, 0.0000 AS penjualan65_m2, 0.0000 AS penjualan65_m3, 0.0000 AS sni_penjualan65   
				FROM tb_m_targetjual_item m
					LEFT JOIN tb_m_targetjual t ON t.tahun=m.tahun AND t.kategori=m.kategori AND t.kelompok=m.kelompok 
			    WHERE m.jenis="F" AND m.tahun=@tahun AND m.bulan=@bulan AND m.kode_item IS NOT NULL AND m.kode_sales LIKE @kode_sales      
			    -- GROUP BY e.kode_sales, CAST(IFNULL(j.produk,@defproduk) AS CHAR(10))
		)a 
		LEFT JOIN (
			SELECT a.* 
				FROM tb_d_sales_spv a 
			    WHERE a.tipe = 'IN'
				  AND (SELECT MAX(tgl_inout) AS tglin 
					      FROM tb_d_sales_spv 
					   WHERE tipe = 'IN' AND status = 'Y'
					   GROUP BY tipe
				      ) = a.tgl_inout
				  AND a.status = 'Y'
			    GROUP BY a.tipe		    
		)b ON b.kode_salesman = a.kode_sales
		LEFT JOIN (
			SELECT a.*, b.jabatan 
			       FROM tb_d_sales a
				     LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
				WHERE b.jabatan <> 'Telesales'
		)c ON c.kode_salesman = a.kode_sales
)
# ================ End Target Penjualan =================
UNION ALL
# ================ Pencapaian Penjualan =================
-- Tanggal Pencairan <= Tanggal Cut Off
(
SELECT a.sales_spv, a.kode_penjual AS kode_sales, '' AS produk, '2' AS jenis, 
       a.kode_fj AS kode_dokumen, a.no_fj AS no_dokumen, -- a.tgl_fj AS tgl_dokumen, perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj AS tgl_dokumen,
       a.tgl_ppi, a.umur, 
       a.jumlah, 
       0.0000 AS berat,
       a.realisasi_penjualan_m1, a.realisasi_penjualan_m2, a.realisasi_penjualan_m3, a.sni_realisasi_penjualan,
       a.realisasi_penjualan65_m1, a.realisasi_penjualan65_m2, a.realisasi_penjualan65_m3, a.sni_realisasi_penjualan65,
       0.0000 AS penjualan_m1, 0.0000 AS penjualan_m2, 0.0000 AS penjualan_m3, 0.0000 AS sni_penjualan,
	0.0000 AS penjualan65_m1, 0.0000 AS penjualan65_m2, 0.0000 AS penjualan65_m3, 0.0000 AS sni_penjualan65   
	FROM (
		(
		SELECT DISTINCT /*IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_fj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
					  ),'-'
				       ) AS sales_spv, perubahan dari tgl_fj ke tgl_trxfj */
			IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_trxfj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
					  ),'-'
				       ) AS sales_spv,
		       a.kode_penjual,	       
		       -- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk, 
		       a.no_fj, a.kode_fj, -- a.tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
		       a.tgl_trxfj,
		       a.tgl_ppi, a.umur, a.jumlah,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m1,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m2,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.under65,0),0)) AS realisasi_penjualan_m3,
		       0 AS sni_realisasi_penjualan,
		       -- (IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk, @defproduk)='BESI',IFNULL(a.under65,0),0)) AS sni_realisasi_penjualan,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m1,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m2,
		       (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.over65,0),0)) AS realisasi_penjualan65_m3,
		       0 AS sni_realisasi_penjualan65
		       -- (IF(IFNULL(a.over65,0) > 0,IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk,@defproduk)='BESI',IFNULL(a.over65,0),0),0)) AS sni_realisasi_penjualan65
		       FROM (
				SELECT mf.kode_cust, mf.kode_penjual, a.kode_fj, mf.no_fj AS no_fj, -- mf.tgl_fj AS tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
					mf.tgl_trxfj AS tgl_trxfj, 
					a.tanggal AS tgl_ppi, 
					/*DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) <= @od_hari, IFNULL(a.bayar,0), 0) AS under65,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_fj)) > @od_hari, IFNULL(a.bayar,0), 0) AS over65 perubahan dari tgl_fj ke tgl_trxfj */
					DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					/*IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) <= DATEDIFF(DATE(@tgl_awal1),DATE(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + 5 DAY))), IFNULL(a.bayar,0), 0) AS under65,
					IF(DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) > DATEDIFF(DATE(@tgl_awal1),DATE(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + 5 DAY))), IFNULL(a.bayar,0), 0) AS over65*/
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) >= a.tanggal, IFNULL(a.bayar,0), 0) AS under65,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) < a.tanggal, IFNULL(a.bayar,0), 0) AS over65			   
					FROM (       
						(
							SELECT d.kode_fj, (b.tgl_dokumen) AS tanggal, a.bayar_mu AS bayar -- tanggal sebeleumnya adalah tgl_ttp, diganti menjadi tanggal dokumen
								FROM tb_d_penerimaan a
									LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
									LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
							   WHERE (b.tgl_dokumen BETWEEN @tgl_awal AND @tgl_ppi) AND d.kode_penjual LIKE @kode_sales -- Perubahan
								 AND (IFNULL(b.kosong, "") = "") 
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)
						UNION ALL
						(
							SELECT d.kode_fj, (b.tgl_pengakuan) AS tanggal, a.bayar_mu AS bayar
								FROM tb_d_penerimaan a
									LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
									LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
							   WHERE (b.tgl_pengakuan BETWEEN @tgl_awal AND @tgl_ppi) AND d.kode_penjual LIKE @kode_sales -- Perubahan
								 AND (b.kosong = "C")
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)
						UNION ALL
						(
							SELECT a.kode_fj, (a.tgl_mk) AS tanggal, a.netto_mu bayar
								FROM tb_m_mk a 
									LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj 
							   WHERE (a.tgl_mk BETWEEN @tgl_awal AND @tgl_ppi) AND a.kode_sales LIKE @kode_sales
								 -- AND (d.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir) perubahan dari tgl_fj ke tgl_trxfj
								 AND (d.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
						)     
					    ) a  
						LEFT JOIN tb_m_fj mf ON mf.kode_fj = a.kode_fj
						LEFT JOIN tb_m_termin t ON t.kode_termin=mf.kode_termin
			    )a
				LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
				LEFT JOIN tb_d_fj d ON d.kode_fj = a.kode_fj
				LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
				-- LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10
				LEFT JOIN (
					SELECT a.* 
						FROM tb_d_sales_spv a 
					   WHERE a.tipe = 'IN'
						AND ( SELECT MAX(tgl_inout) AS tglin 
							     FROM tb_d_sales_spv 
							  WHERE tipe = 'IN' AND status = 'Y'
							  GROUP BY tipe
						    ) = a.tgl_inout
						AND a.status = 'Y'
					   GROUP BY a.tipe		    
				)bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN (
				      SELECT a.*, b.jabatan 
					     FROM tb_d_sales a
						  LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
					 WHERE b.jabatan <> 'Telesales'
				)cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
				LEFT JOIN (
				    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
				) hp ON hp.kode_cust = a.kode_cust
		      WHERE -- a.tgl_fj BETWEEN @tgl_awal AND @tgl_akhir perubahan dari tgl_fj ke tgl_trxfj
			    a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
		            AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
		            AND LOWER(c.tipe) <> 'cabang'
		            AND i.tipe='Persediaan'
		      GROUP BY a.no_fj, a.jumlah, a.tgl_ppi ASC
		)
		UNION ALL
		(
		SELECT IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(m.tgl_mk, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
				 ),'-'
			      ) AS sales_spv,
			m.kode_sales AS kode_penjual,
			-- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk,
			m.kode_mk AS kode_fj, m.no_mk AS no_fj, m.tgl_mk AS tgl_trxfj, 
			'' tgl_ppi, '' AS umur, (IFNULL(m.netto_mu,0))*-1 AS jumlah,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m1,
		        (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m2,
		        (IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(m.netto_mu,0),0)) AS realisasi_penjualan_m3,
		        0.0000 AS sni,
			0 AS realisasi_penjualan65_m1,
			0 AS realisasi_penjualan65_m2,
			0 AS realisasi_penjualan65_m3, -- select * from tb_m_mk 
			0.0000 AS sisa_sni
			FROM tb_d_mk d
				LEFT JOIN tb_m_mk m ON m.kode_mk=d.kode_mk
				LEFT JOIN tb_m_sales s ON s.kode_sales=m.kode_sales
				LEFT JOIN tb_m_cust c ON c.kode_cust=m.kode_cust
				LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
				-- LEFT JOIN tb_d_insentif_jenis j ON j.grp=i.grp AND j.kelompok=i.kustom10 
				LEFT JOIN (
					SELECT a.* 
						FROM tb_d_sales_spv a 
					    WHERE a.tipe = 'IN'
						  AND ( SELECT MAX(tgl_inout) AS tglin 
								FROM tb_d_sales_spv 
							    WHERE tipe = 'IN' AND status = 'Y'
							    GROUP BY tipe
						       ) = a.tgl_inout
						  AND a.status = 'Y'
					    GROUP BY a.tipe		    
				)bb ON bb.kode_salesman = m.kode_sales
				LEFT JOIN (
					SELECT a.*, b.jabatan 
						FROM tb_d_sales a
							LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
						WHERE b.jabatan <> 'Telesales'
				)cc ON cc.kode_salesman = m.kode_sales
				LEFT JOIN (
				    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
				) hp ON hp.kode_cust = m.kode_cust  
			WHERE m.tgl_mk BETWEEN @tgl_awal AND @tgl_akhir
			      AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
			      AND LOWER(c.tipe) <> 'cabang'
			      AND i.tipe='Persediaan'
			-- GROUP BY m.kode_sales, CAST(IFNULL(j.produk,@defproduk) AS CHAR(10))
		)
	     )a

)
# ================ End Pencapaian Penjualan ================ 
UNION ALL
# ================ Data Penjualan Yang Belum Terealisasi ================ 
(
SELECT a.sales_spv, a.kode_penjual AS kode_sales, '' AS produk, '3' AS jenis, 
       a.kode_fj AS kode_dokumen, a.no_fj AS no_dokumen, -- a.tgl_fj AS tgl_dokumen, perubahan dari tgl_fj ke tgl_trxfj 
       a.tgl_trxfj AS tgl_dokumen,
       a.tgl_ppi, a.umur, 
       a.jumlah, 
       b.berat AS berat, 
       0.0000 AS realisasi_penjualan_m1, 
       0.0000 AS realisasi_penjualan_m2, 
       0.0000 AS realisasi_penjualan_m3, 
       0.0000 AS sni_realisasi_penjualan,
       0.0000 AS realisasi_penjualan65_m1, 
       0.0000 AS realisasi_penjualan65_m2, 
       0.0000 AS realisasi_penjualan65_m3, 
       0.0000 AS sni_realisasi_penjualan65, 
       a.penjualan_m1, a.penjualan_m2, a.penjualan_m3, a.sni_penjualan,
       a.penjualan65_m1, a.penjualan65_m2, a.penjualan65_m3, a.sni_penjualan65 
	FROM (
		SELECT DISTINCT IFNULL(IF(DATE_FORMAT(bb.tgl_inout, "%Y-%m-%d") = DATE_FORMAT(a.tgl_trxfj, "%Y-%m-%d"),bb.kode_sales,cc.kode_sales
							  ),'-'
				       ) AS sales_spv,
			a.kode_penjual,	       
			-- CAST(IFNULL(j.produk,@defproduk) AS CHAR(10)) AS produk, 
			a.no_fj, a.kode_fj, -- a.tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
			a.tgl_trxfj,
			a.tgl_ppi, a.umur, a.jumlah,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.under65,0),0)) AS penjualan_m1,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.under65,0),0)) AS penjualan_m2,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.under65,0),0)) AS penjualan_m3,
			0 AS sni_penjualan,
			-- (IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk, @defproduk)='BESI',IFNULL(a.under65,0),0)) AS sni_penjualan,
			(IF(IFNULL(hp.plafond_baru,c.plafond) <= @plafond1,IFNULL(a.over65,0),0)) AS penjualan65_m1,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond1 AND IFNULL(hp.plafond_baru,c.plafond) <= @plafond2,IFNULL(a.over65,0),0)) AS penjualan65_m2,
			(IF(IFNULL(hp.plafond_baru,c.plafond) > @plafond2,IFNULL(a.over65,0),0)) AS penjualan65_m3,
			0 AS sni_penjualan65
			-- (IF(IFNULL(a.over65,0) > 0,IF(POSITION(' SNI' IN UPPER(i.grp)) > 0 AND IFNULL(j.produk,@defproduk)='BESI',IFNULL(a.over65,0),0),0)) AS sni_penjualan65
			FROM (
				SELECT mf.kode_cust, mf.kode_penjual, a.kode_fj, mf.no_fj AS no_fj, -- mf.tgl_fj AS tgl_fj, perubahan dari tgl_fj ke tgl_trxfj 
					mf.tgl_trxfj AS tgl_trxfj, 
					a.tanggal AS tgl_ppi, 
					DATEDIFF(DATE(a.tanggal),DATE(mf.tgl_trxfj)) AS umur, IFNULL(a.bayar,0) AS jumlah,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) >= a.tanggal, IFNULL(a.bayar,0), 0) AS under65,
					IF(ADDDATE(DATE(mf.tgl_trxfj), INTERVAL t.tempo + @od_hari DAY) < a.tanggal, IFNULL(a.bayar,0), 0) AS over65			   
					FROM (       
						SELECT a.kode_fj, (a.tgl_trxfj) AS tanggal, a.netto_mu AS bayar -- tanggal sebeleumnya adalah tgl_ttp, diganti menjadi tanggal dokumen
							FROM tb_m_fj a
						   WHERE (a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir)
							 # AND a.lunas_mu = 0     
					) a  
					LEFT JOIN tb_m_fj mf ON mf.kode_fj = a.kode_fj
					LEFT JOIN tb_m_termin t ON t.kode_termin=mf.kode_termin
			)a
			LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
			LEFT JOIN tb_d_fj d ON d.kode_fj = a.kode_fj
			LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
			LEFT JOIN (
			    SELECT a.* 
				   FROM tb_d_sales_spv a 
				WHERE a.tipe = 'IN'
				      AND ( SELECT MAX(tgl_inout) AS tglin 
						   FROM tb_d_sales_spv 
						WHERE tipe = 'IN' AND status = 'Y'
						GROUP BY tipe
				      ) = a.tgl_inout
				      AND a.status = 'Y'
				GROUP BY a.tipe		    
			)bb ON bb.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN (
			    SELECT a.*, b.jabatan 
				   FROM tb_d_sales a
					LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
				WHERE b.jabatan <> 'Telesales'
			)cc ON cc.kode_salesman = a.kode_penjual -- Perubahan Kode Sales
			LEFT JOIN (
			    SELECT hp.*, MONTH(hp.tgl_update), MONTH(@tgl_akhir) 
				   FROM tb_history_plafond hp
				WHERE MONTH(hp.tgl_update) = MONTH(@tgl_akhir) -- and hp.kode_cust = a.kode_cust
				       AND (SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust = hp.kode_cust AND MONTH(tgl_update) = MONTH(@tgl_akhir)) = hp.tgl_update
				ORDER BY hp.tgl_update DESC 
			) hp ON hp.kode_cust = a.kode_cust
		WHERE a.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
		      AND s.jabatan='Salesman' AND s.kode_sales LIKE @kode_sales
		      AND LOWER(c.tipe) <> 'cabang'
		      AND i.tipe='Persediaan'
		GROUP BY a.no_fj, a.jumlah, a.tgl_ppi ASC
	)a
	LEFT JOIN (
	  SELECT d.kode_fj,
            SUM(CAST(
              
              #====== Ini yg musti diupdate untuk kembalikan kondisi januari 2023
              #====== bisa dikembalikan ke kondisi normal apabila sdh bulan 7-2023 keatas
              #IF(DATE_FORMAT(@tgl_awal,'%Y%m') < '202304',
              #IF(IFNULL(ic.tebal,0)>0 AND IFNULL(ic.panjang,0)>0, 
              #IFNULL(ic.tebal,0)*IFNULL(ic.tebal,0)*0.006165*IFNULL(ic.panjang,0),IFNULL(ic.berat,0))*d.qty_std,
       
              #perubahan untuk tonase 0 21-03-2025              
              #udf_berat_item(d.kode_item,0)*d.qty_std
              #baru===========
               IF( @tgl_aktonase < @tgl_awtonase,
               CASE 
               WHEN d.kode_item='ITM000004933' THEN 50*d.qty_std
               WHEN d.kode_item='ITM000005214' THEN 40*d.qty_std
               WHEN d.kode_item='ITM000002913' THEN 830*d.qty_std
               WHEN d.kode_item='ITM000002914' THEN 777*d.qty_std
               WHEN d.kode_item='ITM000004997' THEN 800*d.qty_std
               WHEN d.kode_item='ITM000004998' THEN 777*d.qty_std
               ELSE  
                   udf_berat_item(d.kode_item,0)*d.qty_std             
               END,               
                  udf_berat_item(d.kode_item,0)*d.qty_std
               )

              #)
              #==================================================================

            AS DECIMAL(16,2))) AS berat
          FROM tb_d_fj d
          LEFT JOIN tb_m_fj dm ON dm.kode_fj=d.kode_fj
          LEFT JOIN tb_m_sales ds ON ds.kode_sales = dm.kode_penjual
          LEFT JOIN tb_m_cust dc ON dc.kode_cust = dm.kode_cust
          
          #====== Ini yg musti diupdate untuk kembalikan kondisi januari 2023
          #====== bisa dikembalikan ke kondisi normal apabila sdh bulan 7-2023 keatas
          LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item
          #LEFT JOIN tb_m_item_copy ic ON ic.kode_item=d.kode_item
          #==================================================================

          WHERE dm.tgl_trxfj BETWEEN @tgl_awal AND @tgl_akhir
	    AND ds.jabatan='Salesman' AND ds.kode_sales LIKE @kode_sales
	    AND LOWER(dc.tipe) <> 'cabang'
	    AND i.tipe='Persediaan'                          
          GROUP BY d.kode_fj 			  
	) b ON b.kode_fj=a.kode_fj 
)
# ================ End Data Penjualan Yang Belum Terealisasi ================

)a
)a
	LEFT JOIN tb_m_sales b ON b.kode_sales = a.kode_sales
	LEFT JOIN tb_m_sales spv ON spv.kode_sales = a.sales_spv
)a GROUP BY a.produk, a.sales_spv
)a
-- END`;
  return dbEnt.query(selectSQL);
};
const PrepareDataGenerateKomisiBSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let data;
  if (params.param1 === 'Data.quList') {
    [data] = await DataFaQuList(dbEnt, params);
  } else if (params.param1 === 'DataFa.quInsentifJual13B') {
    [data] = await DataFaquInsentifJual13B(
      dbEnt,
      params.entitas,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.Model,
      params.iHari,
    );
  } else if (params.param1 === 'DataFa.quInsentifKunjungB') {
    console.log('AAAA')[data] = await DataFaquInsentifKunjungB(
      dbEnt,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.TargetCall,
      params.MinCall,
      params.BonusCall,
      params.TargetEfektif,
      params.MinEfektif,
      params.BonusEfektif,
      params.entitas,
    );
  } else if (params.param1 === 'DataFa.quInsentifTagih') {
    [data] = await DataFaquInsentifTagih(
      dbEnt,
      params.entitas,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.MinBonus1,
      params.Bonus1,
      params.MinBonus2,
      params.Bonus2,
      params.TargetTagih,
      params.TargetOD,
      params.BonusTagih,
      params.iHari,
    );
  } else if (params.param1 === 'DataFa.quUangSaku') {
    [data] = await DataFaquUangSaku(
      dbEnt,
      params.Bulan,
      params.Tahun,
      params.KodeSales,
      params.Kunjung,
      params.Maksimal,
    );
  }
  // else if (params.param1 === 'DataFa.quRekap') {
  //   [data] = await DataFAquRekap(dbEnt, params.Bulan, params.Tahun, params.KodeSales);
  // }
  return data;
};
const quListHardCode = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query(`SET @bulan = :bulan;`, {
    replacements: {
      bulan: params.Bulan,
    },
  });
  await dbEnt.query(`SET @tahun = :tahun;`, {
    replacements: {
      tahun: params.Tahun,
    },
  });
  await dbEnt.query(`SET @tgl_komisi= ADDDATE(DATE(CONCAT(@tahun,"-",LPAD(@bulan,2,"0"),"-01")), INTERVAL 14 DAY);`);

  let selectSql = `SELECT CAST(@tgl_komisi AS DATE ) AS tgl_komisi `;
  return dbEnt.query(selectSql);
};
module.exports = {
  ListApprovalKomisiSalesman,
  ListKomisiSalesman,
  ListOperasionalManager,
  ListSupervisor,
  ListSalesMan,
  AutoChecklistSalesman,
  HapusKomisiSalesman,
  UpdateRekeningKomisiSalesman,
  lbPeriodeTag,
  ExecuteGenerateKomisiSalesman,
  PrepareDataGenerateKomisiSalesman,
  PrepareDataGenerateKomisiBSalesman,
  quListHardCode,
};
