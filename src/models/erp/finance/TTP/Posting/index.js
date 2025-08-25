const { dbKCNAPI } = require('../../../../../config/fasdbs');
const moment = require('moment');
const { getSp_GenerateUcode, auditOtomatis, getSp_GenerateUcodeAU, getSp_GenerateUcodePU } = require('../../../global');
const { initializeBranchConnections } = require('../../../../../config/orm');
const getListPostingTTP = async (params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[params.entitas];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT
            a.kode_dokumen,
            a.no_ttp,
            a.tgl_ttp,
            r.nama_relasi,
            s.nama_sales,
            a.jml_faktur,
            a.jml_titipan,
            a.jml_bayar,
            a.nilai_tunai,
            a.nilai_transfer,
            a.nilai_warkat,
            a.nilai_titipan,
            a.nilai_bulat,
            a.jml_terima,
            a.filegambar_tunai,
            a.filegambar_transfer,
            a.filegambar_warkat,
            a.filegambar_ttp,
            a.filegambar_scan,
            IFNULL( t.filegambar, '' ) AS filegambar_ttd,
            a.proses,
            a.userid_proses,
            a.tgl_proses,
            a.ttd,
            a.catatan,
            a.kode_cust,
            a.kode_sales,
            IF
            ( IFNULL( a.filegambar_ttp, '' )= '', 'N', 'Y' ) AS tombol_ttp,
            IF
            ( IFNULL( t.filegambar, '' )= '', 'N', 'Y' ) AS tombol_ttd,
            a.cetak_ulang,
            a.app_cetak_ulang,
            a.ket_cetak_ulang,
            a.filegambar_cetak_ulang,
            a.batal,
            a.app_batal,
            a.ket_batal,
            a.filegambar_batal 
        FROM
            tb_m_keuangan_mbl a
            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
            LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
            LEFT JOIN ( SELECT DISTINCT kode_dokumen, filegambar FROM tb_images WHERE dokumen = 'CS' AND id_dokumen = 4 ) t ON t.kode_dokumen = c.kode_cust
        WHERE
    `;
  if (params.param1 !== 'all') {
    conditions.push(`a.no_ttp LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`a.tgl_ttp BETWEEN '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }

  if (params.param4 !== 'all') {
    conditions.push(`r.nama_relasi LIKE '${params.param4}%'`);
  }

  if (params.param5 !== 'all') {
    conditions.push(`s.nama_sales LIKE '${params.param5}%'`);
  }
  if (params.param6 === 'N') {
    conditions.push(`a.proses like "N"`);
  } else if (params.param6 === 'Y') {
    conditions.push(`a.proses like "Y"`);
  }
  if (params.param7 === 'N') {
    conditions.push(`a.cetak_ulang like "N"`);
  } else if (params.param7 === 'Y') {
    conditions.push(`a.cetak_ulang like "Y"`);
  }
  if (params.param8 === 'N') {
    conditions.push(`a.batal like "N"`);
  } else if (params.param8 === 'Y') {
    conditions.push(`a.batal like "Y"`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        no_ttp;
    `;

  return dbEnt.query(selectSql);
};
const getListPostingTTPByKode = async (params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[params.entitas];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT
            a.kode_dokumen,
            a.no_ttp,
            a.tgl_ttp,
            r.nama_relasi,
            s.nama_sales,
            a.jml_faktur,
            a.jml_titipan,
            a.jml_bayar,
            a.nilai_tunai,
            a.nilai_transfer,
            a.nilai_warkat,
            a.nilai_titipan,
            a.nilai_bulat,
            a.jml_terima,
            a.filegambar_tunai,
            a.filegambar_transfer,
            a.filegambar_warkat,
            a.filegambar_ttp,
            a.filegambar_scan,
            IFNULL( t.filegambar, '' ) AS filegambar_ttd,
            a.proses,
            a.userid_proses,
            a.tgl_proses,
            a.ttd,
            a.catatan,
            a.kode_cust,
            a.kode_sales,
            IF
            ( IFNULL( a.filegambar_ttp, '' )= '', 'N', 'Y' ) AS tombol_ttp,
            IF
            ( IFNULL( t.filegambar, '' )= '', 'N', 'Y' ) AS tombol_ttd,
            a.cetak_ulang,
            a.app_cetak_ulang,
            a.ket_cetak_ulang,
            a.filegambar_cetak_ulang,
            a.batal,
            a.app_batal,
            a.ket_batal,
            a.filegambar_batal 
        FROM
            tb_m_keuangan_mbl a
            LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
            LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
            LEFT JOIN tb_m_sales s ON s.kode_sales = a.kode_sales
            LEFT JOIN ( SELECT DISTINCT kode_dokumen, filegambar FROM tb_images WHERE dokumen = 'CS' AND id_dokumen = 4 ) t ON t.kode_dokumen = c.kode_cust
        WHERE
    `;
  if (params.param1 !== 'all') {
    conditions.push(`a.kode_dokumen = '${params.param1}'`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        no_ttp;
    `;

  return dbEnt.query(selectSql);
};
const getMasterPostingTTP = async (params) => {
  const dbPools = await initializeBranchConnections();

  const dbEnt = dbPools.pools[params.entitas];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  // prettier-ignore
  //     const selectSql = `
  //         SELECT
  //   a.dok,
  //   a.id,
  //   a.jenis,
  //   a.no_dokumen,
  //   a.bank_tujuan,
  // IF
  //   (
  //     a.jenis = "C",
  //     "Tunai",
  //   IF
  //     (
  //       a.jenis = "T",
  //       "Transfer",
  //     IF
  //       (
  //         a.jenis = "W",
  //         "Warkat",
  //       IF
  //       ( a.jenis = "U", "Titipan", NULL )))) AS bayar,
  // IF
  //   ( a.jenis = "W", CONCAT( TRIM( a.bank_tujuan ), " ", TRIM( a.no_dokumen )), NULL ) AS no_warkat,
  //   CAST(
  //   IF
  //     ( a.jenis = "T" OR a.jenis = "W" OR a.jenis = "U", a.tgl_warkat, NULL ) AS DATE
  //   ) AS tgl_valuta,
  //   b.nama_bank,
  //   b.no_rekening,
  //   b.nama_rekening,
  //   a.dibayar,
  //   a.pembulatan,
  //   a.dibayar + a.pembulatan AS jumlah,
  // IF
  //   (
  //     a.jenis = "C",
  //     c.kode_akun_tunai,
  //   IF
  //     (
  //       a.jenis = "T",
  //       b.kode_akun,
  //     IF
  //       (
  //         a.jenis = "W",
  //         c.kode_akun_warkat,
  //       IF
  //       ( a.jenis = "U", c.kode_akun_titipan, NULL )))) AS kode_akun_debet,
  // IF
  //   (
  //     a.jenis = "C",
  //     c.kode_sub_tunai,
  //   IF
  //     (
  //       a.jenis = "T",
  //       NULL,
  //     IF
  //       (
  //         a.jenis = "W",
  //         c.kode_sub_piutang,
  //       IF
  //       ( a.jenis = "U", c.kode_sub_titipan, NULL )))) AS sub_akun_debet,
  // IF
  //   ( a.dok = 'BM', c.kode_akun_titipan, c.kode_akun_piutang ) AS kode_akun_kredit,
  // IF
  //   ( a.dok = 'BM', c.kode_sub_titipan, c.kode_sub_piutang ) AS sub_akun_kredit,
  //   c.kode_akun_beban_bulat,
  //   c.kode_akun_pendapatan_bulat,
  //   CAST("${params.param1}" AS CHAR ( 12 )) AS kode_dokumen,
  //   0 AS api_id,
  //   'N' AS api_pending,
  //   CAST(
  //   NULL AS CHAR ( 500 )) AS api_catatan,
  //   CAST(
  //   NULL AS CHAR ( 500 )) AS api_norek,
  //   0.00 AS amount,
  // IF
  //   (
  //   IF
  //     (
  //       a.jenis = "C",
  //       f.filegambar_tunai,
  //     IF
  //       (
  //         a.jenis = "T",
  //         f.filegambar_transfer,
  //       IF
  //       ( a.jenis = "W", f.filegambar_warkat, '' )))= '',
  //     'N',
  //     'Y'
  //   ) AS tombol,
  // IF
  //   (
  //     a.jenis = "C",
  //     f.filegambar_tunai,
  //   IF
  //     (
  //       a.jenis = "T",
  //       f.filegambar_transfer,
  //     IF
  //     ( a.jenis = "W", f.filegambar_warkat, NULL ))) AS filegambar
  // FROM
  //   (
  //   SELECT
  //   IF
  //     ( kode_fj = 'TITIPAN', 'BM', 'PU' ) AS dok,
  //     id,
  //     jenis,
  //     no_dokumen,
  //     bank_tujuan,
  //     tgl_warkat,
  //     SUM( bayar_mu + pembulatan ) AS dibayar,
  //     SUM( pembulatan *- 1 ) AS pembulatan
  //   FROM
  //     tb_d_pembayaran_mbl
  //   WHERE
  //     kode_dokumen ="${params.param1}"
  //   GROUP BY
  //   IF
  //     ( kode_fj = 'TITIPAN', 'BM', 'PU' ),
  //     jenis,
  //     no_dokumen,
  //     bank_tujuan
  //   ) a
  //   LEFT JOIN tb_m_akun_bank b ON b.no_rekening = a.no_dokumen
  //   LEFT JOIN (
  //   SELECT
  //     a.kode_akun_piutang,
  //     k.kode_cust AS kode_sub_piutang,
  //     a.kode_akun_uangmukajual AS kode_akun_titipan,
  //     b.kode_subledger AS kode_sub_titipan,
  //     a.kode_akun_piutangsales AS kode_akun_tunai,
  //     c.kode_subledger AS kode_sub_tunai,
  //     a.kode_akun_piutang_bg AS kode_akun_warkat,
  //     a.kode_akun_bebbulat AS kode_akun_beban_bulat,
  //     a.kode_akun_pendbulat AS kode_akun_pendapatan_bulat
  //   FROM
  //     tb_preferensi a
  //     LEFT JOIN tb_m_keuangan_mbl k ON k.kode_dokumen ="${params.param1}"
  //     LEFT JOIN tb_m_subledger b ON b.kode_akun = a.kode_akun_uangmukajual
  //     AND b.kode_relasi = k.kode_cust
  //     LEFT JOIN tb_m_subledger c ON c.kode_akun = a.kode_akun_piutangsales
  //     AND c.kode_relasi = k.kode_sales
  //   WHERE
  //     kode IS NOT NULL
  //     LIMIT 1
  //   ) c
  //   ON TRUE LEFT JOIN tb_m_keuangan_mbl f ON f.kode_dokumen ="${params.param1}";
  //     `;
  const selectSql = `
    SELECT
    a.dok,
    a.id,
    a.jenis,
    a.no_dokumen,
    a.bank_tujuan,
  IF
    (
      a.jenis = "C",
      "Tunai",
    IF
      (
        a.jenis = "T",
        "Transfer",
      IF
        (
          a.jenis = "W",
          "Warkat",
        IF
        ( a.jenis = "U", "Titipan", NULL )))) AS bayar,
  IF
    ( a.jenis = "W", CONCAT( TRIM( a.bank_tujuan ), " ", TRIM( a.no_dokumen )), NULL ) AS no_warkat,
   
    CAST(
    IF(
        a.jenis IN ('T', 'W', 'U', 'C'),
        IF(
            a.tgl_warkat = '0000-00-00' OR a.tgl_warkat IS NULL, 
            f.tgl_ttp, 
            a.tgl_warkat
        ),
        NULL
    ) AS DATE
) AS tgl_valuta,
    b.nama_bank,
    b.no_rekening,
    b.nama_rekening,
    a.dibayar,
    a.pembulatan,
    a.dibayar + a.pembulatan AS jumlah,
  IF
    (
      a.jenis = "C",
      c.kode_akun_tunai,
    IF
      (
        a.jenis = "T",
        b.kode_akun,
      IF
        (
          a.jenis = "W",
          c.kode_akun_warkat,
        IF
        ( a.jenis = "U", c.kode_akun_titipan, NULL )))) AS kode_akun_debet,
  IF
    (
      a.jenis = "C",
      c.kode_sub_tunai,
    IF
      (
        a.jenis = "T",
        NULL,
      IF
        (
          a.jenis = "W",
          c.kode_sub_piutang,
        IF
        ( a.jenis = "U", c.kode_sub_titipan, NULL )))) AS sub_akun_debet,
  IF
    ( a.dok = 'BM', c.kode_akun_titipan, c.kode_akun_piutang ) AS kode_akun_kredit,
  IF
    ( a.dok = 'BM', c.kode_sub_titipan, c.kode_sub_piutang ) AS sub_akun_kredit,
    c.kode_akun_beban_bulat,
    c.kode_akun_pendapatan_bulat,
    CAST(
    "${params.param1}" AS CHAR ( 12 )) AS kode_dokumen,
    0 AS api_id,
    'N' AS api_pending,
    CAST(
    NULL AS CHAR ( 500 )) AS api_catatan,
    CAST(
    NULL AS CHAR ( 500 )) AS api_norek,
    0.00 AS amount,
  IF
    (
    IF
      (
        a.jenis = "C",
        f.filegambar_tunai,
      IF
        (
          a.jenis = "T",
          f.filegambar_transfer,
        IF
        ( a.jenis = "W", f.filegambar_warkat, '' )))= '',
      'N',
      'Y' 
    ) AS tombol,

  IF (
  a.jenis = "C",
  IF (a.filegambar_pendukung IS NULL OR a.filegambar_pendukung = '' OR a.filegambar_pendukung = 'null', f.filegambar_tunai, a.filegambar_pendukung),
  IF (
    a.jenis = "T",
    IF (a.filegambar_pendukung IS NULL OR a.filegambar_pendukung = '' OR a.filegambar_pendukung = 'null', f.filegambar_transfer, a.filegambar_pendukung),
    IF (
      a.jenis = "W",
      IF (a.filegambar_pendukung IS NULL OR a.filegambar_pendukung = '' OR a.filegambar_pendukung = 'null', f.filegambar_warkat, a.filegambar_pendukung),
      NULL
    )
  )
) AS filegambar
  FROM
    (
    SELECT
    IF
      ( kode_fj = 'TITIPAN', 'BM', 'PU' ) AS dok,
      id,
      jenis,
      no_dokumen,
      bank_tujuan,
      tgl_warkat,
      SUM( bayar_mu + pembulatan ) AS dibayar,
      SUM( pembulatan *- 1 ) AS pembulatan,
      filegambar_pendukung 
    FROM
      tb_d_pembayaran_mbl 
    WHERE
      kode_dokumen = "${params.param1}" 
    GROUP BY
    IF
      ( kode_fj = 'TITIPAN', 'BM', 'PU' ),
      jenis,
      no_dokumen,
      bank_tujuan 
    ) a
    LEFT JOIN tb_m_akun_bank b ON b.no_rekening = a.no_dokumen
    LEFT JOIN (
    SELECT
      a.kode_akun_piutang,
      k.kode_cust AS kode_sub_piutang,
      a.kode_akun_uangmukajual AS kode_akun_titipan,
      b.kode_subledger AS kode_sub_titipan,
      a.kode_akun_piutangsales AS kode_akun_tunai,
      c.kode_subledger AS kode_sub_tunai,
      a.kode_akun_piutang_bg AS kode_akun_warkat,
      a.kode_akun_bebbulat AS kode_akun_beban_bulat,
      a.kode_akun_pendbulat AS kode_akun_pendapatan_bulat 
    FROM
      tb_preferensi a
      LEFT JOIN tb_m_keuangan_mbl k ON k.kode_dokumen = "${params.param1}"
      LEFT JOIN tb_m_subledger b ON b.kode_akun = a.kode_akun_uangmukajual 
      AND b.kode_relasi = k.kode_cust
      LEFT JOIN tb_m_subledger c ON c.kode_akun = a.kode_akun_piutangsales 
      AND c.kode_relasi = k.kode_sales 
    WHERE
      kode IS NOT NULL 
      LIMIT 1 
    ) c
    ON TRUE LEFT JOIN tb_m_keuangan_mbl f ON f.kode_dokumen = "${params.param1}";
    `;

  return dbEnt.query(selectSql);
};
const getDetailPostingTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setID = `SET @id = 0;`;
  const selectSql = `SELECT
  @id := @id + 1 AS id_dokumen,
  a.jenis,
  a.no_dokumen,
  a.bank_tujuan,
  a.kode_fj,
  IF(a.tgl_warkat = '0000-00-00', NULL, a.tgl_warkat) as tgl_warkat,
  SUM( a.bayar_mu ) AS dibayar,
  SUM( a.pembulatan ) AS pembulatan,
  SUM( a.bayar_mu + a.pembulatan ) AS jumlah,
  f.no_fj,
  f.tgl_trxfj AS tgl_fj,
  ADDDATE( f.tgl_trxfj, t.tempo ) AS tgl_tempo,
  DATEDIFF(
    ADDDATE( f.tgl_trxfj, t.tempo ),
  CURDATE()) AS hari,
  f.netto_mu,
  IFNULL( f.netto_mu, 0 )- IFNULL( f.uang_muka_mu, 0 )- IFNULL( f.memo_mu, 0 )- IFNULL( f.lunas_mu, 0 ) AS sisa_mu 
FROM
  tb_d_pembayaran_mbl a
  LEFT JOIN tb_m_fj f ON f.kode_fj = a.kode_fj
  LEFT JOIN tb_m_termin t ON t.kode_termin = f.kode_termin 
WHERE
  a.kode_fj <> 'TITIPAN' 
AND
IF
  ( a.kode_fj = 'TITIPAN', 'BM', 'PU' )= "${params.dok}" 
  AND a.kode_dokumen = "${params.kode_dokumen}" 
  AND a.jenis = "${params.jenis}"
  AND IFNULL( a.no_dokumen, '' )= IFNULL("${params.no_dokumen}", '' ) 
  AND IFNULL( a.bank_tujuan, '' )= IFNULL("${params.bank_tujuan}", '' ) 
GROUP BY
  a.jenis,
  a.no_dokumen,
  a.bank_tujuan,
  a.kode_fj`;
  return dbEnt.query(setID).then(() => dbEnt.query(selectSql));
};

const getUpdateCatatan = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();
    const SqlQueryHeader = `UPDATE tb_m_keuangan_mbl 
          SET catatan = ?, ttd = ?
      WHERE kode_dokumen = ?`;

    const headerValues = ['catatan', 'ttd', 'kode_dokumen'];

    const headerValuesMapped = headerValues.map((a) => {
      // return body[a] !== undefined ? body[a] : null;
      return body[a] !== undefined && body[a] !== '' ? body[a] : null;
    });

    const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

    await connection.commit();
    return [headerResult];
  } catch (error) {
    if (connection) {
      await connection.rollback();
    }
    throw error;
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

const getPrefrensipostingTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT 
 a.kode_akun_piutang,
 a.kode_akun_uangmukajual AS kode_akun_titipan,
 b.kode_subledger AS kode_sub_titipan,
 a.kode_akun_piutangsales AS kode_akun_tunai,
 c.kode_subledger AS kode_sub_tunai,
 a.kode_akun_piutang_bg AS kode_akun_warkat,
 a.kode_akun_bebbulat AS kode_akun_beban_bulan,
 a.kode_akun_pendbulat AS kode_akun_pendapatan_bulat
FROM tb_preferensi a
LEFT JOIN tb_m_subledger b ON b.kode_akun=a.kode_akun_uangmukajual AND b.kode_relasi="${params.param1}"
LEFT JOIN tb_m_subledger c ON c.kode_akun=a.kode_akun_piutangsales AND c.kode_relasi="${params.param2}"
WHERE kode IS NOT NULL 
LIMIT 1

   `;
  return dbEnt.query(selectSql);
};

const getCekNoTTP = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
          select no_dokumen from tb_m_keuangan 
      where no_ttp="${param1}";
   `;
  return dbEnt.query(selectSql);
};
const patchApprovalPengajuanTTP = async (body, dbEnt) => {
  let connection;
  let quPPIM = '';
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // SQL Queries
    if (body.approve) {
      if (body.approve === 'Y') {
        quPPIM = `UPDATE tb_m_keuangan_mbl SET cetak_ulang = "N", app_cetak_ulang = "Y" WHERE kode_dokumen = ?`;
      } else {
        quPPIM = `UPDATE tb_m_keuangan_mbl SET cetak_ulang = "N", app_cetak_ulang = "T" WHERE kode_dokumen = ?`;
      }
    }
    if (body.reject) {
      if (body.reject === 'Y') {
        quPPIM = `UPDATE tb_m_keuangan_mbl SET batal = "Y", app_batal = "Y" WHERE kode_dokumen = ?`;
      } else {
        quPPIM = `UPDATE tb_m_keuangan_mbl SET batal = "N", app_batal = "T" WHERE kode_dokumen = ?`;
      }
    }
    // Values

    const quPPIMValue = [body.kode_dokumen];

    // query queries
    const quPPIMResult = await connection.query(quPPIM, quPPIMValue);

    if (!quPPIMResult) throw new Error('Gagal menyimpan Detail Customer');

    // Commit transaction if all queries are successful
    await connection.commit();
    return quPPIMResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};

const getEditTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT a.id, a.kode_dokumen, a.kode_fj, a.jenis, a.no_dokumen, a.bank_tujuan, IF ( a.tgl_warkat = '0000-00-00', NULL, a.tgl_warkat ) AS tgl_warkat, a.bayar_mu, a.pembulatan, a.filegambar, a.filegambar_pendukung, ifnull( f.no_fj, 'TITIPAN' ) AS no_fj, f.tgl_fj, f.netto_mu, IFNULL( f.netto_mu, 0 )- IFNULL( f.uang_muka_mu, 0 )- IFNULL( f.memo_mu, 0 )- IFNULL( f.lunas_mu, 0 ) AS sisa_mu, a.bayar_mu + a.pembulatan AS jumlah from tb_d_pembayaran_mbl a left join tb_m_fj f on f.kode_fj=a.kode_fj where a.kode_dokumen="${params.param1}" `;

  const data = dbEnt.query(selectSql);

  return data;
};

const patchUpdateTTP = async (body, connection) => {
  try {
    const DeleteDetail = `DELETE FROM tb_d_pembayaran_mbl WHERE kode_dokumen = ?`;
    const resultDeleteDetail = await connection.query(DeleteDetail, [body.kode_dokumen]);
    if (!resultDeleteDetail) throw new Error('Gagal menghapus Detail');

    // const delete
    const quMaster = `UPDATE tb_m_keuangan_mbl SET no_ttp = ?, tgl_ttp = ?, kode_cust = ?, nama_cust = ?, kode_sales = ?, nama_sales = ?, jml_faktur = ?, jml_titipan = ?, jml_bayar = ?, nilai_tunai = ?, nilai_transfer = ?, nilai_warkat = ?, nilai_titipan = ?, nilai_bulat = ?, jml_terima = ?, filegambar_tunai = ?, filegambar_transfer = ?, filegambar_warkat = ?, filegambar_ttp = ?, filegambar_scan = ?, tgl_scan = ?, userid_scan = ?, proses = ?, userid_proses = ?, tgl_proses = ?, ttd = ?, catatan = ? WHERE kode_dokumen = ? `;
    const quDetail = `INSERT INTO tb_d_pembayaran_mbl (kode_dokumen, kode_fj, jenis, no_dokumen, bank_tujuan, tgl_warkat, bayar_mu, pembulatan, filegambar) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const masterValue = [
      body.no_ttp,
      body.tgl_ttp,
      body.kode_cust,
      body.nama_cust,
      body.kode_sales,
      body.nama_sales,
      body.jml_faktur,
      body.jml_titipan,
      body.jml_bayar,
      body.nilai_tunai,
      body.nilai_transfer,
      body.nilai_warkat,
      body.nilai_titipan,
      body.nilai_bulat,
      body.jml_terima,
      body.filegambar_tunai,
      body.filegambar_transfer,
      body.filegambar_warkat,
      body.filegambar_ttp,
      body.filegambar_scan,
      body.tgl_scan,
      body.userid_scan,
      body.proses,
      body.userid_proses,
      body.tgl_proses,
      body.ttd,
      body.catatan,
      body.kode_dokumen,
    ];
    const resultHeader = await connection.query(quMaster, masterValue);
    // Detail
    if (body.detail) {
      for (const detail of body.detail) {
        const detailValue = [
          detail.kode_dokumen,
          detail.kode_fj,
          detail.jenis,
          detail.no_dokumen,
          detail.bank_tujuan,
          detail.tgl_warkat,
          detail.bayar_mu,
          detail.pembulatan,
          detail.filegambar,
        ];
        await connection.query(quDetail, detailValue);
      }
    }
    return resultHeader;
  } catch (error) {
    throw new Error(error.message);
  }
};

const getListFakturTTP = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
      SELECT * FROM
(
SELECT 'TITIPAN' AS kode_fj,'TITIPAN' AS no_fj,CAST(NULL AS DATETIME) AS tgl_fj,0.00 AS netto_mu,0.00 AS sisa_mu, 0 AS hari
UNION ALL
SELECT * FROM
(
SELECT f.kode_fj,f.no_fj,f.tgl_fj,
  f.netto_mu,IFNULL(f.netto_mu,0)-IFNULL(f.uang_muka_mu,0)-IFNULL(f.memo_mu,0)-IFNULL(f.lunas_mu,0) AS sisa_mu, 
  DATEDIFF(ADDDATE(IFNULL(f.tgl_trxfj,f.tgl_fj),b.tempo),CURDATE())*-1 AS hari 
FROM tb_m_fj f 
LEFT JOIN tb_m_termin b ON b.kode_termin=f.kode_termin
WHERE 
  (IFNULL(f.netto_mu,0)-IFNULL(f.uang_muka_mu,0)-IFNULL(f.memo_mu,0)-IFNULL(f.lunas_mu,0)>0)
    AND f.kode_cust= "${param1}"
ORDER BY hari DESC,f.tgl_fj
) a
) a
   `;
  return dbEnt.query(selectSql);
};
const getListMutasiBankViaApiTTP = async (param1, param2, param3, param4) => {
  const dbKCNApi = await dbKCNAPI.promise();

  const selectSql = `
          SELECT
    a.id,
    b.bank_name,
    a.account_number,
    b.account_name,
    a.valuta,
    a.description,
    a.amount,
  IF
    ( IFNULL( token, "" )= "PEND", "Y", "N" ) AS pending,
    CAST(
    ROUND( a.amount, 2 ) AS CHAR ( 50 )) AS jumlah
  FROM
    mutasi a
    LEFT JOIN cabang b ON b.account_number = a.account_number
  WHERE
    a.reconcil = "N"
    AND a.trx = "N"
    AND a.type = "CR"
    AND ( a.amount >= ${param1} AND a.amount < ${String(Math.floor(param1) + 1)} )
    AND a.account_number = "${param2}"
    AND (
      DATE ( a.valuta ) BETWEEN "${param3}"
    AND ADDDATE( "${param4} 23:59:59", INTERVAL 1 DAY ))
  ORDER BY
    a.valuta DESC
     `;

  return dbKCNApi.query(selectSql);
};

const getDetailTTP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setID = `SET @id = 0;`;
  let conditions = [];
  selectSql = `SELECT
  @id := @id + 1 AS id_dokumen,
  a.jenis,
  a.no_dokumen,
  a.bank_tujuan,
  a.kode_fj,
  IF(a.tgl_warkat = '0000-00-00', NULL, a.tgl_warkat) as tgl_warkat,
  SUM( a.bayar_mu ) AS dibayar,
  SUM( a.pembulatan ) AS pembulatan,
  SUM( a.bayar_mu + a.pembulatan ) AS jumlah,
  f.no_fj,
  f.tgl_trxfj AS tgl_fj,
  ADDDATE( f.tgl_trxfj, t.tempo ) AS tgl_tempo,
  DATEDIFF(
    ADDDATE( f.tgl_trxfj, t.tempo ),
  CURDATE()) AS hari,
  f.netto_mu,
  IFNULL( f.netto_mu, 0 )- IFNULL( f.uang_muka_mu, 0 )- IFNULL( f.memo_mu, 0 )- IFNULL( f.lunas_mu, 0 ) AS sisa_mu 
FROM
  tb_d_pembayaran_mbl a
  LEFT JOIN tb_m_fj f ON f.kode_fj = a.kode_fj
  LEFT JOIN tb_m_termin t ON t.kode_termin = f.kode_termin 
WHERE
  a.kode_fj <> 'TITIPAN' 
AND
IF
  ( a.kode_fj = 'TITIPAN', 'BM', 'PU' )= "${params.param1}" 
  AND a.kode_dokumen = "${params.param2}" 
  AND a.jenis = "${params.param3}"
  AND IFNULL( a.no_dokumen, '' )= IFNULL("${params.param4}", '' ) 
  AND IFNULL( a.bank_tujuan, '' )= IFNULL("${params.param5}", '' ) 
GROUP BY
  a.jenis,
  a.no_dokumen,
  a.bank_tujuan,
  a.kode_fj`;

  return dbEnt.query(setID).then(() => dbEnt.query(selectSql));
};

const jurnalOtomatisDetail = async (body, connection, uCode, t) => {
  try {
    const SqlQueryJurnal = ` INSERT INTO tb_d_jurnal_detail (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    for (const jurnal of body) {
      const jurnalValues = [
        uCode,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
        jurnal.no_kontrak_um,
      ];
      await connection.query(SqlQueryJurnal, {
        replacements: jurnalValues,
        transaction: t,
      });
    }
  } catch (error) {
    throw new Error(error.message);
  }
};
const jurnalOtomatis = async (body, connection, uCode, t) => {
  try {
    const SqlQueryJurnal = ` INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    for (const jurnal of body) {
      const jurnalValues = [
        uCode,
        jurnal.id_dokumen,
        jurnal.dokumen,
        jurnal.tgl_dokumen,
        jurnal.kode_akun,
        jurnal.kode_subledger,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.no_warkat,
        jurnal.tgl_valuta,
        jurnal.persen,
        jurnal.kode_dept,
        jurnal.kode_kerja,
        jurnal.approval,
        jurnal.posting,
        jurnal.rekonsiliasi,
        jurnal.tgl_rekonsil,
        jurnal.userid,
        jurnal.tgl_update,
        jurnal.audit,
        jurnal.kode_kry,
        jurnal.kode_jual,
        jurnal.no_kontrak_um,
      ];
      await connection.query(SqlQueryJurnal, {
        replacements: jurnalValues,
        transaction: t,
      });
    }
  } catch (error) {
    throw new Error(error.message);
  }
};
const postProsesPostingTTPBM = async (body, connection, dbKCNApi, t) => {
  const TIMEOUT = 30000;
  let kodeDokumen;

  const executeWithTimeout = async () => {
    const quCheck = `select * from tb_m_keuangan_master where DATE(tgl_dokumen) = :tgl_dokumen AND no_ttp = :no_ttp AND jumlah_rp = :jumlah_rp AND (
    (:no_warkat IS NULL AND no_warkat IS NULL) OR
    (no_warkat = :no_warkat)
  )`;
    const [quCheckResult] = await connection.query(quCheck, {
      replacements: {
        tgl_dokumen: moment(body.tgl_dokumen).format('YYYY-MM-DD'),
        no_ttp: body.no_TTP,
        jumlah_rp: body.jumlah_rp,
        no_warkat: body.no_warkat,
      },
    });
    if (quCheckResult.length > 0) {
      return quCheckResult[0];
    } else {
      // Get UCODE first
      const [uCodeBM] = await getSp_GenerateUcode(body.entitas, 'BM');
      kodeDokumen = uCodeBM[0]['@pUcode'];

      const quAdd = `INSERT INTO tb_m_keuangan_master ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_rpe, kode_phe, kode_rps, kode_um, no_kontrak_um, bm_pos ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
      const quUpdatePPIM =
        'UPDATE tb_m_keuangan_mbl SET proses = ?, tgl_proses = ?, userid_proses = ? WHERE no_ttp = ?';

      const addValue = [
        kodeDokumen,
        body.dokumen,
        body.no_dokumen,
        body.tgl_dokumen,
        body.no_warkat,
        body.tgl_valuta,
        body.kode_cust,
        body.kode_akun_debet,
        body.kode_supp,
        body.kode_akun_kredit,
        body.kode_akun_diskon,
        body.kurs,
        body.debet_rp,
        body.kredit_rp,
        body.jumlah_rp,
        body.jumlah_mu,
        body.pajak,
        body.kosong,
        body.kepada,
        body.catatan,
        body.status,
        body.userid,
        body.tgl_update,
        body.status_approved,
        body.tgl_approved,
        body.tgl_pengakuan,
        body.no_TTP,
        body.tgl_TTP,
        body.kode_sales,
        body.kode_fk,
        body.approval,
        body.tgl_setorgiro,
        body.faktur,
        body.barcode,
        body.komplit,
        body.validasi1,
        body.validasi2,
        body.validasi3,
        body.validasi_ho2,
        body.validasi_ho3,
        body.validasi_catatan,
        body.tolak_catatan,
        body.kode_kry,
        body.tgl_trxdokumen,
        body.api_id,
        body.api_pending,
        body.api_catatan,
        body.api_norek,
        body.kode_aktiva,
        body.kode_rpe,
        body.kode_phe,
        body.kode_rps,
        body.kode_um,
        body.no_kontrak_um,
        body.bm_pos,
      ];
      await connection.query(quAdd, {
        replacements: addValue,
        transaction: t,
      });

      // Process jurnal if exists
      if (body.jurnal) {
        await jurnalOtomatisDetail(body.jurnal, connection, kodeDokumen, t);
      }

      // Update mutasi for UANG MUKA DEPOSIT ATAS
      if (body.api_id !== 0 && body.jenis === 'T') {
        // const [quAPIKCN] = await dbKCNApi.query('SELECT * FROM mutasi where id = :id', {
        //   replacements: { id: body.api_id },
        // });
        const [quAPIKCN] = await dbKCNApi.query(`SELECT * FROM mutasi where id = ${body.api_id}`);
        const quMutasi = `UPDATE mutasi
        SET
          reconcil="Y",
          trx="Y",
          kode_dokumen=?,
          dokumen=?,
          no_dokumen=?,
          userid=?,
          tgl_update=?,
          kode_cust=?,
          nama_cust=?,
          kode_sales=?,
          nama_sales=?,
          catatan=?
        WHERE id=?;`;
        if (quAPIKCN.length > 0) {
          if (quAPIKCN[0].kode_dokumen === null || quAPIKCN[0].kode_dokumen === '') {
            // await dbKCNApi.query(quMutasi, [
            //   kodeDokumen,
            //   body.dokumen,
            //   body.no_dokumen,
            //   body.userid,
            //   moment().format('YYYY-MM-DD HH:mm:ss'),
            //   body.kode_cust,
            //   body.nama_cust,
            //   body.kode_sales,
            //   body.nama_sales,
            //   'UANG MUKA DEPOSIT ATAS ' + body.nama_cust,
            //   body.api_id,
            // ]);

            const mutasiResult = await dbKCNApi.query(quMutasi, [
              kodeDokumen,
              body.dokumen,
              body.no_dokumen,
              body.userid,
              moment().format('YYYY-MM-DD HH:mm:ss'),
              body.kode_cust,
              body.nama_cust,
              body.kode_sales,
              body.nama_sales,
              'UANG MUKA DEPOSIT ATAS ' + body.nama_cust,
              body.api_id,
            ]);

            if (!mutasiResult) {
              throw new Error('Failed to update mutasi');
            }
          } else {
            throw new Error('Data sudah ada');
          }
        }
      }
      const reUpdateValue = ['Y', moment().format('YYYY-MM-DD HH:mm:ss'), body.userid, body.no_TTP];
      await connection.query(quUpdatePPIM, {
        replacements: reUpdateValue,
        transaction: t,
      });

      if (body.audit) {
        const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');
        const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

        for (const iAudit of body.audit) {
          const auditValue = [
            uCodeAudit[0]['@pUcode'],
            iAudit.dokumen,
            kodeDokumen,
            iAudit.no_dokumen,
            iAudit.tanggal,
            iAudit.proses,
            iAudit.diskripsi,
            iAudit.userid,
            iAudit.system_user,
            iAudit.system_ip,
            iAudit.system_mac,
          ];

          await connection.query(auditQuery, {
            replacements: auditValue,
            transaction: t,
          });
        }
      }

      return {
        kodeDokumen: kodeDokumen,
        filegambar: body.filegambar,
        jenis: body.jenis,
        tgl_TTP: body.tgl_TTP,
        tgl_dokumen: body.tgl_dokumen,
        dokumen: body.dokumen,
        no_dokumen: body.no_dokumen,
      };
    }
  };
  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);
    return result;
  } catch (error) {
    console.error(error);
    dbKCNAPI.rollback;
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const postProsesPostingTTPPU = async (body, connection, dbKCNApi, t) => {
  const TIMEOUT = 30000;
  let kodeDokumen;

  const executeWithTimeout = async () => {
    if (body.jenis === 'T') {
      const quCheck = `select * from tb_m_keuangan where DATE(tgl_dokumen) = :tgl_dokumen AND no_ttp = :no_ttp AND jumlah_rp = :jumlah_rp AND (
        (:no_warkat IS NULL AND no_warkat IS NULL) OR
        (no_warkat = :no_warkat)
      ) AND api_id = :api_id`;
      const [quCheckResult] = await connection.query(quCheck, {
        replacements: {
          tgl_dokumen: moment(body.tgl_dokumen).format('YYYY-MM-DD'),
          no_ttp: body.no_TTP,
          jumlah_rp: body.jumlah_rp,
          no_warkat: body.no_warkat,
          api_id: body.api_id,
        },
      });
      if (quCheckResult.length > 0) {
        return quCheckResult[0];
      } else {
        const [quAPIKCN] = await dbKCNApi.query(`SELECT * FROM mutasi where id = ${body.api_id}`);
        if (quAPIKCN.length > 0) {
            if (quAPIKCN[0].kode_dokumen) { 
              throw new Error('Data sudah ada'); 
            }
        }
        // Get UCODE first
        // const [uCode] = await getSp_GenerateUcodePU(body.entitas);
        // kodeDokumen = uCode[0]['@pUcode'];

        const setPID = `SET @pId = 'PU';`;
        const pUcode = 'SET @pUcode = "";';
        const setPLast = 'SET @pLast = (SELECT COALESCE(last_number, 0) FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
        const query = `INSERT INTO tb_counter (id, last_number) VALUES (@pId, 1) ON DUPLICATE KEY UPDATE last_number = last_number + 1;`;
        const setPLast2 = 'SET @pLast = (SELECT last_number FROM tb_counter WHERE UPPER(id) = UPPER(@pId));';
        const pUcode2 = 'SET @pUcode = CONCAT(@pId, REPEAT("0", 10 - LENGTH(@pLast)), @pLast);';
        const select = 'SELECT @pUcode;';
        const uCode = await connection.query(setPID)
            .then(async () => await connection.query(pUcode))
            .then(async () => await connection.query(setPLast))
            .then(async () => await connection.query(query))
            .then(async () => await connection.query(setPLast2))
            .then(async () => await connection.query(pUcode2))
            .then(async () => await connection.query(select));
       const [data] = [uCode[0]];

        const modiefiedData = data.map((item) => {
          return {
            ...item,
            '@pUcode': Buffer.isBuffer(item['@pUcode'])
              ? item['@pUcode'].toString('utf8')
              : item['@pUcode'].toString('utf8'),
          };
        });
        kodeDokumen = modiefiedData[0]['@pUcode'];
        // console.log('Ucode : ', kodeDokumen);

        const quAdd = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_rpe, kode_phe, kode_rps, kode_um, no_kontrak_um, bm_pos ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
        const quUpdatePPIM =
          'UPDATE tb_m_keuangan_mbl SET proses = ?, tgl_proses = ?, userid_proses = ? WHERE no_ttp = ?';

        const addValue = [
          kodeDokumen,
          body.dokumen,
          body.no_dokumen,
          body.tgl_dokumen,
          body.no_warkat,
          body.tgl_valuta,
          body.kode_cust,
          body.kode_akun_debet,
          body.kode_supp,
          body.kode_akun_kredit,
          body.kode_akun_diskon,
          body.kurs,
          body.debet_rp,
          body.kredit_rp,
          body.jumlah_rp,
          body.jumlah_mu,
          body.pajak,
          body.kosong,
          body.kepada,
          body.catatan,
          body.status,
          body.userid,
          body.tgl_update,
          body.status_approved,
          body.tgl_approved,
          body.tgl_pengakuan,
          body.no_TTP,
          body.tgl_TTP,
          body.kode_sales,
          body.kode_fk,
          body.approval,
          body.tgl_setorgiro,
          body.faktur,
          body.barcode,
          body.komplit,
          body.validasi1,
          body.validasi2,
          body.validasi3,
          body.validasi_ho2,
          body.validasi_ho3,
          body.validasi_catatan,
          body.tolak_catatan,
          body.kode_kry,
          body.tgl_trxdokumen,
          body.api_id,
          body.api_pending,
          body.api_catatan,
          body.api_norek,
          body.kode_aktiva,
          body.kode_rpe,
          body.kode_phe,
          body.kode_rps,
          body.kode_um,
          body.no_kontrak_um,
          body.bm_pos,
        ];

        await connection.query(quAdd, {
          replacements: addValue,
          transaction: t,
        });

        if (body.detail) {
          const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;
          for (const detail of body.detail) {
            const quPayValues = [kodeDokumen, detail.kode_fj, detail.id_dokumen, detail.bayar_mu, detail.pay];
            console.log('AAA : ', quPayValues);
            await connection.query(SqlQueryQuPay, { replacements: quPayValues, transaction: t });
          }
        }
        if (body.jurnal) {
          await jurnalOtomatis(body.jurnal, connection, kodeDokumen, t);
        }
        if (body.api_id !== 0 && body.jenis === 'T') {
          const [quAPIKCN] = await dbKCNApi.query(`SELECT * FROM mutasi where id = ${body.api_id}`);
          const quMutasi = `UPDATE mutasi SET reconcil="Y", trx="Y", kode_dokumen=?, dokumen=?, no_dokumen=?, userid=?, tgl_update=?, kode_cust=?, nama_cust=?, kode_sales=?, nama_sales=?, catatan=? WHERE id=?;`;
          if (quAPIKCN.length > 0) {
            if (quAPIKCN[0].kode_dokumen === null || quAPIKCN[0].kode_dokumen === '') {
              const mutasiResult = await dbKCNApi.query(quMutasi, [
                kodeDokumen,
                body.dokumen,
                body.no_dokumen,
                body.userid,
                moment().format('YYYY-MM-DD HH:mm:ss'),
                body.kode_cust,
                body.nama_cust,
                body.kode_sales,
                body.nama_sales,
                'UANG MUKA DEPOSIT ATAS ' + body.nama_cust,
                body.api_id,
              ]);

              if (!mutasiResult) {
                throw new Error('Failed to update mutasi');
              }
            } else {
              throw new Error('Data sudah ada');
            }
          }
        }
        const reUpdateValue = ['Y', moment().format('YYYY-MM-DD HH:mm:ss'), body.userid, body.no_TTP];
        // Update PPIM
        await connection.query(quUpdatePPIM, {
          replacements: reUpdateValue,
          transaction: t,
        });
        if (body.audit) {
          const [uCodeAudit] = await getSp_GenerateUcodeAU(body.entitas);

          const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

          for (const iAudit of body.audit) {
            const auditValue = [
              uCodeAudit[0]['@pUcode'],
              iAudit.dokumen,
              kodeDokumen,
              iAudit.no_dokumen,
              iAudit.tanggal,
              iAudit.proses,
              iAudit.diskripsi,
              iAudit.userid,
              iAudit.system_user,
              iAudit.system_ip,
              iAudit.system_mac,
            ];

            await connection.query(auditQuery, {
              replacements: auditValue,
              transaction: t,
            });
          }
        }

        return {
          kodeDokumen: kodeDokumen,
          filegambar: body.filegambar,
          jenis: body.jenis,
          tgl_TTP: body.tgl_TTP,
          tgl_dokumen: body.tgl_dokumen,
          dokumen: body.dokumen,
          no_dokumen: body.no_dokumen,
        };
      }
    } else {
      const quCheck = `select * from tb_m_keuangan where DATE(tgl_dokumen) = :tgl_dokumen AND no_ttp = :no_ttp AND jumlah_rp = :jumlah_rp AND kode_akun_debet = :kode_akun_debet AND (
    (:no_warkat IS NULL AND no_warkat IS NULL) OR
    (no_warkat = :no_warkat)
  )`;
      const [quCheckResult] = await connection.query(quCheck, {
        replacements: {
          tgl_dokumen: moment(body.tgl_dokumen).format('YYYY-MM-DD'),
          no_ttp: body.no_TTP,
          jumlah_rp: body.jumlah_rp,
          kode_akun_debet: body.kode_akun_debet,
          no_warkat: body.no_warkat,
        },
      });

      if (quCheckResult.length > 0) {
        return quCheckResult[0];
      } else {
        // Get UCODE first
        const [uCode] = await getSp_GenerateUcode(body.entitas, 'PU');
        kodeDokumen = uCode[0]['@pUcode'];

        const quAdd = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_rpe, kode_phe, kode_rps, kode_um, no_kontrak_um, bm_pos ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
        const quUpdatePPIM =
          'UPDATE tb_m_keuangan_mbl SET proses = ?, tgl_proses = ?, userid_proses = ? WHERE no_ttp = ?';

        const addValue = [
          kodeDokumen,
          body.dokumen,
          body.no_dokumen,
          body.tgl_dokumen,
          body.no_warkat,
          body.tgl_valuta,
          body.kode_cust,
          body.kode_akun_debet,
          body.kode_supp,
          body.kode_akun_kredit,
          body.kode_akun_diskon,
          body.kurs,
          body.debet_rp,
          body.kredit_rp,
          body.jumlah_rp,
          body.jumlah_mu,
          body.pajak,
          body.kosong,
          body.kepada,
          body.catatan,
          body.status,
          body.userid,
          body.tgl_update,
          body.status_approved,
          body.tgl_approved,
          body.tgl_pengakuan,
          body.no_TTP,
          body.tgl_TTP,
          body.kode_sales,
          body.kode_fk,
          body.approval,
          body.tgl_setorgiro,
          body.faktur,
          body.barcode,
          body.komplit,
          body.validasi1,
          body.validasi2,
          body.validasi3,
          body.validasi_ho2,
          body.validasi_ho3,
          body.validasi_catatan,
          body.tolak_catatan,
          body.kode_kry,
          body.tgl_trxdokumen,
          body.api_id,
          body.api_pending,
          body.api_catatan,
          body.api_norek,
          body.kode_aktiva,
          body.kode_rpe,
          body.kode_phe,
          body.kode_rps,
          body.kode_um,
          body.no_kontrak_um,
          body.bm_pos,
        ];

        await connection.query(quAdd, {
          replacements: addValue,
          transaction: t,
        });

        if (body.detail) {
          const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;
          for (const detail of body.detail) {
            const quPayValues = [kodeDokumen, detail.kode_fj, detail.id_dokumen, detail.bayar_mu, detail.pay];
            await connection.query(SqlQueryQuPay, { replacements: quPayValues, transaction: t });
          }
        }
        if (body.jurnal) {
          await jurnalOtomatis(body.jurnal, connection, kodeDokumen, t);
        }
        if (body.api_id !== 0 && body.jenis === 'T') {
          const [quAPIKCN] = await dbKCNApi.query(`SELECT * FROM mutasi where id = ${body.api_id}`);
          const quMutasi = `UPDATE mutasi SET reconcil="Y", trx="Y", kode_dokumen=?, dokumen=?, no_dokumen=?, userid=?, tgl_update=?, kode_cust=?, nama_cust=?, kode_sales=?, nama_sales=?, catatan=? WHERE id=?;`;
          if (quAPIKCN.length > 0) {
            if (quAPIKCN[0].kode_dokumen === null || quAPIKCN[0].kode_dokumen === '') {
              const mutasiResult = await dbKCNApi.query(quMutasi, [
                kodeDokumen,
                body.dokumen,
                body.no_dokumen,
                body.userid,
                moment().format('YYYY-MM-DD HH:mm:ss'),
                body.kode_cust,
                body.nama_cust,
                body.kode_sales,
                body.nama_sales,
                'UANG MUKA DEPOSIT ATAS ' + body.nama_cust,
                body.api_id,
              ]);

              if (!mutasiResult) {
                throw new Error('Failed to update mutasi');
              }
            } else {
              throw new Error('Data sudah ada');
            }
          }
        }
        const reUpdateValue = ['Y', moment().format('YYYY-MM-DD HH:mm:ss'), body.userid, body.no_TTP];
        // Update PPIM
        await connection.query(quUpdatePPIM, {
          replacements: reUpdateValue,
          transaction: t,
        });
        if (body.audit) {
          const [uCodeAudit] = await getSp_GenerateUcode(body.entitas, 'AU');

          const auditQuery = `INSERT INTO tb_audit (kode_audit, dokumen, kode_dokumen, no_dokumen, tanggal, proses, diskripsi, userid, system_user, system_ip, system_mac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

          for (const iAudit of body.audit) {
            const auditValue = [
              uCodeAudit[0]['@pUcode'],
              iAudit.dokumen,
              kodeDokumen,
              iAudit.no_dokumen,
              iAudit.tanggal,
              iAudit.proses,
              iAudit.diskripsi,
              iAudit.userid,
              iAudit.system_user,
              iAudit.system_ip,
              iAudit.system_mac,
            ];

            await connection.query(auditQuery, {
              replacements: auditValue,
              transaction: t,
            });
          }
        }

        return {
          kodeDokumen: kodeDokumen,
          filegambar: body.filegambar,
          jenis: body.jenis,
          tgl_TTP: body.tgl_TTP,
          tgl_dokumen: body.tgl_dokumen,
          dokumen: body.dokumen,
          no_dokumen: body.no_dokumen,
        };
      }
    }
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);
    return result;
  } catch (error) {
    console.error(error);
    dbKCNAPI.rollback;
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

module.exports = {
  getUpdateCatatan,
  getListPostingTTP,
  getMasterPostingTTP,
  getDetailPostingTTP,
  getPrefrensipostingTTP,
  getCekNoTTP,
  patchApprovalPengajuanTTP,
  getEditTTP,
  patchUpdateTTP,
  getListFakturTTP,
  getListMutasiBankViaApiTTP,
  getDetailTTP,
  postProsesPostingTTPBM,
  postProsesPostingTTPPU,
  getListPostingTTPByKode,
};
