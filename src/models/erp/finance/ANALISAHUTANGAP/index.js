const { initializeBranchConnections } = require('../../../../config/orm');

const AnalisaHutangAP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setTglAkhir = `SET @akhir = "${params.param1} 23:59:59";`;
  const quHutang = `SELECT 
  CAST('Hutang Supplier' AS CHAR(18)) jenis, s.no_supp,r.nama_relasi,s.kelas,
  a.no_fb, DATE_FORMAT(a.tgl_fb,'%d-%m-%Y') tgl_fb,
  YEAR(a.tgl_fb) AS tahun, MONTH(a.tgl_fb) AS bulan,

  (SELECT TRIM(i.grp) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS kategori,
  (SELECT TRIM(i.kustom10) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS kelompok,
  (SELECT TRIM(i.kustom4) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS merek,
  (SELECT TRIM(i.kustom9) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS pilihan1,
  (SELECT TRIM(i.kustom8) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS pilihan2,
  (SELECT TRIM(i.kustom7) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS pilihan3,
  (SELECT TRIM(i.kustom6) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS pilihan4,
  (SELECT TRIM(i.kustom5) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=a.kode_fb LIMIT 1) AS pilihan5,
   
  IF(DATEDIFF(@akhir,a.tgl_fb) BETWEEN 0 AND 30,'0 < 30 Hari',
  IF(DATEDIFF(@akhir,a.tgl_fb) BETWEEN 31 AND 60,'31 < 60 Hari',
  IF(DATEDIFF(@akhir,a.tgl_fb) BETWEEN 61 AND 90,'61 < 90 Hari',
  IF(DATEDIFF(@akhir,a.tgl_fb) > 90,'> 91 Hari','0')))) AS tempo,

  IFNULL(a.netto_mu,0)-(
  # ==================== Pembayaran Hutang ===============
  IFNULL((
    SELECT SUM(aa.bayar_mu) FROM tb_d_pembayaran aa
    LEFT JOIN tb_m_keuangan bb ON (bb.kode_dokumen=aa.kode_dokumen)
    WHERE aa.kode_fb=a.kode_fb
      AND bb.tgl_dokumen <= @akhir 
      AND IF(DATE(@akhir) >= DATE(bb.tgl_pengakuan),IFNULL(bb.kosong,'')<>'T',TRUE)
  ),0) +
  # ==================== Memo Debet ======================
  IFNULL((
  SELECT SUM(dd.jumlah_mu) FROM tb_m_mpb mm
  LEFT OUTER JOIN tb_d_mpb dd ON dd.kode_mpb = mm.kode_mpb
  LEFT OUTER JOIN tb_d_fb aa ON aa.kode_lpb=dd.kode_lpb AND aa.id_lpb=dd.id_lpb
  WHERE aa.kode_fb=a.kode_fb AND mm.tgl_mpb <= @akhir
  ),0)  
  ) AS jumlah

FROM 
tb_m_fb a
LEFT JOIN tb_m_supp s ON (s.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)`;
  const quWarkat = `SELECT 
  CAST('Hutang Warkat' AS CHAR(18)) jenis, s.no_supp,r.nama_relasi,s.kelas,
  c.no_fb, DATE_FORMAT(c.tgl_fb,'%d-%m-%Y') tgl_fb, 
  YEAR(c.tgl_fb) AS tahun, MONTH(c.tgl_fb) AS bulan,

#  TRIM(i.grp) kategori, 
#  TRIM(i.kustom10) kelompok, 
#  TRIM(i.kustom4) merek,
#  TRIM(i.kustom9) pilihan1, 
#  TRIM(i.kustom8) pilihan2, 
#  TRIM(i.kustom7) pilihan3, 
#  TRIM(i.kustom6) pilihan4, 
#  TRIM(i.kustom5) pilihan5,

  (SELECT TRIM(i.grp) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS kategori,
  (SELECT TRIM(i.kustom10) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS kelompok,
  (SELECT TRIM(i.kustom4) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS merek,
  (SELECT TRIM(i.kustom9) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS pilihan1,
  (SELECT TRIM(i.kustom8) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS pilihan2,
  (SELECT TRIM(i.kustom7) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS pilihan3,
  (SELECT TRIM(i.kustom6) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS pilihan4,
  (SELECT TRIM(i.kustom5) FROM tb_d_fb df
   LEFT JOIN tb_m_item i ON i.kode_item=df.kode_item
   WHERE df.kode_fb=c.kode_fb LIMIT 1) AS pilihan5,

  IF(DATEDIFF(@akhir,c.tgl_fb) BETWEEN 0 AND 30,'0 < 30 Hari',
  IF(DATEDIFF(@akhir,c.tgl_fb) BETWEEN 31 AND 60,'31 < 60 Hari',
  IF(DATEDIFF(@akhir,c.tgl_fb) BETWEEN 61 AND 90,'61 < 90 Hari',
  IF(DATEDIFF(@akhir,c.tgl_fb) > 90,'> 91 Hari','0')))) AS tempo,
  IFNULL(b.bayar_mu,0)  AS jumlah  

FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_pembayaran b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fb c ON (c.kode_fb=b.kode_fb)
LEFT JOIN tb_m_supp s ON (s.kode_supp=a.kode_supp)
LEFT JOIN tb_m_relasi r ON (r.kode_relasi=s.kode_relasi)`;
  const quJurnal = `SELECT
  CAST('Hutang Warkat' AS CHAR(18)) jenis, s.no_supp,r.nama_relasi,s.kelas,
  'JURNAL' AS no_fb, DATE_FORMAT(j.tgl_dokumen,'%d-%m-%Y') tgl_fb, 
   YEAR(j.tgl_dokumen) AS tahun, MONTH(j.tgl_dokumen) AS bulan,
  'JURNAL' kategori, 
  'JURNAL' kelompok, 
  'JURNAL' merek,
  'JURNAL' pilihan1, 
  'JURNAL' pilihan2, 
  'JURNAL' pilihan3, 
  'JURNAL' pilihan4, 
  'JURNAL' pilihan5,
  "0 < 30 Hari" AS tempo,
  SUM(IFNULL(jumlah_mu,0)*-1) AS jumlah

FROM
tb_d_jurnal j
LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=j.kode_subledger
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
`;

  let quView = '';
  let whereSQL = ['(lower(s.tipe) like "%%")'];
  let havingSQL = ['(jumlah > 0) and (tempo <> "0")'];
  let havingSQL2 = ['(jumlah <> 0)'];
  // PARAMETER


  if (params.param3 !== 'all') {
    const suppNameConditions = params.param3.split(',').map((value) => {
      return `(r.nama_relasi LIKE "%${value.trim()}%")`;
    });
    whereSQL.push(`(${suppNameConditions.join(' OR ')})`);
  }
  if (params.param4 !== 'all') {
    const ketegoriConditions = params.param4.split(',').map((value) => {
      return `(kategori  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${ketegoriConditions.join(' OR ')})`);
    havingSQL2.push(`(${ketegoriConditions.join(' OR ')})`);
  }
  if (params.param5 !== 'all') {
    const kelompokConditions = params.param5.split(',').map((value) => {
      return `(kelompok  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${kelompokConditions.join(' OR ')})`);
    havingSQL2.push(`(${kelompokConditions.join(' OR ')})`);
  }
  if (params.param6 !== 'all') {
    const merkConditions = params.param6.split(',').map((value) => {
      return `(merek  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${merkConditions.join(' OR ')})`);
    havingSQL2.push(`(${merkConditions.join(' OR ')})`);
  }
  // Final Parameter
  const finalWhereSQL = whereSQL.length > 0 ? whereSQL.join(' AND ') : '1=1';
  const finalHavingSQL = havingSQL.length > 0 ? havingSQL.join(' AND ') : '1=1';
  const finalHavingSQL2 = havingSQL2.length > 0 ? havingSQL2.join(' AND ') : '1=1';

  if (params.param2 == 0) {
    console.log(finalHavingSQL, finalWhereSQL);
    quView += `SELECT * FROM ((
     ${quHutang}
     WHERE  ${finalWhereSQL}
      and a.tgl_fb <= @akhir
     HAVING  ${finalHavingSQL}
     ) UNION ALL (
     ${quWarkat}
     WHERE  ${finalWhereSQL}
      and a.tgl_dokumen <= @akhir and  
                     a.dokumen="BB" and (  
                     a.kosong="W"  
                     or (a.kosong="T" AND tgl_pengakuan > @akhir)  
                     or (a.kosong="C" AND tgl_pengakuan > @akhir) ) 
     HAVING ${finalHavingSQL}
     ) 
      UNION ALL (
     ${quJurnal}
     WHERE  ${finalWhereSQL}
      and j.dokumen<>"BB"  
                     and j.kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)  
                     and j.tgl_dokumen <= @akhir
     GROUP BY j.kode_subledger
     HAVING ${finalHavingSQL2}
      )
     ) a`;
  } else if (params.param2 == 1) {
    quView += `${quHutang}
    WHERE ${finalWhereSQL}
     and a.tgl_fb <= @akhir
    HAVING   ${finalHavingSQL}`;
  } else if (params.param2 == 2) {
    quView += `SELECT * FROM ((
    ${quWarkat}
    WHERE   ${finalWhereSQL}
     and a.tgl_dokumen <= @akhir and  
                    a.dokumen="BB" and (  
                    a.kosong="W"  
                    or (a.kosong="T" AND tgl_pengakuan > @akhir)  
                    or (a.kosong="C" AND tgl_pengakuan > @akhir) ) 
    HAVING   ${finalHavingSQL}
    ) UNION ALL (
    ${quJurnal}
    WHERE   ${finalWhereSQL}
     and j.dokumen<>"BB"  
                    and j.kode_akun=(SELECT kode_akun_hutang_bg FROM tb_preferensi LIMIT 1)  
                    and j.tgl_dokumen <= @akhir
    GROUP BY j.kode_subledger
    HAVING   ${finalHavingSQL2}
    )) a`
  }

  return dbEnt.query(setTglAkhir).then(() => dbEnt.query(quView));
};

module.exports = {
  AnalisaHutangAP,
};
