const moment = require('moment');
const { createBranchDBPools } = require('../../../../config/fasdbs');
const { initializeBranchConnections } = require('../../../../config/orm');
const { jurnalOtomatis, getSp_GenerateUcode } = require('../../global');

const getListRPE = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.bayar_mu-a.total_klaim_ekspedisi-a.potongan_lain-total_pph AS total_klaim,
        a.*,
        cast(
        CASE
                a.approval 
                WHEN 'Y' THEN
                'Disetujui' 
                WHEN 'N' THEN
                'Ditolak' 
                WHEN 'C' THEN
                'Koreksi' 
                WHEN 'B' THEN
                'Dibatalkan' ELSE 'Baru' 
            END AS CHAR ( 10 )) status_app,
        b.no_dokumen AS no_dokumen,
        c.no_dokumen AS no_dokumen_rev 
    FROM
        tb_m_rpe a
        LEFT OUTER JOIN tb_m_keuangan b ON b.kode_dokumen = a.kode_dokumen
        LEFT OUTER JOIN tb_m_keuangan c ON c.kode_dokumen = a.kode_dokumen_rev 
    WHERE
    
   `;
  if (param1 !== 'all') {
    conditions.push(`no_rpe LIKE '${param1}'`);
  }
  if (param2 !== 'all') {
    conditions.push(`tgl_rpe BETWEEN "${param2}"`);
  } else {
    conditions.push(`tgl_rpe BETWEEN "2000-01-01"`);
  }

  if (param3 !== 'all') {
    conditions.push(`"${param3} 23:59:59"`);
  } else {
    conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (param4 !== 'all') {
    conditions.push(`via LIKE '${param4}%'`);
  }
  if (param5 !== 'all') {
    conditions.push(`no_reff LIKE '${param5}'`);
  }
  if (param6 !== 'all') {
    conditions.push(`IFNULL( a.approval, "X" ) LIKE "${param6}"`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY
        no_rpe;`;
  return dbEnt.query(selectSql);
};

const getListDetailRPE = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const queryRPE = `SELECT * FROM tb_m_rpe WHERE kode_rpe= :kode_rpe`;
  const [getRPE] = await dbEnt.query(queryRPE, { replacements: { kode_rpe: param1 } });
  
  if (getRPE.length > 0 && param2 !== getRPE[0].via) {
    param1 = 'NAME';
  }
  
  const setCollation = `SET collation_connection = 'latin1_general_ci';`;
  const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            a.kode_rpe,
            a.id_rpe,
            a.pay,
            a.harga_eks,
            a.kode_fbm,
            b.no_fbm,
            b.tgl_fbm,
            b.kode_supp,
            b.via,
            d.kode_mu,
            k.kurs,
            k.kurs_pajak,
            a.waktuCeklis,
        CASE
                
                WHEN d.kode_pajak <> 'N' THEN
                'I' ELSE 'N' 
            END AS kena_pajak,# b.total_rp,b.netto_rp,b.total_berat,
            b.total_berat * a.harga_eks AS total_rp,
            b.netto_rp,
            b.total_berat,
            b.total_berat_ekspedisi,
            b.total_berat_pabrik,# b.total_klaim_ekspedisi,
            IFNULL( m.netto_mu, 0 ) AS total_klaim_ekspedisi,
            b.total_klaim_pabrik,
            b.no_mb,
            b.nopol,
            c.tgl_mb,
            e.nama_relasi,
            c.kode_gudang,
            c.kode_tujuan,
            b.toleransi,
            b.realisasi,
            b.pph23,
            a.harga_tambahan,
            f.nama_gudang,
            h.nama_gudang AS nama_tujuan,
            CAST(
            "Y" AS CHAR ( 1 )) byr,
            l.nilai *(
                b.total_rp - b.total_klaim_ekspedisi + a.harga_tambahan 
            )/ 100 AS nilai_pph,
            b.jenis_kirim,
            b.jenis_mobil,
            a.ket_klaim_eks 
        FROM
            tb_d_rpe a
            LEFT OUTER JOIN tb_m_fbm b ON b.kode_fbm = a.kode_fbm
            LEFT OUTER JOIN tb_m_mb c ON c.no_mb = b.no_mb
            LEFT OUTER JOIN tb_m_supp d ON d.kode_supp = b.kode_supp
            LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi = d.kode_relasi
            LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang = c.kode_gudang
            LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang = c.kode_tujuan
            LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = d.kode_mu
            LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23
            LEFT OUTER JOIN tb_m_fJ m ON m.fbm = b.no_fbm 
            AND m.klaim = "E" 
        WHERE
            a.kode_rpe = "${param1}" UNION ALL
        SELECT
            CAST(
            NULL AS CHAR ( 12 )) kode_rpe,
            CAST( NULL AS UNSIGNED ) id_rpe,
            'N' AS pay,
            b.harga_eks,
            b.kode_fbm,
            b.no_fbm,
            b.tgl_fbm,
            b.kode_supp,
            b.via,
            d.kode_mu,
            k.kurs,
            k.kurs_pajak,
            g.waktuCeklis,
        CASE
                
                WHEN d.kode_pajak <> 'N' THEN
                'I' ELSE 'N' 
            END AS kena_pajak,# b.total_rp,b.netto_rp,b.total_berat,
            b.total_berat * b.harga_eks AS total_rp,
            b.netto_rp,
            b.total_berat,
            b.total_berat_ekspedisi,
            b.total_berat_pabrik,
            ifnull( m.netto_mu, 0 ) AS total_klaim_ekspedisi,
            b.total_klaim_pabrik,
            b.no_mb,
            b.nopol,
            c.tgl_mb,
            e.nama_relasi,
            c.kode_gudang,
            c.kode_tujuan,
            b.toleransi,
            b.realisasi,
            b.pph23,
            b.harga_tambahan,
            f.nama_gudang,
            h.nama_gudang AS nama_tujuan,
            CAST(
            "N" AS CHAR ( 1 )) byr,
            l.nilai *(
                b.total_rp - b.total_klaim_ekspedisi + b.harga_tambahan 
            )/ 100 AS nilai_pph,
            b.jenis_kirim,
            b.jenis_mobil,
            '' AS ket_klaim_eks 
        FROM
            tb_m_fbm b
            LEFT OUTER JOIN tb_m_mb c ON c.no_mb = b.no_mb
            LEFT OUTER JOIN tb_m_supp d ON d.kode_supp = b.kode_supp
            LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi = d.kode_relasi
            LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang = c.kode_gudang
            LEFT OUTER JOIN tb_d_rpe g ON g.kode_fbm = b.kode_fbm 
            AND g.kode_rpe = "${param1}"
            LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang = c.kode_tujuan
            LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = d.kode_mu
            LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23
            LEFT OUTER JOIN tb_m_fJ m ON m.fbm = b.no_fbm 
            AND m.klaim = "E" 
        WHERE
            b.via = "${param2}"
            AND b.realisasi <> 'Y' 
            AND b.approval <> 'B' 
            AND IFNULL( c.jenis_mb, '' ) <> 'MKG' 
            AND IFNULL( c.jenis_mb, '' ) <> 'MKL'
            
            AND b.approval = 'Y' 
            AND g.kode_rpe IS NULL 
        ) a 
    ORDER BY
        IFNULL( a.waktuCeklis, '9999' ),
        a.id_rpe
   `;
  return dbEnt.query(setCollation).then(() => dbEnt.query(selectSql));
};

const getHargaEkspedisi = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        *,
    CASE
            
            WHEN jenis_kirim = "KG" THEN
            "Kirim Gudang" 
            WHEN jenis_kirim = "KL" THEN
            "Kirim Langsung" 
        END AS kirim 
    FROM
        tb_m_harga_eks 
    WHERE
        jenis_kirim = "${param1}" 
        AND ekspedisi = "${param2}" 
        AND jenis_mobil = "${param3}"
   `;
  return dbEnt.query(selectSql);
};

const getMasterRPE = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
    select m.* , p.catatan, p.nilai 
    from tb_m_rpe m
    LEFT JOIN tb_m_pph p on p.kode_pajak = m.pph23
    where m.kode_rpe = '${param1}'
    `;
  return dbEnt.query(selectSql);
};

const getDetailRPE = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (param2 === 'all') {
    viaModif = '%';
  } else {
    viaModif = param2;
  }
  const selectSql = `
    SELECT* FROM ( 
SELECT a.kode_rpe,a.id_rpe,a.pay,a.harga_eks,
       a.kode_fbm,b.no_fbm,b.tgl_fbm,b.kode_supp,b.via,d.kode_mu,k.kurs,k.kurs_pajak, a.waktuCeklis,
       CASE WHEN
       d.kode_pajak<>'N' THEN
    'I'
       ELSE
    'N' 
       END AS kena_pajak,
      # b.total_rp,b.netto_rp,b.total_berat,
       b.total_berat*a.harga_eks AS total_rp,b.netto_rp,b.total_berat,
       b.total_berat_ekspedisi,b.total_berat_pabrik,
      # b.total_klaim_ekspedisi,
       IFNULL(m.netto_mu,0) AS total_klaim_ekspedisi,
       b.total_klaim_pabrik,
       b.no_mb,b.nopol,c.tgl_mb,e.nama_relasi,c.kode_gudang,c.kode_tujuan,
       b.toleransi,b.realisasi,b.pph23,a.harga_tambahan,
       f.nama_gudang,
       h.nama_gudang AS nama_tujuan,
       CAST("Y" AS CHAR(1)) byr,
       l.nilai*(b.total_rp-b.total_klaim_ekspedisi+a.harga_tambahan)/100 AS nilai_pph,
       b.jenis_kirim,b.jenis_mobil,a.ket_klaim_eks
FROM tb_d_rpe a
LEFT OUTER JOIN tb_m_fbm b ON b.kode_fbm=a.kode_fbm
LEFT OUTER JOIN tb_m_mb c ON c.no_mb = b.no_mb
LEFT OUTER JOIN tb_m_supp d ON d.kode_supp=b.kode_supp
LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi=d.kode_relasi
LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang=c.kode_gudang
LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang=c.kode_tujuan
LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = d.kode_mu
LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23
LEFT OUTER JOIN tb_m_fJ m ON m.fbm = b.no_fbm AND m.klaim="E" 
WHERE a.kode_rpe = '${param1}'
UNION ALL

SELECT CAST(NULL AS CHAR(12)) kode_rpe, CAST(NULL AS UNSIGNED) id_rpe,'N' AS pay,b.harga_eks,
       b.kode_fbm,b.no_fbm,b.tgl_fbm,b.kode_supp,b.via,d.kode_mu,k.kurs,k.kurs_pajak, g.waktuCeklis,
       CASE WHEN
       d.kode_pajak<>'N' THEN
    'I'
       ELSE
    'N' 
       END AS kena_pajak,       
      # b.total_rp,b.netto_rp,b.total_berat,
       b.total_berat*b.harga_eks AS total_rp,b.netto_rp,b.total_berat,
       b.total_berat_ekspedisi,b.total_berat_pabrik,
       IFNULL(m.netto_mu,0) AS total_klaim_ekspedisi,b.total_klaim_pabrik,
       b.no_mb,b.nopol,c.tgl_mb,e.nama_relasi,c.kode_gudang,c.kode_tujuan,
       b.toleransi,b.realisasi,b.pph23,b.harga_tambahan,
       f.nama_gudang,
       h.nama_gudang AS nama_tujuan,
       CAST("N" AS CHAR(1)) byr,
       l.nilai*(b.total_rp-b.total_klaim_ekspedisi+b.harga_tambahan)/100 AS nilai_pph,
       b.jenis_kirim,b.jenis_mobil,'' AS ket_klaim_eks
FROM tb_m_fbm b
LEFT OUTER JOIN tb_m_mb c ON c.no_mb = b.no_mb
LEFT OUTER JOIN tb_m_supp d ON d.kode_supp = b.kode_supp
LEFT OUTER JOIN tb_m_relasi e ON e.kode_relasi=d.kode_relasi
LEFT OUTER JOIN tb_m_gudang f ON f.kode_gudang=c.kode_gudang
LEFT OUTER JOIN tb_d_rpe g ON g.kode_fbm=b.kode_fbm AND g.kode_rpe = '${param1}'
LEFT OUTER JOIN tb_m_gudang h ON h.kode_gudang=c.kode_tujuan
LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = d.kode_mu
LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23
LEFT OUTER JOIN tb_m_fJ m ON m.fbm = b.no_fbm AND m.klaim="E" 
WHERE b.via = '${viaModif}' AND b.realisasi <> 'Y' AND b.approval <> 'B' 
AND IFNULL(c.jenis_mb,'') <> 'MKG' AND IFNULL(c.jenis_mb,'') <> 'MKL'
#OR b.realisasi IS NULL 
AND b.approval='Y'
AND g.kode_rpe IS NULL 
) a
ORDER BY IFNULL(a.waktuCeklis,'9999'), a.id_rpe
    `;
  return dbEnt.query(selectSql);
};

const getJurnalRPE = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT
    m.*,
    a.no_akun AS no_akun,
    a.nama_akun AS nama_akun,
    a.tipe,
    IF
    (
        a.tipe = 'Kas',
        a.kode_mu,
    ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
    d.nama_dept,
    k.nama_kerja,
    IF
    (
        a.tipe = 'Hutang',
        sd.no_supp,
    IF
    ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
    IF
    (
        a.tipe = 'Hutang',
        rsd.nama_relasi,
    IF
    ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
    udf_issubledger ( m.kode_akun ) AS isledger 
    FROM
    tb_d_jurnal m
    LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
    LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
    LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
    LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
    LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
    LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
    LEFT OUTER JOIN tb_m_dept d ON d.kode_dept = m.kode_dept
    LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
    LEFT OUTER JOIN tb_m_keuangan ku ON ku.kode_dokumen = m.kode_dokumen 
    WHERE
    m.kode_dokumen = "${param1}"`;
  return dbEnt.query(selectSql);
};
const postSimpanRPE = async (body, dbEnt, pUcode) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();

    // SQL Queries
    const quMasterRPE = `INSERT INTO tb_m_rpe ( kode_rpe, no_rpe, tgl_rpe, via, kode_termin, kode_mu, kurs, total_berat, total_mu, netto_mu, keterangan, status, userid, tgl_update, approval, tgl_approval, no_reff, bayar_mu, total_berat_ekspedisi, total_berat_pabrik, total_klaim_ekspedisi, total_klaim_pabrik, total_tambahan, total_pph, sub_total, pph23, biaya_lain, ket_biaya, potongan_lain, memo_mu, lunas_mu, kode_dokumen, kode_dokumen_rev, tgl_trxrpe ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const quDetailMasterRPE = `INSERT INTO tb_d_rpe ( kode_rpe, id_rpe, kode_fbm, pay, rpeba, harga_eks, ket_klaim_eks, harga_tambahan, waktuCeklis ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    // Values
    const valueMasterRPE = [
      pUcode,
      body.no_rpe,
      body.tgl_rpe,
      body.via,
      body.kode_termin,
      body.kode_mu,
      body.kurs,
      body.total_berat,
      body.total_mu,
      body.netto_mu,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.no_reff,
      body.bayar_mu,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.total_tambahan,
      body.total_pph,
      body.sub_total,
      body.pph23,
      body.biaya_lain,
      body.ket_biaya,
      body.potongan_lain,
      body.memo_mu,
      body.lunas_mu,
      body.kode_dokumen,
      body.kode_dokumen_rev,
      body.tgl_trxrpe,
    ];

    // query queries
    const sqlQuRpeResult = await connection.query(quMasterRPE, valueMasterRPE);

    if (!sqlQuRpeResult) throw new Error('Gagal menyimpan RPE');
    for (const detail of body.detail) {
      const valueDetailRPE = [
        pUcode,
        detail.id_rpe,
        detail.kode_fbm,
        detail.pay,
        detail.rpeba,
        detail.harga_eks,
        detail.ket_klaim_eks,
        detail.harga_tambahan,
        detail.waktuCeklis,
      ];
      const detailRPE = await connection.query(quDetailMasterRPE, valueDetailRPE);
      if (!detailRPE) throw new Error('Gagal menyimpan RPE');

      const updateFBMQuery = `update tb_m_fbm set realisasi = "Y", pph23 = ? where kode_fbm = ?`;
      const updateFBMResult = await connection.query(updateFBMQuery, [body.pph23, detail.kode_fbm]);
      if (!updateFBMResult) throw new Error('Gagal menyimpan RPE');
    }

    // Commit transaction if all queries are successful
    await connection.commit();
    return sqlQuRpeResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
const patchEditSimpanRPE = async (body, dbEnt) => {
  let connection;
  try {
    connection = await dbEnt.getConnection();
    await connection.beginTransaction();
    const sqlDeleteDetail = `DELETE FROM tb_d_rpe WHERE kode_rpe = ?`;
    const deleteResultSqlQuDetail = await connection.query(sqlDeleteDetail, [body.kode_rpe]);
    if (!deleteResultSqlQuDetail) {
      throw new Error('Gagal menghapus detail');
    }
    const sqlQuMRPE = `UPDATE tb_m_rpe SET no_rpe = ?, tgl_rpe = ?, via = ?, kode_termin = ?, kode_mu = ?, kurs = ?, total_berat = ?, total_mu = ?, netto_mu = ?, keterangan = ?, status = ?, userid = ?, tgl_update = ?, approval = ?, tgl_approval = ?, no_reff = ?, bayar_mu = ?, total_berat_ekspedisi = ?, total_berat_pabrik = ?, total_klaim_ekspedisi = ?, total_klaim_pabrik = ?, total_tambahan = ?, total_pph = ?, sub_total = ?, pph23 = ?, biaya_lain = ?, ket_biaya = ?, potongan_lain = ?, memo_mu = ?, lunas_mu = ?, kode_dokumen = ?, kode_dokumen_rev = ?, tgl_trxrpe = ? WHERE kode_rpe = ?`;

    const SqlQueryDetail = `INSERT INTO tb_d_rpe ( kode_rpe, id_rpe, kode_fbm, pay, rpeba, harga_eks, ket_klaim_eks, harga_tambahan, waktuCeklis ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quKeuangan = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_catatan, api_pending, bm_pos ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
    const sqlQuMRPEValue = [
      body.no_rpe,
      body.tgl_rpe,
      body.via,
      body.kode_termin,
      body.kode_mu,
      body.kurs,
      body.total_berat,
      body.total_mu,
      body.netto_mu,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.no_reff,
      body.bayar_mu,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.total_tambahan,
      body.total_pph,
      body.sub_total,
      body.pph23,
      body.biaya_lain,
      body.ket_biaya,
      body.potongan_lain,
      body.memo_mu,
      body.lunas_mu,
      body.kode_dokumen,
      body.kode_dokumen_rev,
      body.tgl_trxrpe,
      body.kode_rpe,
    ];
    // query queries
    const sqlQuMRPEResult = await connection.query(sqlQuMRPE, sqlQuMRPEValue);
    if (!sqlQuMRPEResult) throw new Error('Gagal menyimpan');

    for (const detail of body.detail) {
      const valueDetailRPE = [
        body.kode_rpe,
        detail.id_rpe,
        detail.kode_fbm,
        detail.pay,
        detail.rpeba,
        detail.harga_eks,
        detail.ket_klaim_eks,
        detail.harga_tambahan,
        detail.waktuCeklis,
      ];
      const detailRPE = await connection.query(SqlQueryDetail, valueDetailRPE);
      if (!detailRPE) throw new Error('Gagal menyimpan RPE');

      const updateFBMQuery = `update tb_m_fbm set realisasi = "Y", pph23 = ? where kode_fbm = ?`;
      const updateFBMResult = await connection.query(updateFBMQuery, [body.pph23, detail.kode_fbm]);
      if (!updateFBMResult) throw new Error('Gagal menyimpan RPE');
    }
    if (body.jurnal) {
      if (body.jurnal.length) {
        const [keuanganCode] = await getSp_GenerateUcode(body.entitas, body.keuangan.dokumen);
        await jurnalOtomatis(body.jurnal, dbEnt, keuanganCode[0]['@pUcode']);

        const keuanganValue = [
          keuanganCode[0]['@pUcode'],
          body.keuangan.dokumen,
          body.keuangan.no_dokumen,
          body.keuangan.tgl_dokumen,
          body.keuangan.no_warkat,
          body.keuangan.tgl_valuta,
          body.keuangan.kode_cust,
          body.keuangan.kode_akun_debet,
          body.keuangan.kode_supp,
          body.keuangan.kode_akun_kredit,
          body.keuangan.kode_akun_diskon,
          body.keuangan.kurs,
          body.keuangan.debet_rp,
          body.keuangan.kredit_rp,
          body.keuangan.jumlah_rp,
          body.keuangan.jumlah_mu,
          body.keuangan.pajak,
          body.keuangan.kosong,
          body.keuangan.kepada,
          body.keuangan.catatan,
          body.keuangan.status,
          body.keuangan.userid,
          body.keuangan.tgl_update,
          body.keuangan.status_approved,
          body.keuangan.tgl_approved,
          body.keuangan.tgl_pengakuan,
          body.keuangan.no_TTP,
          body.keuangan.tgl_TTP,
          body.keuangan.kode_sales,
          body.keuangan.kode_fk,
          body.keuangan.approval,
          body.keuangan.tgl_setorgiro,
          body.keuangan.faktur,
          body.keuangan.barcode,
          body.keuangan.komplit,
          body.keuangan.validasi1,
          body.keuangan.validasi2,
          body.keuangan.validasi3,
          body.keuangan.validasi_ho2,
          body.keuangan.validasi_ho3,
          body.keuangan.validasi_catatan,
          body.keuangan.tolak_catatan,
          body.keuangan.kode_kry,
          body.keuangan.tgl_trxdokumen,
          body.keuangan.api_id,
          body.keuangan.api_catatan,
          body.keuangan.api_pending,
          body.keuangan.bm_pos,
        ];

        const keuanganResult = await connection.query(quKeuangan, keuanganValue);
        if (!keuanganResult) throw new Error('Gagal menyimpan RPE');

        const updateResult = await connection.query(
          `UPDATE tb_m_rpe SET ${body.batal === 'Y' ? 'kode_dokumen_rev' : 'kode_dokumen'} = ? WHERE kode_rpe = ?`,
          [keuanganCode[0]['@pUcode'], body.kode_rpe],
        );
        if (!updateResult) throw new Error('Gagal menyimpan RPE');
      }
    }

    await connection.commit();
    return sqlQuMRPEResult;
  } catch (error) {
    // Rollback transaction if any query fails
    if (connection) await connection.rollback();
    throw error;
  } finally {
    // Always release connection after transaction is complete
    if (connection) connection.release();
  }
};
module.exports = {
  getDetailRPE,
  getMasterRPE,
  getListRPE,
  getListDetailRPE,
  getHargaEkspedisi,
  postSimpanRPE,
  getJurnalRPE,
  patchEditSimpanRPE,
};
