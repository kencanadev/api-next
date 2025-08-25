const { dbKCNAPI } = require('../../../../../config/fasdbs');
const { initializeBranchConnections, kcnapiConnection } = require('../../../../../config/orm');
const redisClient = require('../../../../../redisClient');
const { getSp_GenerateUcode, jurnalOtomatis, jurnalOtomatisSequlize, getSp_GenerateUcodePU } = require('../../../global');
const moment = require('moment');
async function generateWhereSQL(connection) {
  let bankstr = '';
  const query = 'SELECT no_rekening FROM tb_m_akun_bank WHERE aktif = "Y"';
  const [rows] = await connection.query(query);

  if (rows.length > 0) {
    for (const row of rows) {
      bankstr += `(a.account_number="${row.no_rekening.trim()}") OR `;
    }
  } else {
    bankstr += '(a.account_number="XXX") OR ';
  }

  if (bankstr) {
    bankstr = bankstr.slice(0, -4); // Menghapus " OR " terakhir
    return `(${bankstr}) `;
  }

  return ''; // Mengembalikan string kosong jika tidak ada kondisi
}

const getListMutasiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbKCNApiC = await dbKCNAPI.promise();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const bankstr = await generateWhereSQL(dbEnt);
  let conditions = [];
  selectSql = `
      SELECT
  a.id,
  a.account_number,
  a.valuta,
IF
  ( a.description = '&nbsp;', '', REPLACE ( REPLACE ( a.description, '\n', '' ), '\r', ' ' ) ) AS description,
a.amount,
a.type,
a.balance,
a.updated_at,
a.created_at,
a.mutation_id,
a.token,
a.reconcil,
a.trx,
b.entitas,
b.account_name,
b.bank_name,
IF
  ( DATE ( valuta )< curdate(), 'Y', 'N' ) AS red,
IF
  ( a.token = 'PEND', 'Y', 'N' ) AS pending,
  a.kode_dokumen,
  a.no_dokumen,
  a.dokumen,
  a.userid,
  a.tgl_update,
  a.kode_cust,
  a.nama_cust,
  a.kode_sales,
  a.nama_sales,
  a.catatan 
FROM
  mutasi a
  LEFT JOIN cabang b ON b.account_number = a.account_number 
WHERE
  ifnull( a.amount, 0 )> 0 
  AND a.valuta > "2021-12-08" AND ${bankstr} AND
   `;
  if (params.param1 !== 'all') {
    conditions.push(`a.valuta between "${params.param1}"`);
    if (params.param2 !== 'all') {
      conditions.push(`"${params.param2} 23.59.59" AND a.valuta > "2021-12-08" `);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`b.bank_name like "%${params.param3}%"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`a.account_number like "%${params.param4}%"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`b.account_name like "%${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`a.description like "%${params.param6}%"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.nama_cust like "%${params.param7}%"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`a.account_number="${params.param8}"`);
  }

  if (params.param9 !== 'all') {
    if (params.param9 === 'DB') {
      conditions.push(`a.type = "DB"`);
    } else if (params.param9 === 'CR') {
      conditions.push(`a.type = "CR"`);
    }
  }
  if (params.param10 !== 'all') {
    if (params.param10 == 0) {
      conditions.push('a.reconcil = "Y"');
    } else if (params.param10 == 1) {
      conditions.push('a.reconcil = "N"');
    }
  }
  if (params.param11 !== 'all') {
    conditions.push(`a.dokumen="${params.param11}"`);
  }
  if (params.param12 !== 'all') {
    conditions.push(`a.account_number LIKE "${params.param12}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }

  return dbKCNApiC.query(selectSql);
};
const getListTabNoRek = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `SELECT '' AS kode_akun, '' AS nama_bank, 'Semua' AS no_rekening
UNION ALL
SELECT a.kode_akun, a.nama_bank, a.no_rekening 
	FROM tb_m_akun_bank a 
	WHERE a.aktif = "Y" `;
  return dbEnt.query(selectSql);
};

const getListAkunKasMutasiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
        SELECT
  kode_akun,
  no_akun,
  nama_akun,
  header,
  aktif,
  tipe,
  normal,
  k.kurs,
  k.kurs_pajak,
  k.kode_mu,
IF
  (
    ifnull( tingkat, 1 )= 1,
    no_akun,
  IF
    (
      grp = "Y",(
      CASE
          tingkat 
          WHEN 2 THEN
          concat( space( 2 ), no_akun ) 
          WHEN 3 THEN
          concat( space( 4 ), no_akun ) 
          WHEN 4 THEN
          concat( space( 6 ), no_akun ) ELSE concat( space( 8 ), no_akun ) 
        END 
        ),
        (
        CASE
            tingkat 
            WHEN 2 THEN
            concat( space( 4 ), no_akun ) 
            WHEN 3 THEN
            concat( space( 6 ), no_akun ) 
            WHEN 4 THEN
            concat( space( 8 ), no_akun ) ELSE concat( space( 10 ), no_akun ) 
          END 
          ))) AS noakun,
    IF
      (
        ifnull( tingkat, 1 )= 1,
        nama_akun,
      IF
        (
          grp = "Y",(
          CASE
              tingkat 
              WHEN 2 THEN
              concat( space( 2 ), nama_akun ) 
              WHEN 3 THEN
              concat( space( 4 ), nama_akun ) 
              WHEN 4 THEN
              concat( space( 6 ), nama_akun ) ELSE concat( space( 8 ), nama_akun ) 
            END 
            ),
            (
            CASE
                tingkat 
                WHEN 2 THEN
                concat( space( 4 ), nama_akun ) 
                WHEN 3 THEN
                concat( space( 6 ), nama_akun ) 
                WHEN 4 THEN
                concat( space( 8 ), nama_akun ) ELSE concat( space( 10 ), nama_akun ) 
              END 
              ))) AS namaakun,
          udf_issubledger ( kode_akun ) AS isledger,
          udf_saldobalanceglmu (
            kode_akun,
          curdate()) AS balance 
        FROM
          tb_m_akun
          LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = tb_m_akun.kode_mu
        WHERE
          tipe = "Kas" 
          AND aktif = "Y" 
        ORDER BY
        no_akun 
  LIMIT 25
   `;
  return dbEnt.query(selectSql);
};

const getCekAkunKasMutasiBank = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
      SELECT no_rekening FROM tb_m_akun_bank WHERE aktif = "Y" AND kode_akun = "${params.param1}"
   `;
  return dbEnt.query(selectSql);
};

const getCekPenerimaanWarkatDialog = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT kode_dokumen,dokumen,no_dokumen,tgl_dokumen,d.nama_relasi as keterangan, 
                              IF(kosong="B","Warkat",IF(kosong="T","Tolak",IF(kosong="C","Cair", 
                                IF(TRIM(IFNULL(no_warkat,""))<>"","Transfer","Tunai")))) AS jenis, 
                              jumlah_mu as jumlah_rp 
                              FROM tb_m_keuangan a 
                              LEFT OUTER JOIN tb_m_akun_bank b ON b.kode_akun= a.kode_akun_debet 
                              LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=a.kode_cust 
                              LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi=c.kode_relasi 
                              WHERE a.api_pending="Y" AND b.no_rekening='${params.param1}' 
                              AND a.tgl_dokumen>="${params.param2}" 
                              AND CEIL(jumlah_mu)=${params.param3}
                              AND api_catatan="${params.param4}" AND dokumen="${params.param5}";`;
  return dbEnt.query(selectSql);
};
// const postUpdateWarkatMutasiBank = async (body, connection, dbKCN, t) => {
//   const TIMEOUT = 30000;
//   let kodePPI;

//   const executeWithTimeout = async () => {
//     const [uCodePPI] = await getSp_GenerateUcode(body.entitas, 'PU');
//     kodePPI = uCodePPI[0]['@pUcode'];

//     // Master
//     const quMaster = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_um, no_kontrak_um ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
//     const quDetail = `INSERT INTO tb_d_penerimaan ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;

//     const valueMaster = [
//       kodePPI,
//       body.dokumen,
//       body.no_dokumen,
//       body.tgl_dokumen,
//       body.no_warkat,
//       body.tgl_valuta,
//       body.kode_cust,
//       body.kode_akun_debet,
//       body.kode_supp,
//       body.kode_akun_kredit,
//       body.kode_akun_diskon,
//       body.kurs,
//       body.debet_rp,
//       body.kredit_rp,
//       body.jumlah_rp,
//       body.jumlah_mu,
//       body.pajak,
//       body.kosong,
//       body.kepada,
//       body.catatan,
//       body.status,
//       body.userid,
//       body.tgl_update,
//       body.status_approved,
//       body.tgl_approved,
//       body.tgl_pengakuan,
//       body.no_TTP,
//       body.tgl_TTP,
//       body.kode_sales,
//       body.kode_fk,
//       body.approval,
//       body.tgl_setorgiro,
//       body.faktur,
//       body.barcode,
//       body.komplit,
//       body.validasi1,
//       body.validasi2,
//       body.validasi3,
//       body.validasi_ho2,
//       body.validasi_ho3,
//       body.validasi_catatan,
//       body.tolak_catatan,
//       body.kode_kry,
//       body.tgl_trxdokumen,
//       body.api_id,
//       body.api_pending,
//       body.api_catatan,
//       body.api_norek,
//       body.kode_aktiva,
//       body.kode_um,
//       body.no_kontrak_um,
//     ];

//     await connection.query(quMaster, {
//       replacements: valueMaster,
//       transaction: t,
//     });

//     // Detail
//     if (body.detail) {
//       for (const itemDetail of body.detail) {
//         const valueDetail = [kodePPI, itemDetail.kode_fj, itemDetail.id_dokumen, itemDetail.bayar_mu, itemDetail.pay];
//         await connection.query(quDetail, {
//           replacements: valueDetail,
//           transaction: t,
//         });
//       }
//     }

//     // Jurnal
//     if (body.jurnal) {
//       await jurnalOtomatisSequlize(body.jurnal, connection, kodePPI, t);
//     }

//     const query = `UPDATE mutasi
//                               SET reconcil= "Y", trx="Y",
//                               kode_dokumen= ?,
//                               dokumen= ?,
//                               no_dokumen= ?,
//                               userid=?,
//                               tgl_update= ?
//                               WHERE id= ?;
//     `;
//     await dbKCN.query(query, {
//       replacements: [
//         kodePPI,
//         body.dokumen,
//         body.no_dokumen,
//         body.userid,
//         moment().format('YYYY-MM-DD HH:mm:ss'),
//         body.api_id,
//       ],
//     });
//     return kodePPI;
//   };

//   try {
//     const timeoutPromise = new Promise((_, reject) => {
//       setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
//     });

//     const result = await Promise.race([executeWithTimeout(), timeoutPromise]);
//     return result;
//   } catch (error) {
//     console.error(error);
//     dbKCNAPI.query('ROLLBACK');
//     console.error('Error saving data:', error);
//     throw new Error(`Error saving data: ${error.original ?? error}`);
//   }
// };
const postUpdateWarkatMutasiBank = async (body, connection, t) => {
  let kodePPI;
  try {
    const tokenKey = `token:${body.token}`;
    const tokenStatus = await redisClient.get(tokenKey);
    if (!tokenStatus) {
      throw new Error('Token tidak valid atau sudah digunakan.');
      // return {
      //   result: 'Token tidak valid atau sudah digunakan.',
      //   token: body.token,
      // };
    }
    await redisClient.del(tokenKey); // hapus token agar one-time

    const [uCodePPI] = await getSp_GenerateUcodePU(body.entitas);
    kodePPI = uCodePPI[0]['@pUcode'];

    // Master
    const quMaster = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_um, no_kontrak_um ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quDetail = `INSERT INTO tb_d_penerimaan ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;

    const valueMaster = [
      kodePPI,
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
      body.kode_um,
      body.no_kontrak_um,
    ];

    await connection.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    // Detail
    if (body.detail) {
      for (const itemDetail of body.detail) {
        const valueDetail = [kodePPI, itemDetail.kode_fj, itemDetail.id_dokumen, itemDetail.bayar_mu, itemDetail.pay];
        await connection.query(quDetail, {
          replacements: valueDetail,
          transaction: t,
        });
      }
    }

    // Jurnal
    if (body.jurnal) {
      await jurnalOtomatisSequlize(body.jurnal, connection, kodePPI, t);
    }

    return kodePPI;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const getDaftarPenerimaanWarkat = async (ent, params, recordCount) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql;
  if (recordCount == 1) {
    selectSql = `
    SELECT
  kode_dokumen,
  dokumen,
  no_dokumen,
  tgl_dokumen,
  d.nama_relasi AS keterangan,
IF
  (
    kosong = "${params.param6}",
    "Warkat",
  IF
    (
      kosong = "T",
      "Tolak",
    IF
      (
        kosong = "C",
        "Cair",
      IF
      ( TRIM( IFNULL( no_warkat, "" ))<> "", "Transfer", "Tunai" )))) AS jenis,
  jumlah_mu AS jumlah_rp 
FROM
  tb_m_keuangan a
  LEFT OUTER JOIN tb_m_akun_bank b ON b.kode_akun = a.kode_akun_debet
  LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
  LEFT OUTER JOIN tb_m_relasi d ON d.kode_relasi = c.kode_relasi 
WHERE
  a.api_pending = "Y" 
  AND b.no_rekening = '${params.param1}' 
  AND a.tgl_dokumen >= "${params.param2}" 
  AND CEIL( jumlah_mu ) = ${params.param3}
  AND api_catatan = "${params.param4}"
  AND dokumen = "${params.param5}";
    `;
  } else if (recordCount == 0) {
    selectSql = `
    SELECT
  kode_dokumen,
  dokumen,
  no_dokumen,
  tgl_dokumen,
  catatan AS keterangan,
IF
  (
    kosong = "${params.param6}",
    "Warkat",
  IF
    (
      kosong = "T",
      "Tolak",
    IF
      (
        kosong = "C",
        "Cair",
      IF
      ( TRIM( IFNULL( no_warkat, "" ))<> "", "Transfer", "Tunai" )))) AS jenis,
  jumlah_mu AS jumlah_rp  
  FROM tb_m_keuangan  
WHERE
  dokumen = "${params.param5}" 
  AND ( kosong = "${params.param6}" OR kosong = "C" OR kosong = "T" ) 
  AND kosong = "${params.param6}" 
  AND CEIL( jumlah_mu )= ${params.param3};`;
  } else {
    throw new Error('Invalid recordCount value');
  }

  return dbEnt.query(selectSql);
};
const postUpdateApiBank = async (body, DBAPI, t) => {
  try {
    const quUpdateMutasi = `UPDATE mutasi SET 
    reconcil = ?,
    trx = ?,
    kode_dokumen = ?,
    dokumen = ?,
    no_dokumen = ?,
    userid = ?,
    tgl_update = ?
    WHERE
    id = ?;`;
    const valueUpdateMutasi = [
      body.proses === 'CLOSE' ? 'Y' : body.proses === 'RELEASE' ? 'N' : null,
      body.proses === 'CLOSE' ? 'Y' : body.proses === 'RELEASE' ? 'N' : null,
      body.proses === 'CLOSE' ? '' : body.proses === 'RELEASE' ? '' : body.kode_dokumen,
      body.proses === 'CLOSE' ? 'CLOSE' : body.proses === 'RELEASE' ? '' : body.dokumen,
      body.proses === 'CLOSE' ? body.no_dokumen : body.proses === 'RELEASE' ? '' : null,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      body.id,
    ];
    await DBAPI.query(quUpdateMutasi, {
      replacements: valueUpdateMutasi,
      transaction: t,
    });
  } catch (error) {
    throw new Error(error.message);
  }
};

const postSimpanPemasukkanLainBM = async (body, dbEnt, t) => {
  let pUcode;
  try {
    const [result] = await getSp_GenerateUcode(body.entitas, body.dokumen === 'BM' ? 'BM' : 'BK');
    pUcode = result[0]['@pUcode'];

    // Header
    const SqlQueryHeader = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_catatan, api_pending, bm_pos ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

    const headerValues = [
      pUcode,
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
      body.api_catatan,
      body.api_pending,
      body.bm_pos,
    ];

    await dbEnt.query(SqlQueryHeader, { replacements: headerValues, transaction: t });

    // Alokasi Dana BM POS
    if (body.bm_pos === 'Y') {
      const SqlQueryQuPay = `INSERT INTO tb_d_penerimaan_pos ( kode_dokumen, kode_fj, id_dokumen, bayar_mu, pay ) VALUES (?, ?, ?, ?, ? );`;

      for (const alokasi of body.alokasi) {
        const quPayValues = [pUcode, alokasi.kode_fj, alokasi.id_dokumen, alokasi.bayar_mu, alokasi.pay];

        await dbEnt.query(SqlQueryQuPay, { replacements: quPayValues, transaction: t });
      }
    }

    // Jurnal
    const SqlQueryJurnal = `
    INSERT INTO tb_d_jurnal ( kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;

    for (const jurnal of body.jurnal) {
      const jurnalValues = [
        pUcode,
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
      ];

      await dbEnt.query(SqlQueryJurnal, { replacements: jurnalValues, transaction: t });
    }

    return pUcode;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const postFlaggingPencairan = async (body, dbAPIKCN, t, pUcode) => {
  try {
    const SqlQueryHeaderMutasi = `
        UPDATE mutasi
        SET reconcil= "Y", trx="Y",
            kode_dokumen= ?,
            dokumen= ?,
            no_dokumen= ?,
            kode_cust=?,
            nama_cust=?,
            kode_sales=?,
            nama_sales=?,
            userid=?,
            tgl_update= ?
        WHERE id= ?
    `;

    const headerValuesMutasi = [
      pUcode,
      body.dokumen,
      body.no_dokumen,
      body.kode_supp,
      body.kepada,
      body.kode_sales,
      body.nama_sales,
      body.userid,
      body.tgl_update,
      body.api_id,
    ];
    const [quAPIKCN] = await dbAPIKCN.query('SELECT * FROM mutasi where id = :id', {
      replacements: { id: body.api_id },
    });
    if (quAPIKCN.length > 0) {
      if (quAPIKCN[0].kode_dokumen === null || quAPIKCN[0].kode_dokumen === '') {
        await dbAPIKCN.query(SqlQueryHeaderMutasi, {
          replacements: headerValuesMutasi,
          transaction: t,
        });
      } else {
        throw new Error('Data sudah ada');
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const postStatusWarkatPHUMutasi = async (body, dbEnt, dbAPIKCN) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();
    // connectiondbAPIKCN = await dbAPIKCN.getConnection();
    await connection.beginTransaction();

    // Fungsi untuk memperbarui header PHU
    const updateHeaderPHU = async (body, connection) => {
      const SqlQueryHeader = `
                  UPDATE tb_m_keuangan 
                  SET 
                  dokumen = ?,
                  no_dokumen = ?,
                  tgl_dokumen = ?,
                  no_warkat = ?,
                  tgl_valuta = ?,
                  kode_cust = ?,
                  kode_akun_debet = ?,
                  kode_supp = ?,
                  kode_akun_kredit = ?,
                  kode_akun_diskon = ?,
                  kurs = ?,
                  debet_rp = ?,
                  kredit_rp = ?,
                  jumlah_rp = ?,
                  jumlah_mu = ?,
                  pajak = ?,
                  kosong = ?,
                  kepada = ?,
                  catatan = ?,
                  status = ?,
                  userid = ?,
                  tgl_update = ?,
                  status_approved = ?,
                  tgl_approved = ?,
                  tgl_pengakuan = ?,
                  no_TTP = ?,
                  tgl_TTP = ?,
                  kode_sales = ?,
                  kode_fk = ?,
                  approval = ?,
                  tgl_setorgiro = ?,
                  faktur = ?,
                  barcode = ?,
                  komplit = ?,
                  validasi1 = ?,
                  validasi2 = ?,
                  validasi3 = ?,
                  validasi_ho2 = ?,
                  validasi_ho3 = ?,
                  validasi_catatan = ?,
                  tolak_catatan = ?,
                  kode_kry = ?,
                  tgl_trxdokumen = ?,
                  api_id = ?,
                  api_catatan = ?,
                  api_pending = ?,
                  kode_um = ?,
                  no_kontrak_um = ? 
                  WHERE
                      kode_dokumen = ?
              `;

      const headerValues = [
        'dokumen',
        'no_dokumen',
        'tgl_dokumen',
        'no_warkat',
        'tgl_valuta',
        'kode_cust',
        'kode_akun_debet',
        'kode_supp',
        'kode_akun_kredit',
        'kode_akun_diskon',
        'kurs',
        'debet_rp',
        'kredit_rp',
        'jumlah_rp',
        'jumlah_mu',
        'pajak',
        'kosong',
        'kepada',
        'catatan',
        'status',
        'userid',
        'tgl_update',
        'status_approved',
        'tgl_approved',
        'tgl_pengakuan',
        'no_TTP',
        'tgl_TTP',
        'kode_sales',
        'kode_fk',
        'approval',
        'tgl_setorgiro',
        'faktur',
        'barcode',
        'komplit',
        'validasi1',
        'validasi2',
        'validasi3',
        'validasi_ho2',
        'validasi_ho3',
        'validasi_catatan',
        'tolak_catatan',
        'kode_kry',
        'tgl_trxdokumen',
        'api_id',
        'api_catatan',
        'api_pending',
        'kode_um',
        'no_kontrak_um',
        'kode_dokumen',
      ]; // Memetakan nilai-nilai untuk header phu

      const headerValuesMapped = headerValues.map((a) => (body[a] !== undefined ? body[a] : null));
      const [headerResult] = await connection.query(SqlQueryHeader, headerValuesMapped);

      if (headerResult.affectedRows === 0) {
        throw new Error('Gagal memperbarui header PHU');
      }
    };

    // Fungsi untuk Update Mutasi
    const updatePlagMutasi = async (body, connection) => {
      const SqlQueryHeader = `
                  UPDATE mutasi
                  SET reconcil= "Y", trx="Y",
                      kode_dokumen= ?,
                      dokumen= ?,
                      no_dokumen= ?,
                      kode_cust=?,
                      nama_cust=?,
                      kode_sales=?,
                      nama_sales=?,
                      userid=?,
                      tgl_update= ?
                  WHERE id= ?
              `;

      const headerValues = [
        'kode_dokumen',
        'dokumen',
        'no_dokumen',
        'kode_supp',
        'kepada',
        'kode_sales',
        'nama_sales',
        'userid',
        'tgl_update',
        'api_id',
      ]; // Memetakan nilai-nilai untuk header phu

      const headerValuesMapped = headerValues.map((a) => (body[a] !== undefined ? body[a] : null));
      const [headerResult] = await connection.query(SqlQueryHeader, {
        replacements: headerValuesMapped,
      });

      if (headerResult.affectedRows === 0) {
        throw new Error('Gagal memperbarui header PHU');
      }
    };

    // Fungsi untuk menyimpan detail jurnal
    const saveJurnalDetail = async (jurnal, connection, kode_dokumen) => {
      const SqlQueryJurnal = `
                  INSERT INTO tb_d_jurnal 
                  (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
                  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
              `;

      const jurnalValues = [
        kode_dokumen,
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

      const [jurnalResult] = await connection.query(SqlQueryJurnal, jurnalValues);

      if (!jurnalResult) {
        throw new Error('Gagal menyimpan detail jurnal');
      }
    };

    if (body.pelunasan === 'Pencairan' || body.pelunasan === 'Penolakan') {
      await updateHeaderPHU(body, connection);
      await updatePlagMutasi(body, dbAPIKCN);
      if (body.pelunasan === 'Penolakan') {
        const minID = 2000;
        const maxID = 2999;
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen BETWEEN ? AND ?`;

        await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, minID, maxID]);
      }
      if (body.pelunasan === 'Pencairan') {
        const minID = 3000;
        const maxID = 3999;
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen BETWEEN ? AND ?`;

        await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, minID, maxID]);
      }
      if (body.jurnal && Array.isArray(body.jurnal)) {
        for (const jurnal of body.jurnal) {
          await saveJurnalDetail(jurnal, connection, body.kode_dokumen);
        }
      }

      await connection.commit();
      await dbAPIKCN.query('COMMIT');
      return {
        success: true,
        message: 'Data PHU berhasil diperbarui.',
      };
    } else if (body.pelunasan === 'Pembatalan') {
      for (const jurnal of body.jurnal) {
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen = ?`;

        await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, jurnal.id_dokumen]);
      }

      await updateHeaderPHU(body, connection);
      await connection.commit();

      return {
        success: true,
        message: 'Data PHU berhasil diperbarui.',
      };
    }
  } catch (error) {
    dbAPIKCN.query('ROLLBACK');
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

const postUpdateCatatanMutasiBank = async (body, connection, transaction) => {
  try {
    const query = `UPDATE mutasi SET catatan = :catatan WHERE id = :id`;
    return await connection.query(query, {
      replacements: { catatan: body.catatan, id: body.id },
      transaction,
    });
  } catch (error) {
    console.error('Error saving data:', error.message);
    throw new Error(`Error saving data : ${error.message}`);
  }
};
module.exports = {
  getListMutasiBank,
  getListTabNoRek,
  getListAkunKasMutasiBank,
  getCekAkunKasMutasiBank,
  getCekPenerimaanWarkatDialog,
  postUpdateWarkatMutasiBank,
  getDaftarPenerimaanWarkat,
  postUpdateApiBank,
  postSimpanPemasukkanLainBM,
  postStatusWarkatPHUMutasi,
  postUpdateCatatanMutasiBank,
  postFlaggingPencairan,
};
