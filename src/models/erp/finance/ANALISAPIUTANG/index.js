
const moment = require('moment');
const { initializeBranchConnections } = require('../../../../config/orm');
const analisaPiutangAR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setTglAkhir = `SET @akhir = "${params.param1} 23:59:59";`;
  const quPiutang = `SELECT
  CAST(
  'Piutang Pelanggan' AS CHAR ( 18 )) jenis,
  b.no_cust,
  c.nama_relasi,
  c.kota,
  ra.lokasi wilayah,
  b.kelas,
  s.no_sales,
  s.nama_sales,
  a.no_fj,
  DATE_FORMAT( a.tgl_trxfj, '%d-%m-%Y' ) tgl_fj,
  YEAR ( a.tgl_trxfj ) AS tahun,
  MONTH ( a.tgl_trxfj ) AS bulan,
  (
  SELECT
    TRIM( i.grp ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS kategori,
  (
  SELECT
    TRIM( i.kustom10 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS kelompok,
  (
  SELECT
    TRIM( i.kustom4 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS merek,
  (
  SELECT
    TRIM( i.kustom9 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS pilihan1,
  (
  SELECT
    TRIM( i.kustom8 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS pilihan2,
  (
  SELECT
    TRIM( i.kustom7 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS pilihan3,
  (
  SELECT
    TRIM( i.kustom6 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS pilihan4,
  (
  SELECT
    TRIM( i.kustom5 ) 
  FROM
    tb_d_fj df
    LEFT JOIN tb_m_item i ON i.kode_item = df.kode_item 
  WHERE
    df.kode_fj = a.kode_fj 
    LIMIT 1 
  ) AS pilihan5,#  TRIM(i.grp) kategori, TRIM(i.kustom10) kelompok, TRIM(i.kustom4) merek,
#  TRIM(i.kustom9) pilihan1, 
#  TRIM(i.kustom8) pilihan2, 
#  TRIM(i.kustom7) pilihan3, 
#  TRIM(i.kustom6) pilihan4, 
#  TRIM(i.kustom5) pilihan5,
  DATE_FORMAT( ADDDATE( DATE ( a.tgl_trxfj ), INTERVAL t.tempo DAY ), '%d-%m-%Y' ) AS tgl_tempo,
  ADDDATE( DATE ( a.tgl_trxfj ), INTERVAL t.tempo DAY ) AS jatuh_tempo,
  DATE ( a.tgl_trxfj ) AS tgl_faktur,
  DATEDIFF( @akhir, a.tgl_trxfj ) umur,
IF
  (
    DATEDIFF( @akhir, a.tgl_trxfj ) BETWEEN 0 
    AND 30,
    '0 < 30 Hari',
  IF
    (
      DATEDIFF( @akhir, a.tgl_trxfj ) BETWEEN 31 
      AND 45,
      '31 < 45 Hari',
    IF
      (
        DATEDIFF( @akhir, a.tgl_trxfj ) BETWEEN 46 
        AND 60,
        '46 < 60 Hari',
      IF
        (
          DATEDIFF( @akhir, a.tgl_trxfj ) BETWEEN 61 
          AND 90,
          '61 < 90 Hari',
        IF
        ( DATEDIFF( @akhir, a.tgl_trxfj ) > 90, '> 91 Hari', '0' ))))) AS tempo,#  (IFNULL(a.netto_mu,0) - IFNULL(a.uang_muka_mu,0) - IFNULL(ac.memo_mu,0) -
#  (IF(IFNULL(ab.bayar_mu,0)>0, IFNULL(ab.bayar_mu,0),
#   IF(t.cod = 'Y' AND a.tgl_trxfj<'2008-03-01', IFNULL(a.lunas_mu,0), 0)))) AS jumlah
  (
    IFNULL( a.netto_mu, 0 ) - IFNULL( a.uang_muka_mu, 0 ) - # ============== Memo Kredit =====================
    IFNULL(( SELECT SUM( netto_mu ) FROM tb_m_mk WHERE tgl_mk <= @akhir AND kode_fj = a.kode_fj ), 0 ) - # ============== Penerimaan Piutang ==============
    (
    IF
      (
        IFNULL((
          SELECT
            SUM( aa.bayar_mu ) 
          FROM
            tb_d_penerimaan aa
            LEFT JOIN tb_m_keuangan bb ON ( bb.kode_dokumen = aa.kode_dokumen ) 
          WHERE
            aa.kode_fj = a.kode_fj 
            AND bb.tgl_dokumen <= @akhir 
          AND
          IF
            ( DATE ( @akhir )>= DATE ( bb.tgl_pengakuan ), IFNULL( bb.kosong, '' )<> 'T', TRUE ) 
            ),
          0 
        ) > 0,
        IFNULL((
          SELECT
            SUM( aa.bayar_mu ) 
          FROM
            tb_d_penerimaan aa
            LEFT JOIN tb_m_keuangan bb ON ( bb.kode_dokumen = aa.kode_dokumen ) 
          WHERE
            aa.kode_fj = a.kode_fj 
            AND bb.tgl_dokumen <= @akhir 
          AND
          IF
            ( DATE ( @akhir )>= DATE ( bb.tgl_pengakuan ), IFNULL( bb.kosong, '' )<> 'T', TRUE ) 
            ),
          0 
        ),
      IF
      ( t.cod = 'Y', IFNULL( a.lunas_mu, 0 ), 0 )))) AS jumlah,
  IFNULL( a.sales_penjual, ss.nama_sales ) AS sales_penjual,
  a.nama_om,
  a.nama_spv 
FROM
  tb_m_fj a #LEFT JOIN
#  (
#    SELECT a.kode_fj, SUM(a.bayar_mu) bayar_mu
#    FROM tb_d_penerimaan a
#    LEFT JOIN tb_m_keuangan b ON (b.kode_dokumen=a.kode_dokumen)
#    WHERE b.tgl_dokumen <= @akhir AND IF(DATE(@akhir)>=DATE(b.tgl_pengakuan),IFNULL(b.kosong,'')<>'T',TRUE)
#    GROUP BY a.kode_fj
#  ) ab ON (ab.kode_fj=a.kode_fj)
#LEFT JOIN
#  (
#    SELECT kode_fj, SUM(netto_mu) memo_mu
#    FROM tb_m_mk  
#    WHERE tgl_mk <= @akhir
#    GROUP BY kode_fj
#  ) ac ON (ac.kode_fj=a.kode_fj)
  LEFT JOIN tb_m_termin t ON ( t.kode_termin = a.kode_termin )
  LEFT JOIN tb_m_cust b ON ( b.kode_cust = a.kode_cust )
  LEFT JOIN tb_m_area ra ON ( ra.kode_area = b.kode_area )
  LEFT JOIN tb_m_sales s ON ( s.kode_sales = a.kode_sales )
  LEFT JOIN tb_m_relasi c ON ( c.kode_relasi = b.kode_relasi )
  LEFT JOIN tb_m_sales ss ON ( ss.kode_sales = a.kode_penjual ) #LEFT JOIN (
#    SELECT a.kode_fj,i.grp,i.kustom10,i.kustom4,
#           i.kustom9,i.kustom8,i.kustom7,i.kustom6,i.kustom5 
#    FROM tb_d_fj a
#    LEFT JOIN tb_m_fj b ON (b.kode_fj=a.kode_fj)    
#    LEFT OUTER JOIN tb_m_item i ON (i.kode_item=a.kode_item)
#    WHERE b.tgl_trxfj <= @akhir
#    GROUP BY a.kode_fj
#  ) i ON (i.kode_fj=a.kode_fj)`;
  const quWarkat = `SELECT
  CAST('Piutang Warkat' AS CHAR(18)) jenis, b.no_cust,c.nama_relasi,c.kota,ra.lokasi wilayah,b.kelas,
  s.no_sales, s.nama_sales,a.no_fj,DATE_FORMAT(a.tgl_trxfj,'%d-%m-%Y') tgl_fj,
  YEAR(a.tgl_trxfj) AS tahun, MONTH(a.tgl_trxfj) AS bulan,
 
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


  DATE_FORMAT(CAST(a.tgl_valuta AS DATE),'%d-%m-%Y') AS tgl_tempo,
  CAST(a.tgl_valuta AS DATE) AS jatuh_tempo,
  DATE(a.tgl_trxfj) AS tgl_faktur,
  a.umur, a.tempo, a.jumlah, a.sales_penjual, a.nama_om, a.nama_spv
FROM 
(
SELECT 
  c.kode_cust, c.kode_fj, c.no_fj, c.tgl_trxfj, a.tgl_valuta, c.kode_sales, IFNULL(c.sales_penjual,ss.nama_sales) as sales_penjual, c.nama_om, c.nama_spv,
  DATEDIFF(@akhir,c.tgl_trxfj) umur,
  IF(DATEDIFF(@akhir,c.tgl_trxfj) BETWEEN 0 AND 30,'0 < 30 Hari',
  IF(DATEDIFF(@akhir,c.tgl_trxfj) BETWEEN 31 AND 45,'31 < 45 Hari',
  IF(DATEDIFF(@akhir,c.tgl_trxfj) BETWEEN 46 AND 60,'46 < 60 Hari',
  IF(DATEDIFF(@akhir,c.tgl_trxfj) BETWEEN 61 AND 90,'61 < 90 Hari',
  IF(DATEDIFF(@akhir,c.tgl_trxfj) > 90,'> 91 Hari','0'))))) AS tempo,
  IFNULL(b.bayar_mu,0)  AS jumlah

FROM 
tb_m_keuangan a 
LEFT JOIN tb_d_penerimaan b ON (b.kode_dokumen=a.kode_dokumen)
LEFT JOIN tb_m_fj c ON (c.kode_fj=b.kode_fj)
LEFT JOIN tb_m_termin t ON t.kode_termin=c.kode_termin
LEFT JOIN tb_m_sales ss ON (ss.kode_sales=c.kode_penjual)
WHERE a.dokumen="PU"
AND 
(
a.kosong="B"
OR (a.kosong="T" AND tgl_pengakuan > @akhir)
OR (a.kosong="C" AND tgl_pengakuan > @akhir)
)
 AND a.tgl_dokumen <= @akhir 
) AS a

LEFT JOIN tb_m_cust b ON (b.kode_cust=a.kode_cust)
LEFT JOIN tb_m_area ra ON (ra.kode_area=b.kode_area)
LEFT JOIN tb_m_sales s ON (s.kode_sales=a.kode_sales)
LEFT JOIN tb_m_relasi c ON (c.kode_relasi=b.kode_relasi)


`;
  let quView = '';
  let whereSQL = [];
  let havingSQL = [];
  let whereOPT = [];
  if (params.param3 !== 'all') {
    const customerConditions = params.param3.split(',').map((value) => {
      return `(c.nama_relasi LIKE "%${value.trim()}%")`;
    });
    whereSQL.push(`(${customerConditions.join(' OR ')})`);
  }

  havingSQL.push('(jumlah > 0)');
  havingSQL.push('(tempo <> "0")');

  if (params.param4 !== 'all') {
    const salesConditions = params.param4.split(',').map((value) => {
      return `(s.nama_sales LIKE "%${value.trim()}%")`;
    });
    whereSQL.push(`(${salesConditions.join(' OR ')})`);
  }
  if (params.param5 !== 'all') {
    const ketegoriConditions = params.param5.split(',').map((value) => {
      return `(kategori  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${ketegoriConditions.join(' OR ')})`);
  }
  if (params.param6 !== 'all') {
    const kelompokConditions = params.param6.split(',').map((value) => {
      return `(kelompok  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${kelompokConditions.join(' OR ')})`);
  }
  if (params.param7 !== 'all') {
    const merkConditions = params.param7.split(',').map((value) => {
      return `(merek  LIKE "%${value.trim()}%")`;
    });
    havingSQL.push(`(${merkConditions.join(' OR ')})`);
  }
  if (params.param8 !== 'all') {
    havingSQL.push(`(umur > ${params.param8})`);
  }
  if (params.param9 !== 'all') {
    if (params.param9 == 1) {
      whereSQL.push('(lower(b.tipe2) like "%lokal%")');
    } else if (params.param9 == 2) {
      whereSQL.push('(lower(b.tipe2) like "%grup%")');
    }
  }

  if (params.param10 !== 'all') {
    whereOPT.push(`(jatuh_tempo <= " ${params.param10} 23:59:59")`);
  }

  if (params.param11 !== 'all') {
    whereOPT.push(`(tgl_faktur between "${params.param11}" and "${params.param12} 23:59:59")`);
  }

  const finalWhereSQL = whereSQL.length > 0 ? whereSQL.join(' AND ') : '1=1';
  const finalHavingSQL = havingSQL.length > 0 ? havingSQL.join(' AND ') : '1=1';
  const whereOPTSQL = whereOPT.length > 0 ? whereOPT.join(' AND ') : '1=1';
  if (params.param2 == 0) {
    quView += `
    SELECT * FROM (
      (
        ${quPiutang}
        WHERE (a.tgl_trxfj <= @akhir) AND ${finalWhereSQL}
        HAVING ${finalHavingSQL}
      )
      UNION ALL
      (
        ${quWarkat}
        WHERE (a.tgl_trxfj <= @akhir) AND ${finalWhereSQL}
        HAVING ${finalHavingSQL}
      )
    ) a ${whereOPTSQL ? 'WHERE ' + whereOPTSQL : ''}
  `;
  } else if (params.param2 == 1) {
    quView += `
    ${quPiutang}
    WHERE (a.tgl_trxfj <= @akhir) AND ${finalWhereSQL}
    HAVING ${finalHavingSQL} ${whereOPTSQL ? 'AND ' + whereOPTSQL : ''}
  `;
  } else if (params.param2 == 2) {
    quView += `
    ${quWarkat}
    WHERE (a.tgl_trxfj <= @akhir) AND ${finalWhereSQL}
    HAVING ${finalHavingSQL} ${whereOPTSQL ? 'AND ' + whereOPTSQL : ''}
  `;
  }

  return dbEnt.query(setTglAkhir).then(() => dbEnt.query(quView));
};

module.exports = {
  analisaPiutangAR,
};
