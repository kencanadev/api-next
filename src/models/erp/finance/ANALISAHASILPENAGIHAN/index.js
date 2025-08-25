const { initializeBranchConnections } = require('../../../../config/orm');
const { whereStr } = require('../../../../lib');
const { param } = require('../../../../routes');

const AnalisaHasilPenagihan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  const awal = `SET @awal="${params.param1}";`;
  const akhir = `SET @akhir="${params.param2} 23:59:59";`;
  selectSql = `
SELECT
  a.nama_relasi AS customer,
  a.nama_sales AS salesman,
  a.kolektor,
  a.area,
  a.lokasi,
  a.no_fj AS no_faktur,
  a.no_dokumen,
  a.no_ttp,
  a.no_warkat,
IF
  (
    a.kosong IS NOT NULL,
    IF
      (
        a.kosong = "C",
        DATEDIFF(DATE(a.tgl_pengakuan), DATE(a.tgl_fj)),
      DATEDIFF(DATE(a.tgl_valuta), DATE(a.tgl_fj))),
  DATEDIFF(DATE(a.tgl_ttp), DATE(a.tgl_fj))) AS umur,
  DATEDIFF(ADDDATE(DATE(@awal), INTERVAL - 1 SECOND), a.tgl_fj) AS umur_faktur,
IF
  (
    a.kosong IS NOT NULL,
    IF
      (
        a.kosong = "C",
        DATEDIFF(DATE(a.tgl_pengakuan), DATE(a.tgl_fj)),
      DATEDIFF(DATE(a.tgl_valuta), DATE(a.tgl_fj))),
  DATEDIFF(DATE(a.tgl_ttp), DATE(a.tgl_fj))) /*- IFNULL(a.batas,0)*/
  AS odb,
  YEAR(a.tgl_fj) AS tahun,
  MONTH(a.tgl_fj) AS bulan,
  DATE_FORMAT(a.tgl_fj, "%d-%m-%Y") tgl_faktur,
  DATE_FORMAT(a.tgl_dokumen, "%d-%m-%Y") tgl_dokumen,
  DATE_FORMAT(a.tgl_ttp, "%d-%m-%Y") tgl_ttp,
  DATE_FORMAT(
    CAST(
      IF
    (a.kosong IS NOT NULL, IF(a.kosong = "C", a.tgl_pengakuan, a.tgl_valuta), NULL) AS DATETIME),
  "%d-%m-%Y") tgl_warkat,
  DATE_FORMAT(a.tgl_pengakuan, "%d-%m-%Y") tgl_cair,
  st AS jenis,
  IFNULL(bayar, 0) AS jumlah 
FROM
  (
    (
      SELECT
        r.nama_relasi,
        TRIM(s.nama_sales) AS nama_sales,
        TRIM(k.nama_sales) AS kolektor,
        ra.area,
        ra.lokasi,
        b.no_dokumen,
        b.tgl_dokumen,
        b.tgl_valuta,
        b.tgl_ttp,
        b.no_ttp,
        b.tgl_pengakuan,
        b.no_warkat,
        b.kosong,
      IF
        (
          b.kosong = "B",
          "Warkat",
          IF
            (
              b.kosong = "T",
              "Warkat Tolak",
              IF
                (
                  b.kosong = "C",
                  "Warkat Cair",
                  IF
                (TRIM(IFNULL(b.no_warkat, "")) <> "", "Transfer", "Tunai")))) AS st,
        d.no_fj,
        d.tgl_trxfj AS tgl_fj,
        d.netto_mu,
        a.bayar_mu bayar 
      FROM
        tb_d_penerimaan a
        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
        LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust c ON c.kode_cust = d.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales = d.kode_sales
        LEFT JOIN tb_m_sales k ON k.kode_sales = b.kode_sales
        LEFT JOIN tb_m_area ra ON ra.kode_area = c.kode_area 
      WHERE
        (b.tgl_dokumen BETWEEN @awal AND @akhir) 
        AND (IFNULL(b.kosong, "") = "" OR b.kosong = "B") 
      ORDER BY
    b.tgl_dokumen) UNION ALL
    (
      SELECT
        r.nama_relasi,
        TRIM(s.nama_sales) AS nama_sales,
        TRIM(k.nama_sales) AS kolektor,
        ra.area,
        ra.lokasi,
        b.no_dokumen,
        b.tgl_dokumen,
        b.tgl_valuta,
        b.tgl_ttp,
        b.no_ttp,
        b.tgl_pengakuan,
        b.no_warkat,
        b.kosong,
      IF
        (
            b.kosong = "B",
            "Warkat",
          IF
            (
                b.kosong = "T",
                "Warkat Tolak",
              IF
                (
                  b.kosong = "C",
                  "Warkat Cair",
                  IF
                (TRIM(IFNULL(b.no_warkat, "")) <> "", "Transfer", "Tunai")))) AS st,
        d.no_fj,
        d.tgl_trxfj AS tgl_fj,
        d.netto_mu,
        a.bayar_mu bayar 
      FROM
        tb_d_penerimaan a
        LEFT JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
        LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust c ON c.kode_cust = d.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales = d.kode_sales
        LEFT JOIN tb_m_sales k ON k.kode_sales = b.kode_sales
        LEFT JOIN tb_m_area ra ON ra.kode_area = c.kode_area 
      WHERE
        (b.tgl_pengakuan BETWEEN @awal AND @akhir) 
        AND (b.kosong = "T" OR b.kosong = "C") 
      ORDER BY
    b.tgl_dokumen) UNION ALL
    (
      SELECT
        r.nama_relasi,
        TRIM(s.nama_sales) AS nama_sales,
        TRIM(k.nama_sales) AS kolektor,
        ra.area,
        ra.lokasi,
        a.no_mk AS no_dokumen,
        a.tgl_mk AS tgl_dokumen,
        NULL AS tgl_valuta,
        NULL AS tgl_ttp,
        NULL AS no_ttp,
        NULL AS tgl_pengakuan,
        NULL AS no_warkat,
        NULL AS kosong,
        "Memo Kredit" AS st,
        d.no_fj,
        d.tgl_trxfj AS tgl_fj,
        d.netto_mu,
        a.netto_mu bayar 
      FROM
        tb_m_mk a
        LEFT JOIN tb_m_fj d ON d.kode_fj = a.kode_fj
        LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi r ON r.kode_relasi = c.kode_relasi
        LEFT JOIN tb_m_sales s ON s.kode_sales = d.kode_sales
        LEFT JOIN tb_m_sales k ON k.kode_sales = a.kode_sales
        LEFT JOIN tb_m_area ra ON ra.kode_area = c.kode_area 
      WHERE
        (a.tgl_mk BETWEEN @awal AND @akhir) 
    ORDER BY
        a.tgl_mk)) a `;

  if (params.param3 !== 'all' && params.param4 !== 'all') {
    conditions.push(`(a.tgl_fj between :tgl_fjAw AND :tgl_fjAk)`);
  } else if (params.param4 !== 'all') {
    conditions.push(`(a.tgl_fj <= :tgl_fjAk)`);
  }
  if (params.param5 !== 'all') {
    conditions.push(whereStr(params.param5, 'a.nama_relasi'));
  }
  if (params.param6 !== 'all') {
    conditions.push(whereStr(params.param6, 'a.nama_sales'));
  }
  if (params.param7 !== 'all') {
    conditions.push(whereStr(params.param7, 'a.kolektor'));
  }
  if (conditions.length > 0) {
    selectSql += 'WHERE ' + conditions.join(' AND ');
  } else {
    selectSql += '';
  }
  selectSql += `${params.param8 == 1 ? ' HAVING odb>0' : ''}
ORDER BY salesman,no_dokumen,no_fj`;
  return dbEnt
    .query(awal)
    .then(() => dbEnt.query(akhir))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          tgl_fjAw: params.param3,
          tgl_fjAk: params.param4 + ' 23:59:59',
        },
      }),
    );
};
module.exports = {
  AnalisaHasilPenagihan,
};
