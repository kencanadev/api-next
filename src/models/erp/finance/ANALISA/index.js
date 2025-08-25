const { initializeBranchConnections } = require('../../../../config/orm');
const { lastDayInPeriod, whereStr } = require('../../../../lib');
const moment = require('moment');
const AnalisaPiutangOverDue = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let newData = [];
  const TGL = lastDayInPeriod(params.param1 + params.param2);
  let conditions = [`a.tgl_trxfj <= @akhir and DATEDIFF(@akhir,a.tgl_trxfj) > ${params.param4} and b.tipe <> "Cabang"`];
  let HavingSQL = ['(jumlah > 0)'];
  selectSql = `
        SELECT 
  YEAR(@akhir) AS tahun, MONTH(@akhir) AS bulan,
  b.no_cust,c.nama_relasi,c.kota,ra.lokasi wilayah,
  s.no_sales, s.nama_sales, a.no_fj, DATE_FORMAT(a.tgl_trxfj,'%d-%m-%Y') tgl_fj,

#  TRIM(i.grp) kategori, 
#  TRIM(i.kustom10) kelompok, 
#  TRIM(i.kustom4) merek,
#  TRIM(i.kustom9) pilihan1, 
#  TRIM(i.kustom8) pilihan2, 
#  TRIM(i.kustom7) pilihan3, 
#  TRIM(i.kustom6) pilihan4, 
#  TRIM(i.kustom5) pilihan5,

  (SELECT TRIM(i.grp) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS kategori,
  (SELECT TRIM(i.kustom10) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS kelompok,
  (SELECT TRIM(i.kustom4) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS merek,
  (SELECT TRIM(i.kustom9) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS pilihan1,
  (SELECT TRIM(i.kustom8) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS pilihan2,
  (SELECT TRIM(i.kustom7) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS pilihan3,
  (SELECT TRIM(i.kustom6) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS pilihan4,
  (SELECT TRIM(i.kustom5) FROM tb_d_fj df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fj=a.kode_fj LIMIT 1) AS pilihan5,

#  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(ac.memo_mu,0) -
#  (IF(IFNULL(ab.bayar_mu,0)>0, IFNULL(ab.bayar_mu,0),
#   IF(t.cod = 'Y' AND a.tgl_trxfj<'2008-03-01', IFNULL(a.lunas_mu,0), 0)))) AS jumlah

  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - 
  # ============== Memo Kredit =====================
  IFNULL((SELECT SUM(netto_mu)
          FROM tb_m_mk  
          WHERE tgl_mk <= @akhir AND kode_fj=a.kode_fj
  ),0) -
  # ============== Penerimaan Piutang ==============
  (IF(
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @akhir 
      AND IF(DATE(@akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) >0, 
  IFNULL((
    SELECT SUM(aa.bayar_mu) 
    FROM tb_d_penerimaan aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fj=a.kode_fj
      AND bb.tgl_dokumen <= @akhir 
      AND IF(DATE(@akhir)>=DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0),
  IF(t.cod = 'Y', IFNULL(a.lunas_mu,0), 0)))) AS jumlah

FROM tb_m_fj a
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
#    FROM tb_d_penerimaan a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#    WHERE b.tgl_dokumen <= @akhir AND IF(DATE(@akhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
#    GROUP BY a.kode_fj
#  ) ab ON (ab.kode_fj=a.kode_fj)
#LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.jumlah_mu) memo_mu
#    FROM tb_d_mk a
#    LEFT JOIN tb_m_mk b ON (b.kode_mk=a.kode_mk)
#    WHERE b.tgl_mk <= @akhir
#    GROUP BY a.kode_fj
#  ) ac ON (ac.kode_fj=a.kode_fj)
LEFT JOIN tb_m_termin t ON (t.kode_termin=a.kode_termin)
LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
LEFT JOIN tb_m_area ra ON (ra.kode_area=b.kode_area)
LEFT JOIN tb_m_sales s ON (s.kode_sales=a.kode_sales)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)
#LEFT JOIN (
#    SELECT a.kode_fj,i.grp,i.kustom10,i.kustom4,
#           i.kustom9,i.kustom8,i.kustom7,i.kustom6,i.kustom5 
#    FROM tb_d_fj a
#    LEFT JOIN tb_m_fj b ON (b.kode_fj=a.kode_fj)    
#    LEFT OUTER JOIN tb_m_item i ON (i.kode_item=a.kode_item)
#    WHERE b.tgl_trxfj <= @akhir
#    GROUP BY a.kode_fj
#  ) i ON (i.kode_fj=a.kode_fj) 

WHERE 
   `;
  if (params.param5 !== 'all') {
    conditions.push(whereStr(params.param5, 'c.nama_relasi'));
  }
  if (params.param6 !== 'all') {
    conditions.push(whereStr(params.param6, 's.nama_sales'));
  }
  if (params.param7 !== 'all') {
    HavingSQL.push(whereStr(params.param7, 'kategori'));
  }
  if (params.param8 !== 'all') {
    HavingSQL.push(whereStr(params.param8, 'kelompok'));
  }
  if (params.param9 !== 'all') {
    HavingSQL.push(whereStr(params.param9, 'merek'));
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  if (HavingSQL.length > 0) {
    selectSql += ' HAVING ' + HavingSQL.join(' AND ');
  }
  for (let i = 0; i < params.param3; i++) {
    const TGL = lastDayInPeriod(`${params.param2 + params.param1}`);
    const setAkhir = ` SET @akhir = ADDDATE("${moment(TGL).format('YYYY-MM-DD')} 23:59:59" , INTERVAL ${
      i * -1
    } MONTH);`;
    console.log('IIII :', i);
    const [data] = await dbEnt.query(setAkhir).then(() => dbEnt.query(selectSql));
    if (data.length > 0) {
      data.map((item) => newData.push(item));
    }
  }
  return [newData];
};

const AnalisaPembayaranHutang = async (ent, params) => {
  try {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }

    let conditions = [];
    const setawal = `SET @awal="${params.param1}";`;
    const setakhir = `SET @akhir="${params.param2} 23:59:59";`;
    selectSql = `
        SELECT a.nama_relasi AS supplier, 
         a.no_fb AS no_faktur,a.no_dokumen,a.no_ref,a.no_warkat, 
         IF(NOT(a.kosong="P" OR a.kosong="K"), 
           IF(a.kosong = "C",DATEDIFF(DATE(a.tgl_pengakuan),DATE(a.tgl_fb)),DATEDIFF(DATE(a.tgl_valuta),DATE(a.tgl_fb))), 
           DATEDIFF(DATE(a.tgl_dokumen),DATE(a.tgl_fb)) 
         ) AS umur, 
         IF(NOT(a.kosong="P" OR a.kosong="K"), 
           IF(a.kosong = "C",DATEDIFF(DATE(a.tgl_pengakuan),DATE(a.tgl_fb)),DATEDIFF(DATE(a.tgl_valuta),DATE(a.tgl_fb))), 
           DATEDIFF(DATE(a.tgl_dokumen),DATE(a.tgl_fb)) 
         ) /*- IFNULL(a.batas,0)*/ AS odb, 
         YEAR(a.tgl_fb) AS tahun, MONTH(a.tgl_fb) AS bulan, 
         DATE_FORMAT(a.tgl_fb,"%d-%m-%Y") tgl_faktur, 
         DATE_FORMAT(a.tgl_dokumen,"%d-%m-%Y") tgl_dokumen, 
         DATE_FORMAT(a.tgl_ref,"%d-%m-%Y") tgl_ref, 
         DATE_FORMAT( 
           CAST(IF(NOT(a.kosong="P" OR a.kosong="K"), 
                IF(a.kosong="C",a.tgl_pengakuan,a.tgl_valuta),NULL) AS DATETIME),"%d-%m-%Y") tgl_warkat, 
         DATE_FORMAT(a.tgl_pengakuan,"%d-%m-%Y") tgl_cair, 
    st AS jenis, 
    IFNULL(bayar,0) AS jumlah 
  FROM 
  ( 
  ( 
  SELECT r.nama_relasi, 
         IF(b.kosong="W","Warkat",IF(b.kosong="T","Warkat Tolak",IF(b.kosong="C","Warkat Cair", 
           IF(TRIM(IFNULL(b.no_warkat,""))<>"","Transfer","Tunai")))) AS st, 
         b.kosong, b.no_dokumen,b.tgl_dokumen, b.tgl_ttp AS tgl_ref, b.no_ttp AS no_ref, b.no_warkat, 
         b.tgl_valuta, b.tgl_pengakuan, 
         d.no_fb, d.tgl_fb, d.netto_mu, a.bayar_mu bayar 
  FROM tb_d_pembayaran a 
  LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen 
  LEFT JOIN tb_m_fb d ON d.kode_fb=a.kode_fb 
  LEFT JOIN tb_m_supp s ON s.kode_supp = d.kode_supp 
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
  WHERE (b.tgl_dokumen BETWEEN @awal AND @akhir) 
  ORDER BY b.tgl_dokumen 
  ) 
  UNION ALL 
  ( 
  SELECT r.nama_relasi, 
         "Memo Debet" AS st, 
         NULL AS kosong, a.no_mpb AS no_dokumen, a.tgl_mpb AS tgl_dokumen, 
         NULL AS no_warkat, NULL AS tgl_reff,NULL AS no_reff, 
         NULL AS tgl_valuta, NULL AS tgl_pengakuan, 
         d.no_fb, d.tgl_fb, d.netto_mu, a.netto_rp bayar 
  FROM tb_m_mpb a 
  LEFT JOIN ( 
    SELECT DISTINCT a.kode_mpb,b.kode_fb 
    FROM tb_d_mpb a 
    LEFT JOIN tb_d_fb b ON b.kode_lpb=a.kode_lpb) b ON b.kode_mpb = a.kode_mpb 
  LEFT JOIN tb_m_fb d ON d.kode_fb = b.kode_fb 
  LEFT JOIN tb_m_supp s ON s.kode_supp = a.kode_supp 
  LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
  WHERE (a.tgl_mpb BETWEEN @awal AND @akhir) 
  ORDER BY a.tgl_mpb 
  ) 
  ) a WHERE
   `;
    if (params.param4 !== 'all') {
      conditions.push(whereStr(params.param4, 'a.nama_relasi'));
    }
    if (params.param5 !== 'all') {
      conditions.push(whereStr(params.param5, 'a.nama_sales'));
    }
    if (params.param6 !== 'all') {
      conditions.push(whereStr(params.param6, 'a.kolektor'));
    }
    if (params.param7 !== 'all') {
      conditions.push(whereStr(params.param7, 'a.kategori'));
    }
    if (params.param8 !== 'all') {
      conditions.push(whereStr(params.param8, 'a.kelompok'));
    }
    if (params.param9 !== 'all') {
      conditions.push(whereStr(params.param9, 'a.merek'));
    }
    if (conditions.length > 0) {
      selectSql += conditions.join(' AND ');
    } else {
      selectSql += '1';
    }
    selectSql += ` ORDER BY no_dokumen,no_faktur`;
    if (params.param3 == 1) {
      selectSql += ` HAVING odb>0`;
    }
    return dbEnt
      .query(setawal)
      .then(() => dbEnt.query(setakhir))
      .then(() => dbEnt.query(selectSql));
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  AnalisaPiutangOverDue,
  AnalisaPembayaranHutang,
};
