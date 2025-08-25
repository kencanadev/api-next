const { createBranchDBPools } = require('../../../../config/fasdbs');
const moment = require('moment');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode, jurnalOtomatisSequlize, auditOtomatisSequelize } = require('../../global');
const redisClient = require('../../../../redisClient');
const getListMB = async (ent, param1, param2, param3, param4, param5, param6, param7, param8, param9, param10) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
        IF
            ( g.no_kpb IS NULL, '-', g.no_kpb ) AS no_kpb,
        IF
            ( g.status_export IS NULL, '-', g.status_export ) AS export_kpb,
            a.*,#       IF(IFNULL(a.jenis_mb,"")="",
    #       IF(a.jenis_kirim="KG","Expedisi Kirim Gudang","Expedisi Kirim Langsung"),
        IF
            (
                IFNULL( a.jenis_mb, "" )= "",
            IF
                (
                    IFNULL( a.jenis_kirim, "" )= "",
                    "Mutasi Barang Antar Gudang",
                IF
                    (
                        a.jenis_kirim = "KG",
                        "Expedisi Kirim Gudang",
                    IF
                    ( a.jenis_kirim = "KL", "Expedisi Kirim Langsung", "Mutasi Barang Antar Gudang" ))),
            IF
                (
                    a.jenis_mb = "MKL",
                    "Mobil Sendiri Langsung",
                IF
                    (
                        a.jenis_mb = "MKG",
                        "Mobil Sendiri Gudang",
                    IF
                        (
                            a.jenis_mb = "KG",
                            "Expedisi Kirim Gudang",
                            IF
                            (
                                a.jenis_mb = "MB", "Mutasi Barang Antar Gudang",
                        IF
                        ( a.jenis_mb = "AG", "DO Pabrik", "Expedisi Kirim Langsung" )))))) AS jenis,
            b.nama_gudang gudang_asal,
            c.nama_gudang gudang_tujuan,
            udf_no_kontrak ( a.kode_mb ) AS no_kontrak,
            d.totberat,
            CONVERT (
                a.keterangan,
            CHAR ( 200 )) ket,
            h.no_mb AS group_mb 
        FROM
            tb_m_mb a
            LEFT OUTER JOIN tb_m_gudang b ON b.kode_gudang = a.kode_gudang
            LEFT OUTER JOIN tb_m_gudang c ON c.kode_gudang = a.kode_tujuan
            LEFT OUTER JOIN tb_m_mb h ON h.kode_mb = a.fbm_kode_group
            LEFT OUTER JOIN (
            SELECT
                kode_mb,
                CONVERT (
                    SUM(
                    qty_std * IFNULL( i.berat, 0 )),
                DECIMAL ( 18, 4 )) totberat,
                no_kontrak 
            FROM
                tb_d_mb d
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
            GROUP BY
                d.kode_mb 
            ) d ON d.kode_mb = a.kode_mb
            LEFT OUTER JOIN ( SELECT DISTINCT kode_mb, kode_fpb, id_fpb FROM tb_d_mb d GROUP BY d.kode_mb ) e ON e.kode_mb = a.kode_mb
            LEFT OUTER JOIN ( SELECT kode_kpb, kode_fpb, id_fpb FROM tb_d_kpb f ) f ON f.kode_fpb = e.kode_fpb 
            AND f.id_fpb = e.id_fpb
            LEFT OUTER JOIN ( SELECT g.kode_kpb, no_kpb, status_export FROM tb_m_kpb g ) g ON g.kode_kpb = f.kode_kpb 
        WHERE
   `;

  if (param1 !== 'all') {
    conditions.push(`b.nama_gudang LIKE "${param1}%"`);
  }
  if (param2 !== 'all') {
    conditions.push(`c.nama_gudang LIKE "${param2}%"`);
  }
  if (param3 !== 'all') {
    conditions.push(`a.nopol LIKE "${param3}%"`);
  }
  if (param4 !== 'all') {
    conditions.push(`a.via LIKE "${param4}%"`);
  }
  if (param5 !== 'all') {
    conditions.push(`a.nama_gudang_cabang = "${param5}"`);
  }
  if (param6 !== 'all') {
    conditions.push(`a.kontrak = "${param6}"`);
  }
  if (param7 !== 'all') {
    conditions.push(`a.no_mb LIKE "${param7}%"`);
  }
  if (param8 !== 'all') {
    conditions.push(`a.tgl_mb BETWEEN '${param8}'`);
  } else {
    conditions.push(`a.tgl_mb BETWEEN "2000-01-01"`);
  }
  if (param9 !== 'all') {
    conditions.push(`"${param9} 23:59:59"`);
  } else {
    conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (param10 !== 'all') {
    conditions.push(`a.jenis_mb = "${param10}"`);
  }
  // if (param10 === 'all') {
  //   var param10modified = ``;
  // } else {
  //   var param10modified = `WHERE
  //   a.jenis = "${param10}"`;
  // }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += `
  ORDER BY
    a.no_mb 
    ) a
 `;
  // --${param10modified}
  return dbEnt.query(selectSql);
};
const getListKendaraanMB = async (ent) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT DISTINCT
        TRIM( nopol ) AS nopol 
    FROM
        tb_m_mb 
    WHERE
        LENGTH(
        IFNULL( nopol, "" ))> 6 
    ORDER BY
        TRIM( nopol );
   `;
  return dbEnt.query(selectSql);
};

// const postSimpanMb = async (body, dbEnt, generatePucode) => {
//   let connection;
//   let pUcodeAll = [];
//   try {
//     connection = await dbEnt.getConnection();
//     await connection.beginTransaction();

//     let firstPUcode;

//     for (let i = 0; i < body.header.length; i++) {
//       const header = body.header[i];
//       if (body.pembatalan === 'Y') {
//         const sqlUpdateStatus = `UPDATE tb_m_mb SET STATUS="Tertutup" WHERE no_mb = '${header.no_mb}'`;
//          const updateResult = await connection.query(sqlUpdateStatus);
//          if (!updateResult) {
//              throw new Error("Gagal menghapus detail");
//          }
//          continue; // Skip the rest of the loop if pembatalan is 'Y'
//       }
//           // Generate pUcode for each header
//           const [pUcodeResult] = await generatePucode();
//           const pUcode = pUcodeResult["@pUcode"];
//           pUcodeAll.push(pUcode);
//           // Store pUcode of the first header
//           if (i === 0) {
//               firstPUcode = pUcode;
//           }

//           const SqlQueryHeader = `
//         INSERT INTO tb_m_mb (kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, ekspedisi, toleransi, harga_eks, harga_tambahan, jenis_mobil, jenis_kirim, fbm, fbm_no_so, fbm_kode_group, fbm_no_group, finalisasi, pengajuan, approval, tgl_finalisasi, tgl_pengajuan, tgl_update_app, user_pengajuan, user_approval, jenis_mb, pengemudi, do_kode_sj)
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//       `;

//           const headerValues = [
//               pUcode,
//               header.no_mb,
//               header.tgl_mb,
//               header.tgl_valuta,
//               header.kode_gudang,
//               header.kode_tujuan,
//               header.netto_rp,
//               header.total_berat,
//               header.keterangan,
//               header.status,
//               header.userid,
//               header.tgl_update,
//               header.persediaan,
//               header.no_reff,
//               header.kode_supp,
//               header.kode_cust,
//               header.nopol,
//               header.via,
//               header.alamat_kirim,
//               header.kontrak,
//               header.status_export,
//               header.kode_gudang_cabang,
//               header.nama_gudang_cabang,
//               header.fdo,
//               header.ekspedisi,
//               header.toleransi,
//               header.harga_eks,
//               header.harga_tambahan,
//               header.jenis_mobil,
//               header.jenis_kirim,
//               header.fbm,
//               header.fbm_no_so,
//               body.pembatalan === "Y"
//                   ? header.fbm_kode_group
//                   : header.jenis_mb !== "MB"
//                   ? firstPUcode
//                   : header.fbm_kode_group,
//               header.fbm_no_group,
//               header.finalisasi,
//               header.pengajuan,
//               header.approval,
//               header.tgl_finalisasi,
//               header.tgl_pengajuan,
//               header.tgl_update_app,
//               header.user_pengajuan,
//               header.user_approval,
//               header.jenis_mb,
//               header.pengemudi,
//               header.do_kode_sj,
//           ];

//           const headerResult = await connection.query(SqlQueryHeader, headerValues);
//           if (!headerResult) {
//               throw new Error("Gagal menyimpan header MB");
//           }

//           for (const detail of header.detail) {
//               const SqlQueryDetail = `
//           INSERT INTO tb_d_mb (
//             kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref
//           )
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//               const detailValues = [
//                   pUcode,
//                   detail.id_mb,
//                   detail.kode_pmb,
//                   detail.id_pmb,
//                   detail.kode_item,
//                   detail.satuan,
//                   detail.qty,
//                   detail.sat_std,
//                   detail.qty_std,
//                   detail.harga_rp,
//                   detail.jumlah_rp,
//                   detail.berat,
//                   detail.hpp,
//                   detail.no_kontrak,
//                   detail.kode_fpb,
//                   detail.id_fpb,
//                   detail.export,
//                   detail.no_refkontrak,
//                   detail.fbm_id_so,
//                   detail.fbm_kode_so,
//                   detail.nota,
//                   detail.berat_cetak,
//                   detail.no_mbref,
//               ];

//               const detailResult = await connection.query(SqlQueryDetail, detailValues);
//               if (!detailResult) {
//                   throw new Error("Gagal menyimpan detail SJ");
//               }
//           }

//           for (const jurnal of header.jurnal) {
//               const SqlQueryJurnal = `
//           INSERT INTO tb_d_jurnal
//           (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//               const jurnalValues = [
//                   pUcode,
//                   jurnal.id_dokumen,
//                   jurnal.dokumen,
//                   jurnal.tgl_dokumen,
//                   jurnal.kode_akun,
//                   jurnal.kode_subledger,
//                   jurnal.kurs,
//                   jurnal.debet_rp,
//                   jurnal.kredit_rp,
//                   jurnal.jumlah_rp,
//                   jurnal.jumlah_mu,
//                   jurnal.catatan,
//                   jurnal.no_warkat,
//                   jurnal.tgl_valuta,
//                   jurnal.persen,
//                   jurnal.kode_dept,
//                   jurnal.kode_kerja,
//                   jurnal.approval,
//                   jurnal.posting,
//                   jurnal.rekonsiliasi,
//                   jurnal.tgl_rekonsil,
//                   jurnal.userid,
//                   jurnal.tgl_update,
//                   jurnal.audit,
//                   jurnal.kode_kry,
//                   jurnal.kode_jual,
//                   jurnal.no_kontrak_um,
//               ];

//               const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValues);
//               if (!jurnalResult) {
//                   throw new Error("Gagal menyimpan detail jurnal");
//               }
//           }
//       }

//     await connection.commit();
//     return pUcodeAll;
//   } catch (error) {
//     if (connection) {
//       await connection.rollback();
//     }
//     throw error;
//   } finally {
//     if (connection) {
//       connection.release();
//     }
//   }
// };
// const postSimpanMb = async (body, dbEnt, generatePucode) => {
//   let connection;
//   let pUcodeAll = [];
//   try {
//     connection = await dbEnt.getConnection();
//     await connection.beginTransaction();

//     let firstPUcode;
//     if (body.pembatalan === 'Y') {
//       const sqlUpdateStatus = `UPDATE tb_m_mb SET STATUS="Tertutup" WHERE no_mb = '${body.no_mb_pembatalan}'`;
//       const updateResult = await connection.query(sqlUpdateStatus);
//       if (!updateResult) {
//         throw new Error('Gagal menghapus detail');
//       } // Skip the rest of the loop if pembatalan is 'Y'
//     }
//     for (let i = 0; i < body.header.length; i++) {
//       const header = body.header[i];

//       // Generate pUcode for each header
//       const [pUcodeResult] = await generatePucode();
//       const pUcode = pUcodeResult['@pUcode'];
//       pUcodeAll.push(pUcode);
//       // Store pUcode of the first header
//       if (i === 0) {
//         firstPUcode = pUcode;
//       }

//       const SqlQueryHeader = `
//         INSERT INTO tb_m_mb (kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, ekspedisi, toleransi, harga_eks, harga_tambahan, jenis_mobil, jenis_kirim, fbm, fbm_no_so, fbm_kode_group, fbm_no_group, finalisasi, pengajuan, approval, tgl_finalisasi, tgl_pengajuan, tgl_update_app, user_pengajuan, user_approval, jenis_mb, pengemudi, do_kode_sj)
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//       `;

//       const headerValues = [
//         pUcode,
//         header.no_mb,
//         header.tgl_mb,
//         header.tgl_valuta,
//         header.kode_gudang,
//         header.kode_tujuan,
//         header.netto_rp,
//         header.total_berat,
//         header.keterangan,
//         header.status,
//         header.userid,
//         header.tgl_update,
//         header.persediaan,
//         header.no_reff,
//         header.kode_supp,
//         header.kode_cust,
//         header.nopol,
//         header.via,
//         header.alamat_kirim,
//         header.kontrak,
//         header.status_export,
//         header.kode_gudang_cabang,
//         header.nama_gudang_cabang,
//         header.fdo,
//         header.ekspedisi,
//         header.toleransi,
//         header.harga_eks,
//         header.harga_tambahan,
//         header.jenis_mobil,
//         header.jenis_kirim,
//         header.fbm,
//         header.fbm_no_so,
//         body.pembatalan === 'Y'
//           ? header.fbm_kode_group
//           : header.jenis_mb !== 'MB'
//           ? firstPUcode
//           : header.fbm_kode_group,
//         header.fbm_no_group,
//         header.finalisasi,
//         header.pengajuan,
//         header.approval,
//         header.tgl_finalisasi,
//         header.tgl_pengajuan,
//         header.tgl_update_app,
//         header.user_pengajuan,
//         header.user_approval,
//         header.jenis_mb,
//         header.pengemudi,
//         header.do_kode_sj,
//       ];

//       const headerResult = await connection.query(SqlQueryHeader, headerValues);
//       if (!headerResult) {
//         throw new Error('Gagal menyimpan header MB');
//       }

//       for (const detail of header.detail) {
//         const SqlQueryDetail = `
//           INSERT INTO tb_d_mb (
//             kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref
//           )
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//         const detailValues = [
//           pUcode,
//           detail.id_mb,
//           detail.kode_pmb,
//           detail.id_pmb,
//           detail.kode_item,
//           detail.satuan,
//           detail.qty,
//           detail.sat_std,
//           detail.qty_std,
//           detail.harga_rp,
//           detail.jumlah_rp,
//           detail.berat,
//           detail.hpp,
//           detail.no_kontrak,
//           detail.kode_fpb,
//           detail.id_fpb,
//           detail.export,
//           detail.no_refkontrak,
//           detail.fbm_id_so,
//           detail.fbm_kode_so,
//           detail.nota,
//           detail.berat_cetak,
//           detail.no_mbref,
//         ];

//         const detailResult = await connection.query(SqlQueryDetail, detailValues);
//         if (!detailResult) {
//           throw new Error('Gagal menyimpan detail SJ');
//         }
//       }

//       for (const jurnal of header.jurnal) {
//         const SqlQueryJurnal = `
//           INSERT INTO tb_d_jurnal
//           (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//         const jurnalValues = [
//           pUcode,
//           jurnal.id_dokumen,
//           jurnal.dokumen,
//           jurnal.tgl_dokumen,
//           jurnal.kode_akun,
//           jurnal.kode_subledger,
//           jurnal.kurs,
//           jurnal.debet_rp,
//           jurnal.kredit_rp,
//           jurnal.jumlah_rp,
//           jurnal.jumlah_mu,
//           jurnal.catatan,
//           jurnal.no_warkat,
//           jurnal.tgl_valuta,
//           jurnal.persen,
//           jurnal.kode_dept,
//           jurnal.kode_kerja,
//           jurnal.approval,
//           jurnal.posting,
//           jurnal.rekonsiliasi,
//           jurnal.tgl_rekonsil,
//           jurnal.userid,
//           jurnal.tgl_update,
//           jurnal.audit,
//           jurnal.kode_kry,
//           jurnal.kode_jual,
//           jurnal.no_kontrak_um,
//         ];

//         const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValues);
//         if (!jurnalResult) {
//           throw new Error('Gagal menyimpan detail jurnal');
//         }
//       }
//     }

//     await connection.commit();
//     return pUcodeAll;
//   } catch (error) {
//     if (connection) {
//       await connection.rollback();
//     }
//     throw error;
//   } finally {
//     if (connection) {
//       connection.release();
//     }
//   }
// };

// const postSimpanMb = async (body, dbEnt, t) => {
//   try {
//     let pUcodeAll = [];
//     let firstPUCode;
//     if (body.pembatalan === 'Y') {
//       const sqlUpdateStatus = `UPDATE tb_m_mb SET STATUS="Tertutup" WHERE no_mb = '${body.no_mb_pembatalan}'`;
//       const updateResult = await dbEnt.query(sqlUpdateStatus);
//       if (!updateResult) {
//         throw new Error('Gagal menghapus detail');
//       }
//     }
//     for (let i = 0; i < body.header.length; i++) {
//       const header = body.header[i];

//       // Generate pUcode for each header
//       const [pUcodeResult] = await getSp_GenerateUcode(body.entitas, 'MB');
//       const pUcode = pUcodeResult[0]['@pUcode'];
//       console.log(pUcode);
//       pUcodeAll.push(pUcode);
//       // Store pUcode of the first header
//       if (i === 0) {
//         firstPUCode = pUcode;
//       }

//       const SqlQueryHeader = `
//         INSERT INTO tb_m_mb (kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, ekspedisi, toleransi, harga_eks, harga_tambahan, jenis_mobil, jenis_kirim, fbm, fbm_no_so, fbm_kode_group, fbm_no_group, finalisasi, pengajuan, approval, tgl_finalisasi, tgl_pengajuan, tgl_update_app, user_pengajuan, user_approval, jenis_mb, pengemudi, do_kode_sj)
//         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//       `;

//       const headerValues = [
//         pUcode,
//         header.no_mb,
//         header.tgl_mb,
//         header.tgl_valuta,
//         header.kode_gudang,
//         header.kode_tujuan,
//         header.netto_rp,
//         header.total_berat,
//         header.keterangan,
//         header.status,
//         header.userid,
//         header.tgl_update,
//         header.persediaan,
//         header.no_reff,
//         header.kode_supp,
//         header.kode_cust,
//         header.nopol,
//         header.via,
//         header.alamat_kirim,
//         header.kontrak,
//         header.status_export,
//         header.kode_gudang_cabang,
//         header.nama_gudang_cabang,
//         header.fdo,
//         header.ekspedisi,
//         header.toleransi,
//         header.harga_eks,
//         header.harga_tambahan,
//         header.jenis_mobil,
//         header.jenis_kirim,
//         header.fbm,
//         header.fbm_no_so,
//         body.pembatalan === 'Y'
//           ? header.fbm_kode_group
//           : header.jenis_mb !== 'MB'
//           ? firstPUCode
//           : header.fbm_kode_group,
//         header.fbm_no_group,
//         header.finalisasi,
//         header.pengajuan,
//         header.approval,
//         header.tgl_finalisasi,
//         header.tgl_pengajuan,
//         header.tgl_update_app,
//         header.user_pengajuan,
//         header.user_approval,
//         header.jenis_mb,
//         header.pengemudi,
//         header.do_kode_sj,
//       ];

//       const headerResult = await dbEnt.query(SqlQueryHeader, {
//         replacements: headerValues,
//         transaction: t,
//       });
//       if (!headerResult) {
//         throw new Error('Gagal menyimpan header MB');
//       }

//       for (const detail of header.detail) {
//         const SqlQueryDetail = `
//           INSERT INTO tb_d_mb (
//             kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref
//           )
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//         const detailValues = [
//           pUcode,
//           detail.id_mb,
//           detail.kode_pmb,
//           detail.id_pmb,
//           detail.kode_item,
//           detail.satuan,
//           detail.qty,
//           detail.sat_std,
//           detail.qty_std,
//           detail.harga_rp,
//           detail.jumlah_rp,
//           detail.berat,
//           detail.hpp,
//           detail.no_kontrak,
//           detail.kode_fpb,
//           detail.id_fpb,
//           detail.export,
//           detail.no_refkontrak,
//           detail.fbm_id_so,
//           detail.fbm_kode_so,
//           detail.nota,
//           detail.berat_cetak,
//           detail.no_mbref,
//         ];

//         const detailResult = await dbEnt.query(SqlQueryDetail, {
//           replacements: detailValues,
//           transaction: t,
//         });
//         if (!detailResult) {
//           throw new Error('Gagal menyimpan detail MB');
//         }
//       }

//       for (const jurnal of header.jurnal) {
//         const SqlQueryJurnal = `
//           INSERT INTO tb_d_jurnal
//           (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
//           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
//         `;

//         const jurnalValues = [
//           pUcode,
//           jurnal.id_dokumen,
//           jurnal.dokumen,
//           jurnal.tgl_dokumen,
//           jurnal.kode_akun,
//           jurnal.kode_subledger,
//           jurnal.kurs,
//           jurnal.debet_rp,
//           jurnal.kredit_rp,
//           jurnal.jumlah_rp,
//           jurnal.jumlah_mu,
//           jurnal.catatan,
//           jurnal.no_warkat,
//           jurnal.tgl_valuta,
//           jurnal.persen,
//           jurnal.kode_dept,
//           jurnal.kode_kerja,
//           jurnal.approval,
//           jurnal.posting,
//           jurnal.rekonsiliasi,
//           jurnal.tgl_rekonsil,
//           jurnal.userid,
//           jurnal.tgl_update,
//           jurnal.audit,
//           jurnal.kode_kry,
//           jurnal.kode_jual,
//           jurnal.no_kontrak_um,
//         ];

//         const jurnalResult = await dbEnt.query(SqlQueryJurnal, {
//           replacements: jurnalValues,
//           transaction: t,
//         });
//         if (!jurnalResult) {
//           throw new Error('Gagal menyimpan detail jurnal');
//         }
//       }
//       // SPM
//       if (header.SPM) {
//         const SPM = header.SPM;
//         const [pUcodeResult] = await getSp_GenerateUcode(SPM.entitas, SPM.jenis_transaksi === 'tunai' ? 'DT' : 'DO');
//         const pUcodeSPM = pUcodeResult[0]['@pUcode'];
//         const SqlQueryHeader = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo, cetak_tunai ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ) `;
//         const headerValues = [
//           pUcodeSPM,
//           SPM.no_do,
//           SPM.tgl_do,
//           SPM.tgl_kirim,
//           SPM.kode_cust,
//           SPM.alamat_kirim,
//           SPM.via,
//           SPM.fob,
//           SPM.pengemudi,
//           SPM.nopol,
//           SPM.total_berat,
//           SPM.keterangan,
//           SPM.status,
//           SPM.userid,
//           SPM.tgl_update,
//           SPM.kode_gudang,
//           SPM.kode_kirim,
//           SPM.kode_jual,
//           SPM.keterangan_batal,
//           SPM.nota,
//           SPM.fdo,
//           SPM.cetak_tunai,
//         ];
//         const headerResult = await dbEnt.query(SqlQueryHeader, {
//           replacements: headerValues,
//           transaction: t,
//         });
//         if (!headerResult) {
//           throw new Error('Gagal menyimpan header SPM');
//         }
//         for (const detail of SPM.detail) {
//           const SqlQueryDetail = ` INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja ) VALUES (?, ?, ?, ? , ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?); `;
//           const detailValues = [
//             pUcodeSPM,
//             detail.id_do,
//             detail.kode_so,
//             detail.id_so,
//             detail.kode_item,
//             detail.diskripsi,
//             detail.satuan,
//             detail.qty,
//             detail.sat_std,
//             detail.qty_std,
//             detail.qty_sisa,
//             detail.kode_mu,
//             detail.kurs,
//             detail.kurs_pajak,
//             detail.harga_mu,
//             detail.diskon,
//             detail.diskon_mu,
//             detail.potongan_mu,
//             detail.kode_pajak,
//             detail.pajak,
//             detail.include,
//             detail.pajak_mu,
//             detail.jumlah_mu,
//             detail.jumlah_rp,
//             detail.berat,
//             detail.kode_dept,
//             detail.kode_kerja,
//           ];
//           const detailResult = await dbEnt.query(SqlQueryDetail, {
//             replacements: detailValues,
//             transaction: t,
//           });
//           if (!detailResult) {
//             throw new Error('Gagal menyimpan detail');
//           }
//         }
//       }

//       if (header.SJ) {
//         const SJ = header.SJ;
//         const SqlQueryHeader = ` INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?,?,?,?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
//         const [pUcodeResult] = await getSp_GenerateUcode(SJ.entitas, 'SJ');
//         const pUcodeSJ = pUcodeResult[0]['@pUcode'];
//         const headerValues = [
//           pUcodeSJ,
//           SJ.no_sj,
//           SJ.tgl_sj,
//           SJ.no_reff,
//           SJ.kode_gudang,
//           SJ.kode_cust,
//           SJ.alamat_kirim,
//           SJ.via,
//           SJ.fob,
//           SJ.pengemudi,
//           SJ.nopol,
//           SJ.total_rp,
//           SJ.total_diskon_rp,
//           SJ.total_pajak_rp,
//           SJ.netto_rp,
//           SJ.total_berat,
//           SJ.keterangan,
//           SJ.status,
//           SJ.userid,
//           SJ.tgl_update,
//           SJ.dokumen,
//           SJ.kode_jual,
//           SJ.kirim,
//           SJ.nota,
//           SJ.fdo,
//           SJ.tgl_trxsj,
//           SJ.cetak_tunai,
//         ];
//         const headerResult = await dbEnt.query(SqlQueryHeader, {
//           replacements: headerValues,
//           transaction: t,
//         });
//         if (!headerResult) {
//           throw new Error('Gagal menyimpan header SPM');
//         }
//         for (const detail of SJ.detail) {
//           const SqlQueryDetail = ` INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref, no_lpb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ,? ,?, ?, ?) `;

//           const detailValues = [
//             pUcodeSJ,
//             detail.id_sj,
//             detail.kode_do,
//             detail.id_do,
//             detail.kode_so,
//             detail.id_so,
//             detail.kode_item,
//             detail.diskripsi,
//             detail.satuan,
//             detail.qty,
//             detail.sat_std,
//             detail.qty_std,
//             detail.qty_sisa,
//             detail.qty_retur,
//             detail.kode_mu,
//             detail.kurs,
//             detail.kurs_pajak,
//             detail.harga_mu,
//             detail.hpp,
//             detail.diskon,
//             detail.diskon_mu,
//             detail.potongan_mu,
//             detail.kode_pajak,
//             detail.pajak,
//             detail.include,
//             detail.pajak_mu,
//             detail.jumlah_mu,
//             detail.jumlah_rp,
//             detail.kode_dept,
//             detail.kode_kerja,
//             detail.diskon_dok_mu,
//             detail.kirim_mu,
//             detail.no_kontrak,
//             detail.no_mbref,
//             detail.no_lpb,
//           ];
//           const detailResult = await dbEnt.query(SqlQueryDetail, {
//             replacements: detailValues,
//             transaction: t,
//           });
//           if (!detailResult) {
//             throw new Error('Gagal menyimpan detail SJ');
//           }
//         }
//         for (jurnal of SJ.jurnal) {
//           await jurnalOtomatisSequlize(jurnal, connection, pUcodeSJ, t);
//         }
//       }
//     }
//     throw new Error('Gagal menyimpan data');
//     return pUcodeAll;
//   } catch (error) {
//     console.error('Error saving data:', error);
//     throw new Error(`Error saving data: ${error.original ?? error}`);
//   }
// };
const postSimpanMb = async (body, dbEnt, t) => {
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

    let pUcodeAll = [];
    let firstPUCode;
    if (body.pembatalan === 'Y') {
      const sqlUpdateStatus = `UPDATE tb_m_mb SET STATUS="Tertutup" WHERE no_mb = '${body.no_mb_pembatalan}'`;
      const updateResult = await dbEnt.query(sqlUpdateStatus);
      if (!updateResult) {
        throw new Error('Gagal menghapus detail');
      }
    }
    for (let i = 0; i < body.header.length; i++) {
      const header = body.header[i];

      // Generate pUcode for each header
      const [pUcodeResult] = await getSp_GenerateUcode(body.entitas, 'MB');
      const pUcode = pUcodeResult[0]['@pUcode'];
      // console.log(pUcode);
      pUcodeAll.push(pUcode);
      // Store pUcode of the first header
      if (i === 0) {
        firstPUCode = pUcode;
      }

      let kode_spm = "";
      if (header.SPM !== undefined) {
      
        
        if (Object.keys(header.SPM).length !== 0) {
          const [pUcodeResult] = await getSp_GenerateUcode(header.SPM.entitas, header.SPM.jenis_transaksi === 'tunai' ? 'DT' : 'DO');
          const pUcodeSPM = pUcodeResult[0]['@pUcode'];
          kode_spm = pUcodeSPM;
        }
      }

      let kode_sj = "";
      if (header.SJ !== undefined) {
        if (Object.keys(header.SJ).length !== 0) {
          const [pUcodeResult] = await getSp_GenerateUcode(header.SJ.entitas, 'SJ');
          const pUcodeSJ = pUcodeResult[0]['@pUcode'];
          kode_sj = pUcodeSJ;
        }
      }



      const SqlQueryHeader = `
        INSERT INTO tb_m_mb (kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, status_export, kode_gudang_cabang, nama_gudang_cabang, fdo, ekspedisi, toleransi, harga_eks, harga_tambahan, jenis_mobil, jenis_kirim, fbm, fbm_no_so, fbm_kode_group, fbm_no_group, finalisasi, pengajuan, approval, tgl_finalisasi, tgl_pengajuan, tgl_update_app, user_pengajuan, user_approval, jenis_mb, pengemudi, do_kode_sj)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
      `;

      const headerValues = [
        pUcode,
        header.no_mb,
        header.tgl_mb,
        header.tgl_valuta,
        header.kode_gudang,
        header.kode_tujuan,
        header.netto_rp,
        header.total_berat,
        header.keterangan,
        header.status,
        header.userid,
        header.tgl_update,
        header.persediaan,
        header.no_reff,
        header.kode_supp,
        header.kode_cust,
        header.nopol,
        header.via,
        header.alamat_kirim,
        header.kontrak,
        header.status_export,
        header.kode_gudang_cabang,
        header.nama_gudang_cabang,
        header.fdo,
        header.ekspedisi,
        header.toleransi,
        header.harga_eks,
        header.harga_tambahan,
        header.jenis_mobil,
        header.jenis_kirim,
        header.fbm,
        header.fbm_no_so,
        body.pembatalan === 'Y'
          ? header.fbm_kode_group
          : header.jenis_mb !== 'MB'
          ? firstPUCode
          : header.fbm_kode_group,
        header.fbm_no_group,
        header.finalisasi,
        header.pengajuan,
        header.approval,
        header.tgl_finalisasi,
        header.tgl_pengajuan,
        header.tgl_update_app,
        header.user_pengajuan,
        header.user_approval,
        header.jenis_mb,
        header.pengemudi,
        kode_sj,
      ];

      const headerResult = await dbEnt.query(SqlQueryHeader, {
        replacements: headerValues,
        transaction: t,
      });
      if (!headerResult) {
        throw new Error('Gagal menyimpan header MB');
      }

      if (header.detail && header.detail.length === 0) {
        throw new Error('Detail MB tidak boleh kosong');
      }

      for (const detail of header.detail) {
        const SqlQueryDetail = `
          INSERT INTO tb_d_mb (
            kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref
          )
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `;

        const detailValues = [
          pUcode,
          detail.id_mb,
          detail.kode_pmb,
          detail.id_pmb,
          detail.kode_item,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.harga_rp,
          detail.jumlah_rp,
          detail.berat,
          detail.hpp,
          detail.no_kontrak,
          detail.kode_fpb,
          detail.id_fpb,
          detail.export,
          detail.no_refkontrak,
          detail.fbm_id_so,
          detail.fbm_kode_so,
          detail.nota,
          detail.berat_cetak,
          detail.no_mbref,
        ];

        const detailResult = await dbEnt.query(SqlQueryDetail, {
          replacements: detailValues,
          transaction: t,
        });
        if (!detailResult) {
          throw new Error('Gagal menyimpan detail MB');
        }
      }

      for (const jurnal of header.jurnal) {
        const SqlQueryJurnal = `
          INSERT INTO tb_d_jurnal
          (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `;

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
          jurnal.no_kontrak_um,
        ];

        const jurnalResult = await dbEnt.query(SqlQueryJurnal, {
          replacements: jurnalValues,
          transaction: t,
        });
        if (!jurnalResult) {
          throw new Error('Gagal menyimpan detail jurnal');
        }
      }
      // SPM

      if (header.SPM !== undefined) {
        if (Object.keys(header.SPM).length !== 0) {
          const SPM = header.SPM;

          const SqlQueryHeader = `INSERT INTO tb_m_do ( kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo, cetak_tunai ) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ) `;
          const headerValues = [
            kode_spm,
            SPM.no_do,
            SPM.tgl_do,
            SPM.tgl_kirim,
            SPM.kode_cust,
            SPM.alamat_kirim,
            SPM.via,
            SPM.fob,
            SPM.pengemudi,
            SPM.nopol,
            SPM.total_berat,
            SPM.keterangan,
            SPM.status,
            SPM.userid,
            SPM.tgl_update,
            SPM.kode_gudang,
            SPM.kode_kirim,
            SPM.kode_jual,
            SPM.keterangan_batal,
            SPM.nota,
            SPM.fdo,
            SPM.cetak_tunai,
          ];
          const headerResult = await dbEnt.query(SqlQueryHeader, {
            replacements: headerValues,
            transaction: t,
          });
          if (!headerResult) {
            throw new Error('Gagal menyimpan header SPM');
          }
          for (const detail of SPM.detail) {
            const SqlQueryDetail = ` INSERT INTO tb_d_do ( kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja ) VALUES (?, ?, ?, ? , ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?); `;
            const detailValues = [
              kode_spm,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.berat,
              detail.kode_dept,
              detail.kode_kerja,
            ];

            const detailResult = await dbEnt.query(SqlQueryDetail, {
              replacements: detailValues,
              transaction: t,
            });
            if (!detailResult) {
              throw new Error('Gagal menyimpan detail');
            }
          }
        }
      }

      if (header.SJ !== undefined) {
        if (Object.keys(header.SJ).length !== 0) {
          const SJ = header.SJ;
          const SqlQueryHeader = ` INSERT INTO tb_m_sj ( kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai ) VALUES (?, ?, ?, ?,?,?,?,?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

          const headerValues = [
            kode_sj,
            SJ.no_sj,
            SJ.tgl_sj,
            SJ.no_reff,
            SJ.kode_cust,
            SJ.kode_gudang,
            SJ.alamat_kirim,
            SJ.via,
            SJ.fob,
            SJ.pengemudi,
            SJ.nopol,
            SJ.total_rp,
            SJ.total_diskon_rp,
            SJ.total_pajak_rp,
            SJ.netto_rp,
            SJ.total_berat,
            SJ.keterangan,
            SJ.status,
            SJ.userid,
            SJ.tgl_update,
            SJ.dokumen,
            SJ.kode_jual,
            SJ.kirim,
            SJ.nota,
            SJ.fdo,
            SJ.tgl_trxsj,
            SJ.cetak_tunai,
          ];
          const headerResult = await dbEnt.query(SqlQueryHeader, {
            replacements: headerValues,
            transaction: t,
          });
          if (!headerResult) {
            throw new Error('Gagal menyimpan header SPM');
          }
          for (const detail of SJ.detail) {
            const SqlQueryDetail = ` INSERT INTO tb_d_sj ( kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref, no_lpb ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? ,? ,?, ?, ?) `;

            const detailValues = [
              kode_sj,
              detail.id_sj,
              kode_spm,
              detail.id_do,
              detail.kode_so,
              detail.id_so,
              detail.kode_item,
              detail.diskripsi,
              detail.satuan,
              detail.qty,
              detail.sat_std,
              detail.qty_std,
              detail.qty_sisa,
              detail.qty_retur,
              detail.kode_mu,
              detail.kurs,
              detail.kurs_pajak,
              detail.harga_mu,
              detail.hpp,
              detail.diskon,
              detail.diskon_mu,
              detail.potongan_mu,
              detail.kode_pajak,
              detail.pajak,
              detail.include,
              detail.pajak_mu,
              detail.jumlah_mu,
              detail.jumlah_rp,
              detail.kode_dept,
              detail.kode_kerja,
              detail.diskon_dok_mu,
              detail.kirim_mu,
              detail.no_kontrak,
              detail.no_mbref,
              detail.no_lpb,
            ];

            const detailResult = await dbEnt.query(SqlQueryDetail, {
              replacements: detailValues,
              transaction: t,
            });
            if (!detailResult) {
              throw new Error('Gagal menyimpan detail SJ');
            }
          }
          await jurnalOtomatisSequlize(SJ.jurnal, dbEnt, kode_sj, t);
          // for (jurnal of SJ.jurnal) {
          //   console.log('jurnal', jurnal);

          // }
        }
      }
    }
    // throw new Error('Gagal menyimpan data');
    return pUcodeAll;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const getMasterMB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        a.*,
        ga.nama_gudang gudang_asal,
        gt.nama_gudang gudang_tujuan,
        e.nama_relasi,
        d.nama_relasi AS nama_supplier,
        ifnull( f.max_tonase, 0 ) AS max_tonase,
        ifnull( f.min_tonase, 0 ) AS min_tonase 
    FROM
        tb_m_mb a
        LEFT OUTER JOIN tb_m_gudang ga ON ga.kode_gudang = a.kode_gudang
        LEFT OUTER JOIN tb_m_gudang gt ON gt.kode_gudang = a.kode_tujuan
        LEFT JOIN tb_m_supp b ON b.kode_supp = a.kode_supp
        LEFT JOIN tb_m_cust c ON c.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi d ON d.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_relasi e ON e.kode_relasi = c.kode_relasi
        LEFT OUTER JOIN tb_m_harga_eks f ON f.ekspedisi = a.via 
        AND f.jenis_kirim = a.jenis_kirim 
        AND f.jenis_mobil = a.jenis_mobil 
        AND f.harga = a.harga_eks 
        AND f.max_tonase > 0 
        AND f.min_tonase > 0 
    WHERE
        a.kode_mb ="${param1}";
      `;
  return dbEnt.query(selectSql);
};
const getDetailMB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT a.*,
      b.no_item,b.nama_item,
      CONVERT(udf_berat_item(a.kode_item,0)*a.qty_std,DECIMAL(18,4)) brt,
      udf_berat_item(a.kode_item,0) bobot, b.kode_akun_persediaan,
      IFNULL(a.qty_std,0) AS qty_old,
      TRIM(IFNULL(b.kustom7,'NON BESI')) AS jenis_produk,
        udf_berat_item(a.kode_item,0.2)                      
      AS beratbesi1,
        udf_berat_item(a.kode_item,0.1)                     
      AS beratbesi2,
        udf_berat_item(a.kode_item,0)                        
      AS beratnonbesi, b.tebal,b.lebar,b.panjang,b.rumus_berat
    FROM tb_d_mb a 
    LEFT OUTER JOIN tb_m_item b ON b.kode_item=a.kode_item
    LEFT OUTER JOIN tb_d_insentif_jenis d ON d.grp=b.grp AND d.kelompok=b.kustom10
    WHERE
	a.kode_mb ="${param1}"
   `;
  return dbEnt.query(selectSql);
};

const patchUpdateMB = async (body, dbEnt) => {
  let connection;

  try {
    connection = await dbEnt.getConnection();

    await connection.beginTransaction();

    for (let i = 0; i < body.header.length; i++) {
      const header = body.header[i];

      // / Delete detail SJ berdasarkan kode SJ
      const SqlDeleteDetail = `DELETE FROM tb_d_mb WHERE kode_mb = '${header.kode_mb}'`;
      const deleteResult = await connection.query(SqlDeleteDetail);
      if (!deleteResult) {
        throw new Error('Gagal menghapus detail');
      }
      //     // Delete detail jurnal SJ berdasarkan kode SJ
      const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${header.kode_mb}'`;
      const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
      if (!deleteResultJurnal) {
        throw new Error('Gagal menghapus detail jurnal');
      }
      const SqlQueryHeader = `
                UPDATE tb_m_mb 
                SET no_mb = ?, 
                tgl_mb = ?, 
                tgl_valuta = ?, 
                kode_gudang = ?, 
                kode_tujuan = ?, 
                netto_rp = ?, 
                total_berat = ?, 
                keterangan = ?, 
                status = ?, 
                userid = ?, 
                tgl_update = ?, 
                persediaan = ?, 
                no_reff = ?, 
                kode_supp = ?, 
                kode_cust = ?, 
                nopol = ?, 
                via = ?, 
                alamat_kirim = ?, 
                kontrak = ?, 
                status_export = ?, 
                kode_gudang_cabang = ?, 
                nama_gudang_cabang = ?, 
                fdo = ?, 
                ekspedisi = ?, 
                toleransi = ?, 
                harga_eks = ?, 
                harga_tambahan = ?, 
                jenis_mobil = ?, 
                jenis_kirim = ?, 
                fbm = ?, 
                fbm_no_so = ?, 
                fbm_kode_group = ?, 
                fbm_no_group = ?, 
                finalisasi = ?,
                pengajuan = ?, 
                approval = ?, 
                tgl_finalisasi = ?, 
                tgl_pengajuan = ?, 
                tgl_update_app = ?, 
                user_pengajuan = ?, 
                user_approval = ?, 
                jenis_mb = ?, 
                pengemudi = ?, 
                do_kode_sj = ?
                WHERE
                    kode_mb = ?
            `;

      const headerValues = [
        header.no_mb,
        header.tgl_mb,
        header.tgl_valuta,
        header.kode_gudang,
        header.kode_tujuan,
        header.netto_rp,
        header.total_berat,
        header.keterangan,
        header.status,
        header.userid,
        header.tgl_update,
        header.persediaan,
        header.no_reff,
        header.kode_supp,
        header.kode_cust,
        header.nopol,
        header.via,
        header.alamat_kirim,
        header.kontrak,
        header.status_export,
        header.kode_gudang_cabang,
        header.nama_gudang_cabang,
        header.fdo,
        header.ekspedisi,
        header.toleransi,
        header.harga_eks,
        header.harga_tambahan,
        header.jenis_mobil,
        header.jenis_kirim,
        header.fbm,
        header.fbm_no_so,
        header.fbm_kode_group,
        header.fbm_no_group,
        header.finalisasi,
        header.pengajuan,
        header.approval,
        header.tgl_finalisasi,
        header.tgl_pengajuan,
        header.tgl_update_app,
        header.user_pengajuan,
        header.user_approval,
        header.jenis_mb,
        header.pengemudi,
        header.do_kode_sj,
        header.kode_mb,
      ]; // Memetakan nilai-nilai untuk header SJ
      const headerResult = await connection.query(SqlQueryHeader, headerValues);
      if (headerResult.affectedRows === 0) {
        throw new Error('Gagal memperbarui header MB');
      }

      // Iterasi untuk menyimpan setiap detail SJ
      for (const detail of header.detail) {
        const SqlQueryDetail = `
                    INSERT INTO tb_d_mb (
                        kode_mb,
                        id_mb,
                        kode_pmb,
                        id_pmb,
                        kode_item,
                        satuan,
                        qty,
                        sat_std,
                        qty_std,
                        harga_rp,
                        jumlah_rp,
                        berat,
                        hpp,
                        no_kontrak,
                        kode_fpb,
                        id_fpb,
                        export,
                        no_refkontrak,
                        fbm_id_so,
                        fbm_kode_so,
                        nota,
                        berat_cetak,
                        no_mbref 
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `;

        const detailValues = [
          header.kode_mb,
          detail.id_mb,
          detail.kode_pmb,
          detail.id_pmb,
          detail.kode_item,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.harga_rp,
          detail.jumlah_rp,
          detail.berat,
          detail.hpp,
          detail.no_kontrak,
          detail.kode_fpb,
          detail.id_fpb,
          detail.export,
          detail.no_refkontrak,
          detail.fbm_id_so,
          detail.fbm_kode_so,
          detail.nota,
          detail.berat_cetak,
          detail.no_mbref,
        ];
        const detailResult = await connection.query(SqlQueryDetail, detailValues);
        if (!detailResult) {
          throw new Error('Gagal menyimpan detail MB');
        }
      }
      // Iterasi untuk menyimpan setiap detail jurnal SJ
      for (const jurnal of header.jurnal) {
        const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal
                (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                `;
        const jurnalValues = [
          header.kode_mb,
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
        // console.log(jurnalValues);
        const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValues);
        if (!jurnalResult) {
          throw new Error('Gagal menyimpan detail jurnal');
        }
      }
    }

    await connection.commit();
    return {
      success: true,
      message: 'Data SJ berhasil diperbarui.',
      // headerResult,
    };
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

const getListDetailItemKontrakDlgMBLKG = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        m.kode_item,
        i.no_item,
        i.nama_item,
        i.satuan,
        udf_berat_item ( i.kode_item, 0 ) AS berat,
        i.kode_akun_persediaan,
        i.tipe,
        i.grp,
        i.kustom10,
        m.no_kontrak,
    /* LPB IN Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 )) AS qty 
            FROM
                tb_m_lpb a
                LEFT JOIN tb_d_lpb b ON b.kode_lpb = a.kode_lpb
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
            WHERE
                a.kontrak = "Y" 
                AND (
                    IFNULL( a.fdo, "" )<> "" 
                OR ( IFNULL( b.kode_fpac, "" )<> "" AND DATE_FORMAT( a.tgl_lpb, "%Y%m" ) >= "202005" )) 
                AND g.jenis <> "I" 
                AND a.tgl_lpb <= NOW() 
                AND a.no_reff = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) + /* TTB IN */
        IFNULL((  SELECT SUM(IFNULL(d.qty_std,0)) AS qty 
                FROM tb_d_ttb d
                LEFT JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                            LEFT JOIN tb_d_sj c ON c.kode_sj=d.kode_sj AND c.id_sj=d.id_sj 
                            LEFT JOIN tb_m_sj e ON e.kode_sj=c.kode_sj 
                            LEFT JOIN tb_m_fdo f ON f.no_fdo=e.fdo 
                            LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item 
                            LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang 
            WHERE (m.tgl_ttb <=NOW() )  AND DATE_FORMAT(m.tgl_ttb,"%Y%m") >= "202501" 
            AND d.kode_item LIKE m.kode_item  
            AND c.no_kontrak = m.no_kontrak 
            )  
            ,0) + /* MB IN */
        IFNULL((
            SELECT
                SUM(
                IFNULL( qty_sisa, 0 )) AS qty 
            FROM
                (
                SELECT DISTINCT
                    a.no_mb,
                    db.no_kontrak,
                    i.no_item,
                    i.nama_item,
                    b.kode_item,
                    IFNULL( b.qty_std, 0 ) AS qty_sisa 
                FROM
                    tb_m_mb a
                    LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb
                    LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                    LEFT JOIN tb_m_mb mb ON mb.no_mb = b.no_mbref
                    LEFT JOIN tb_d_mb db ON db.kode_mb = mb.kode_mb 
                    AND db.kode_item = b.kode_item
                    LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak 
                WHERE
                    mb.kontrak = "Y" 
                    AND IFNULL( a.no_reff, "" )<> "" 
                    AND IFNULL( b.no_mbref, "" )<> "" 
                    AND a.kode_tujuan = mb.kode_gudang 
                    AND a.tgl_mb <= NOW() 
                ) a 
            WHERE
                a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* SJ OUT Cabang MANUAL */
        IFNULL((
            SELECT
                SUM(
                IFNULL( a.qty_std, 0 ))*- 1 AS qty 
            FROM
                tb_d_sj a
                LEFT JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
                LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
                LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
            WHERE
                IFNULL( a.no_kontrak, "" )<> "" 
                AND g.jenis = "P" 
                AND b.tgl_sj <= NOW() 
                AND a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* MB OUT Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( qty_sisa, 0 )) AS qty 
            FROM
                (
                SELECT DISTINCT
                    a.no_mb,
                    b.no_kontrak,
                    i.no_item,
                    i.nama_item,
                    b.kode_item,
                    IFNULL( b.qty_std, 0 )*- 1 AS qty_sisa 
                FROM
                    tb_m_mb a
                    LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb 
                    AND IFNULL( b.no_mbref, "" )= ""
                    LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                    LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak 
                WHERE
                    a.kontrak = "Y" 
                    AND IFNULL( b.no_kontrak, "" )<> "" 
                    AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
                    AND a.tgl_mb <= NOW() 
                ) a 
            WHERE
                a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* MPB OUT Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 ))*- 1 AS qty 
            FROM
                tb_m_mpb a
                LEFT JOIN tb_d_mpb b ON b.kode_mpb = a.kode_mpb
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                LEFT JOIN tb_m_lpb p ON p.kode_lpb = b.kode_lpb 
            WHERE
                p.kontrak = "Y" 
                AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
                AND a.tgl_mpb <= NOW() 
                AND p.no_reff = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) + /* PS Kontrak Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 )) AS qty 
            FROM
                tb_m_ps a
                LEFT JOIN tb_d_ps b ON b.kode_ps = a.kode_ps
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item 
            WHERE
                IFNULL( b.no_kontrak, "" )<> "" 
                AND a.tgl_ps <= NOW() 
                AND b.no_kontrak = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) # Tabel Temporary
        - IFNULL((
            SELECT
                SUM( qty ) 
            FROM
                tb_kontrak_sampah 
            WHERE
                no_kontrak = m.no_kontrak 
                AND kode_item = m.kode_item 
            GROUP BY
                no_kontrak,
                kode_item 
                ),
            0 
        ) AS stok,
        udf_berat_item ( i.kode_item, 0.2 ) AS harga1,
        udf_berat_item ( i.kode_item, 0.1 ) AS harga2,
        udf_berat_item ( i.kode_item, 0 ) AS harga3,
        IFNULL( i.kustom7, "NON BESI" ) AS satuan3,
        IFNULL((
            SELECT
                DATEDIFF(
                    NOW(),
                MAX( dm.tgl_lpb )) 
            FROM
                tb_d_lpb dd
                LEFT JOIN tb_m_lpb dm ON dm.kode_lpb = dd.kode_lpb 
            WHERE
                dm.kontrak = "Y" 
                AND dm.no_reff = m.no_kontrak 
                AND dd.kode_item = m.kode_item 
                ),
            0 
        ) AS umur_beli 
    FROM
        (
        SELECT DISTINCT
            no_kontrak,
            kode_item 
        FROM
            (
            SELECT DISTINCT
                m.no_reff AS no_kontrak,
                d.kode_item 
            FROM
                tb_m_lpb m
                LEFT JOIN tb_d_lpb d ON d.kode_lpb = m.kode_lpb 
            WHERE
                m.kontrak = "Y" 
                AND m.no_reff <> "" 
                AND m.kode_gudang = "${param1}" 
                AND YEAR ( m.tgl_lpb )>= 2021 UNION ALL
            SELECT DISTINCT
                d.no_kontrak,
                d.kode_item 
            FROM
                tb_d_ps d
                LEFT JOIN tb_m_ps m ON m.kode_ps = d.kode_ps 
            WHERE
                IFNULL( d.no_kontrak, "" )<> "" 
                AND m.kode_gudang = "${param1}" 
                AND YEAR ( m.tgl_ps )>= 2021 
            ) a 
        ORDER BY
            kode_item 
        ) m
        LEFT JOIN tb_m_item i ON i.kode_item = m.kode_item
        LEFT OUTER JOIN tb_d_insentif_jenis n ON n.grp = i.grp 
        AND n.kelompok = i.kustom10 
    HAVING
        stok >0
   `;
  return dbEnt.query(selectSql);
};

const getListBarangMB = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        i.kode_item,
        i.no_item,
        i.nama_item,
        i.satuan,
        udf_berat_item ( i.kode_item, 0 ) AS berat,
        i.kode_akun_persediaan,
        i.tipe,
        i.grp,
        i.kustom10,
        udf_berat_item ( i.kode_item, 0.2 ) AS harga1,
        udf_berat_item ( i.kode_item, 0.1 ) AS harga2,
        udf_berat_item ( i.kode_item, 0 ) AS harga3,
        IFNULL( i.kustom7, "NON BESI" ) AS satuan3 
    FROM
        tb_m_item i
        LEFT OUTER JOIN tb_d_insentif_jenis n ON n.grp = i.grp 
        AND n.kelompok = i.kustom10 
    WHERE
        i.status <> "Non Aktif" 
        AND i.tipe = "Persediaan" 
        AND
   `;
  if (param1 !== 'all') {
    conditions.push(` no_item LIKE "${param1}%" `);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_item LIKE "${param2}%" `);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
    ORDER BY
        no_item 
        LIMIT ${param3 !== 'all' ? param3 : 25}`;
  return dbEnt.query(selectSql);
};
const getFBMKodeGroupMB = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        IFNULL( kode_mb, "" ) AS kode_mb 
    FROM
        tb_m_mb 
    WHERE
        fbm_kode_group = '${param1}'
   `;
  return dbEnt.query(selectSql);
};

const getListSOKirimLangsungMB = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  const currentDate = moment().format('YYYY-MM-DD');
  selectSql = `
    SELECT
        a.kode_so kode_dok,
        a.no_so no_dok,
        a.kode_cust,
        DATE ( a.tgl_so ) tgl_dok,
        DATE ( a.tgl_bpb ) tgl_bpb,
        a.kode_jual,
        c.nama_relasi,
        TRIM( a.alamat_kirim ) alamat,
        e.nama_sales,
        ak.nama_kirim,
        a.tgl_dikirim,
    IF
        ( IFNULL( kota_kirim, "" ) = "", c.kota, b.kota_kirim ) kota_kirim,
        ROUND( IFNULL( so.berat, 0 )- IFNULL( mb.berat, 0 ), 2 ) tonase 
    FROM
        tb_m_so a
        LEFT JOIN tb_m_cust b ON b.kode_cust = a.kode_cust
        LEFT JOIN tb_m_relasi c ON c.kode_relasi = b.kode_relasi
        LEFT JOIN tb_m_termin d ON ( d.kode_termin = a.kode_termin )
        LEFT JOIN tb_m_sales e ON ( e.kode_sales = a.kode_sales )
        LEFT JOIN tb_m_areakirim ak ON ( ak.kode_kirim = a.kode_kirim )
        LEFT JOIN (
        SELECT
            dso.kode_so,
            SUM( dso.qty_std ) AS qty,
            ROUND( SUM( dso.qty_std * IFNULL( ido.berat, 0 )), 2 ) AS berat 
        FROM
            tb_d_so dso
            LEFT JOIN tb_m_so mso ON mso.kode_so = dso.kode_so
            LEFT JOIN tb_m_item ido ON ido.kode_item = dso.kode_item 
        WHERE
            mso.tgl_bpb <= "${currentDate} 23:59:59" 
            AND ( mso.cara_kirim = "KP" OR mso.cara_kirim = "AP" ) 
            AND mso.STATUS = "Terbuka" 
            AND mso.approval = "1" 
        GROUP BY
            dso.kode_so 
        ) so ON so.kode_so = a.kode_so
        LEFT JOIN (
        SELECT
            b.fbm_no_so AS no_so,
            SUM( a.qty_std ) AS qty,
            ROUND( SUM( a.qty_std * udf_berat_item ( a.kode_item, 0 )), 2 ) AS berat 
        FROM
            tb_d_mb a
            LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb
            LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item 
        WHERE
            b.fbm_no_so IS NOT NULL 
            AND b.STATUS <> "Tertutup" 
        GROUP BY
            b.fbm_no_so 
        ) mb ON mb.no_so = a.no_so 
    WHERE
        (
            b.aktif = "Y" 
            AND a.tgl_bpb <= "${currentDate} 23:59:59" AND IFNULL( so.qty, 0 )- IFNULL( mb.qty, 0 ) > 0 
            AND a.approval = "1" 
        AND ( a.cara_kirim = "KP" OR a.cara_kirim = "AP" ) 
        AND a.STATUS = "Terbuka") AND 
   `;
  if (param1 !== 'all') {
    conditions.push(`no_so LIKE "${param1}"`);
  }
  if (param2 !== 'all') {
    conditions.push(`nama_relasi LIKE "${param2}"`);
  }
  if (param3 !== 'all') {
    conditions.push(`alamat_kirim LIKE "${param3}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        a.no_so,
        a.tgl_so`;
  return dbEnt.query(selectSql);
};

const getListBarangKontrak = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  const selectSql = `
    SELECT
        so.id_so,
        so.kode_so,
        so.no_so,
        so.tgl_so,
        so.tgl_bpb,
        so.tgl_jatuh_tempo,
        so.sat_std,
        so.kode_mu,
        so.kurs,
        so.kurs_pajak,
        so.harga_mu,
        so.diskon,
        so.potongan_mu,
        so.kode_pajak,
        so.pajak,
        so.include,
        so.kode_dept,
        so.kode_kerja,
        m.kode_item,
        i.no_item,
        i.nama_item,
        i.satuan,
        udf_berat_item ( i.kode_item, 0 ) AS berat,
        i.kode_akun_persediaan,
        i.tipe,
        i.grp,
        i.kustom10,
        m.no_kontrak,
    /* LPB IN Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 )) AS qty 
            FROM
                tb_m_lpb a
                LEFT JOIN tb_d_lpb b ON b.kode_lpb = a.kode_lpb
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                LEFT JOIN tb_m_gudang g ON g.kode_gudang = a.kode_gudang 
            WHERE
                a.kontrak = "Y" 
                AND (
                    IFNULL( a.fdo, "" )<> "" 
                OR ( IFNULL( b.kode_fpac, "" )<> "" AND DATE_FORMAT( a.tgl_lpb, "%Y%m" ) >= "202005" )) 
                AND g.jenis <> "I" 
                AND a.tgl_lpb <= NOW() 
                AND a.no_reff = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) + /* MB IN */
        IFNULL((
            SELECT
                SUM(
                IFNULL( qty_sisa, 0 )) AS qty 
            FROM
                (
                SELECT DISTINCT
                    a.no_mb,
                    db.no_kontrak,
                    i.no_item,
                    i.nama_item,
                    b.kode_item,
                    IFNULL( b.qty_std, 0 ) AS qty_sisa 
                FROM
                    tb_m_mb a
                    LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb
                    LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                    LEFT JOIN tb_m_mb mb ON mb.no_mb = b.no_mbref
                    LEFT JOIN tb_d_mb db ON db.kode_mb = mb.kode_mb 
                    AND db.kode_item = b.kode_item
                    LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak 
                WHERE
                    mb.kontrak = "Y" 
                    AND IFNULL( a.no_reff, "" )<> "" 
                    AND IFNULL( b.no_mbref, "" )<> "" 
                    AND a.kode_tujuan = mb.kode_gudang 
                    AND a.tgl_mb <= NOW() 
                ) a 
            WHERE
                a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* SJ OUT Cabang MANUAL */
        IFNULL((
            SELECT
                SUM(
                IFNULL( a.qty_std, 0 ))*- 1 AS qty 
            FROM
                tb_d_sj a
                LEFT JOIN tb_m_sj b ON b.kode_sj = a.kode_sj
                LEFT JOIN tb_m_item i ON i.kode_item = a.kode_item
                LEFT JOIN tb_m_gudang g ON g.kode_gudang = b.kode_gudang 
            WHERE
                IFNULL( a.no_kontrak, "" )<> "" 
                AND g.jenis = "P" 
                AND b.tgl_sj <= NOW() 
                AND a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* MB OUT Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( qty_sisa, 0 )) AS qty 
            FROM
                (
                SELECT DISTINCT
                    a.no_mb,
                    b.no_kontrak,
                    i.no_item,
                    i.nama_item,
                    b.kode_item,
                    IFNULL( b.qty_std, 0 )*- 1 AS qty_sisa 
                FROM
                    tb_m_mb a
                    LEFT JOIN tb_d_mb b ON b.kode_mb = a.kode_mb 
                    AND IFNULL( b.no_mbref, "" )= ""
                    LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                    LEFT JOIN tb_m_lpb p ON p.no_reff = b.no_kontrak 
                WHERE
                    a.kontrak = "Y" 
                    AND IFNULL( b.no_kontrak, "" )<> "" 
                    AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
                    AND a.tgl_mb <= NOW() 
                ) a 
            WHERE
                a.no_kontrak = m.no_kontrak 
                AND a.kode_item = m.kode_item 
                ),
            0 
        ) + /* MPB OUT Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 ))*- 1 AS qty 
            FROM
                tb_m_mpb a
                LEFT JOIN tb_d_mpb b ON b.kode_mpb = a.kode_mpb
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item
                LEFT JOIN tb_m_lpb p ON p.kode_lpb = b.kode_lpb 
            WHERE
                p.kontrak = "Y" 
                AND ( IFNULL( p.fdo, "" )<> "" OR IFNULL( p.pengemudi, "" )= "Auto FPAC" ) 
                AND a.tgl_mpb <= NOW() 
                AND p.no_reff = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) + /* PS Kontrak Cabang */
        IFNULL((
            SELECT
                SUM(
                IFNULL( b.qty_std, 0 )) AS qty 
            FROM
                tb_m_ps a
                LEFT JOIN tb_d_ps b ON b.kode_ps = a.kode_ps
                LEFT JOIN tb_m_item i ON i.kode_item = b.kode_item 
            WHERE
                IFNULL( b.no_kontrak, "" )<> "" 
                AND a.tgl_ps <= NOW() 
                AND b.no_kontrak = m.no_kontrak 
                AND b.kode_item = m.kode_item 
                ),
            0 
        ) # Tabel Temporary
        - IFNULL((
            SELECT
                SUM( qty ) 
            FROM
                tb_kontrak_sampah 
            WHERE
                no_kontrak = m.no_kontrak 
                AND kode_item = m.kode_item 
            GROUP BY
                no_kontrak,
                kode_item 
                ),
            0 
        ) AS stok_kontrak,
        IFNULL( so.sisa_so, 0 ) AS stok,
        udf_berat_item ( i.kode_item, 0.2 ) AS harga1,
        udf_berat_item ( i.kode_item, 0.1 ) AS harga2,
        udf_berat_item ( i.kode_item, 0 ) AS harga3,
        IFNULL( i.kustom7, "NON BESI" ) AS satuan3,
        IFNULL((
            SELECT
                DATEDIFF(
                    NOW(),
                MAX( dm.tgl_lpb )) 
            FROM
                tb_d_lpb dd
                LEFT JOIN tb_m_lpb dm ON dm.kode_lpb = dd.kode_lpb 
            WHERE
                dm.kontrak = "Y" 
                AND dm.no_reff = m.no_kontrak 
                AND dd.kode_item = m.kode_item 
                ),
            0 
        ) AS umur_beli 
    FROM
        (
        SELECT DISTINCT
            no_kontrak,
            kode_item 
        FROM
            (
            SELECT DISTINCT
                m.no_reff AS no_kontrak,
                d.kode_item 
            FROM
                tb_m_lpb m
                LEFT JOIN tb_d_lpb d ON d.kode_lpb = m.kode_lpb 
            WHERE
                m.kontrak = "Y" 
                AND m.no_reff <> "" 
                AND m.kode_gudang = "${param1}" 
                AND YEAR ( m.tgl_lpb )>= 2021 UNION ALL
            SELECT DISTINCT
                d.no_kontrak,
                d.kode_item 
            FROM
                tb_d_ps d
                LEFT JOIN tb_m_ps m ON m.kode_ps = d.kode_ps 
            WHERE
                IFNULL( d.no_kontrak, "" )<> "" 
                AND m.kode_gudang = "${param1}" 
                AND YEAR ( m.tgl_ps )>= 2021 
            ) a 
        ORDER BY
            kode_item 
        ) m
        LEFT JOIN tb_m_item i ON i.kode_item = m.kode_item
        LEFT JOIN tb_d_insentif_jenis n ON n.grp = i.grp 
        AND n.kelompok = i.kustom10
        LEFT JOIN (
        SELECT
            a.id_so,
            a.kode_so,
            d.no_so,
            d.tgl_so,
            d.tgl_bpb,
            d.tgl_jatuh_tempo,
            a.sat_std,
            a.kode_mu,
            a.kurs,
            a.kurs_pajak,
            a.harga_mu,
            a.diskon,
            a.potongan_mu,
            a.kode_pajak,
            a.pajak,
            a.include,
            a.kode_dept,
            a.kode_kerja,
            a.kode_item,
            a.qty_std - IFNULL( mb.qty, 0 ) AS sisa_so 
        FROM
            tb_d_so a
            LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
            LEFT JOIN tb_m_so d ON d.kode_so = a.kode_so
            LEFT JOIN (
            SELECT
                b.fbm_no_so AS no_so,
                a.kode_item,
                SUM( a.qty_std ) AS qty 
            FROM
                tb_d_mb a
                LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb 
            WHERE
                IFNULL( b.fbm_no_so, "" ) = "${param2}" 
                AND b.STATUS <> "Tertutup" 
            GROUP BY
                b.fbm_no_so,
                a.kode_item 
            ) mb ON mb.no_so = d.no_so 
            AND mb.kode_item = a.kode_item 
        WHERE
            b.STATUS <> "Non Aktif" 
            AND d.no_so = "${param2}" 
            AND a.qty_std - IFNULL( mb.qty, 0 ) > 0 
            AND tipe = "Persediaan" 
        ) so ON so.kode_item = m.kode_item 
    WHERE
        IFNULL( so.sisa_so, 0 ) > 0 
    HAVING
        stok_kontrak > 0
   `;
  return dbEnt.query(selectSql);
};

const getListBarangNonKontrak = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        a.id_so,
        a.kode_so,
        d.no_so,
        d.tgl_so,
        d.tgl_bpb,
        d.tgl_jatuh_tempo,
        a.sat_std,
        a.kode_mu,
        a.kurs,
        a.kurs_pajak,
        a.harga_mu,
        a.diskon,
        a.potongan_mu,
        a.kode_pajak,
        a.pajak,
        a.include,
        a.kode_dept,
        a.kode_kerja,
        a.kode_item,
        b.no_item,
        a.diskripsi AS nama_item,
        a.satuan,
        b.berat,
        b.kode_akun_persediaan,
        b.tipe,
        d.no_so,
        a.qty_std - IFNULL( mb.qty, 0 ) AS stok,
        "" AS no_kontrak,
        udf_berat_item ( a.kode_item, 0.2 ) AS harga1,
        udf_berat_item ( a.kode_item, 0.1 ) AS harga2,
        udf_berat_item ( a.kode_item, 0 ) AS harga3,
        IFNULL( b.kustom7, "NON BESI" ) AS satuan3 
    FROM
        tb_d_so a
        LEFT JOIN tb_m_item b ON b.kode_item = a.kode_item
        LEFT JOIN tb_m_so d ON d.kode_so = a.kode_so
        LEFT JOIN tb_d_insentif_jenis n ON n.grp = b.grp 
        AND n.kelompok = b.kustom10
        LEFT JOIN (
        SELECT
            b.fbm_no_so AS no_so,
            a.kode_item,
            SUM( a.qty_std ) AS qty 
        FROM
            tb_d_mb a
            LEFT JOIN tb_m_mb b ON b.kode_mb = a.kode_mb 
        WHERE
            IFNULL( b.fbm_no_so, "" ) = "${param1}" 
        GROUP BY
            b.fbm_no_so,
            a.kode_item 
        ) mb ON mb.no_so = d.no_so 
        AND mb.kode_item = a.kode_item 
    WHERE
        (
            b.STATUS <> "Non Aktif" 
            AND d.no_so = "${param1}" 
            AND a.qty_std - IFNULL( mb.qty, 0 ) > 0 
            AND tipe = "Persediaan" 
        )  AND
   `;
  if (param2 !== 'all') {
    conditions.push(`no_item LIKE "%${param2}%" `);
  }
  if (param3 !== 'all') {
    conditions.push(`nama_item LIKE "%${param3}%" `);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }
  selectSql += `
        LIMIT 25`;
  return dbEnt.query(selectSql);
};

const getListRefMBIn = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setGudang = `SET @kodegudang = "${param1}";`;
  const setItem = `SET @kodeitem = "${param2}";`;

  const selectSql = `
    SELECT
    CAST(b.nopol AS CHAR(25)) diskon,
    CAST(0 AS DECIMAL) potongan_mu,
    CAST(0 AS DECIMAL) harga_akhir,
    a.kode_item,
    a.no_item,
    a.harga1,
    a.harga2,
    a.harga3,
    a.harga4,
    a.harga5,
    udf_berat_item (a.kode_item, 0) AS berat,
    a.nama_item,
    a.satuan,
    a.satuan2,
    a.satuan3,
    a.std2,
    a.konversi2,
    a.std3,
    a.konversi3,
    a.tipe,
    a.grp,
    a.kustom10,
    a.status,
    a.margin,
    a.ambil1,
    a.ambil2,
    ROUND(b.stok, 2) AS min_qty,
    a.pot_qty,
    a.potkg_qty,
    a.min_qty2,
    a.pot_qty2,
    a.potkg_qty2,
    a.berlaku_ms,
    a.bunga,
    a.min_tunai,
    a.min_kredit,
    b.no_mbref AS kustom2,
    DATE_FORMAT(b.tgl, "%d-%m-%Y") AS kustom3,
    a.franco,
    a.tempo_supp,
    a.marginonly
    FROM
    (
        SELECT
        b.no_mbref,
        b.tgl,
        b.nopol,
        b.kode_item,
        SUM(b.stok) AS stok
        FROM
        (
            #IN MB 
            SELECT
            m.no_mb AS no_mbref,
            DATE(m.tgl_mb) AS tgl,
            m.nopol,
            d.kode_item,
            IFNULL(d.qty_std, 0) AS stok
            FROM
            tb_d_mb d
            LEFT JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
            LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
            WHERE
            YEAR(m.tgl_mb) >= 2022
            AND m.kode_tujuan = @kodegudang
            AND d.kode_item LIKE @kodeitem
            UNION ALL
            #OUT MB 
            SELECT
            m.no_mb AS no_mbref,
            DATE(m.tgl_mb) AS tgl,
            m.nopol,
            d.kode_item,
            IFNULL(d.qty_std, 0) * -1 AS stok
            FROM
            tb_d_mb d
            LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
            LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
            WHERE
            YEAR(m.tgl_mb) >= 2022
            AND m.kode_tujuan = @kodegudang
            AND IFNULL(d.no_mbref, "") <> ""
            AND d.kode_item LIKE @kodeitem
            UNION ALL
            #OUT SJ 
            SELECT
            m.no_mb AS no_mbref,
            DATE(m.tgl_mb) AS tgl,
            m.nopol,
            d.kode_item,
            IFNULL(d.qty_std, 0) * -1 AS stok
            FROM
            tb_d_sj d
            LEFT JOIN tb_m_sj p ON p.kode_sj = d.kode_sj
            LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
            LEFT JOIN tb_m_item i ON i.kode_item = d.kode_item
            WHERE
            YEAR(m.tgl_mb) >= 2022
            AND p.kode_gudang = @kodegudang
            AND IFNULL(d.no_mbref, "") <> ""
            AND d.kode_item LIKE @kodeitem
            UNION ALL
            #OUT PS 
            SELECT
            m.no_mb AS no_mbref,
            DATE(m.tgl_mb) AS tgl,
            m.nopol,
            d.kode_item,
            IFNULL(d.qty_std, 0) AS stok
            FROM
            tb_d_ps d
            LEFT JOIN tb_m_ps p ON p.kode_ps = d.kode_ps
            LEFT JOIN tb_m_mb m ON m.no_mb = d.no_mbref
            WHERE
            YEAR(m.tgl_mb) >= 2022
            AND p.kode_gudang = @kodegudang
            AND IFNULL(d.no_mbref, "") <> ""
            AND d.kode_item LIKE @kodeitem
            AND IFNULL(d.qty_std, 0) < 0
        ) b
        GROUP BY
        b.no_mbref,
        b.tgl,
        b.nopol,
        b.kode_item
        HAVING
        stok > 0
    ) b
    LEFT JOIN tb_m_item a ON a.kode_item = b.kode_item
    WHERE
        STATUS <> "Non Aktif" 
        AND tipe = "Persediaan"
        AND a.kode_item= @kodeitem
    ORDER BY
    kustom2
   `;
  return dbEnt
    .query(setGudang)
    .then(() => dbEnt.query(setItem))
    .then(() => dbEnt.query(selectSql));
};

const getDetailSOKirimLangsungMB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT  
 so.id_so, so.kode_so, b.no_so, b.tgl_so, b.tgl_bpb, b.tgl_jatuh_tempo, 
 so.sat_std, so.kode_mu, so.kurs, so.kurs_pajak, so.harga_mu, so.diskon, so.potongan_mu, 
 so.kode_pajak, so.pajak, so.include, so.kode_dept, so.kode_kerja,
 IF(IFNULL(i.nama_cetak,'')='',i.nama_item,i.nama_cetak) as nama_cetak
FROM tb_d_so so
LEFT JOIN tb_m_so b ON b.kode_so = so.kode_so
LEFT JOIN tb_m_item i ON i.kode_item = so.kode_item
WHERE 
  so.kode_so = :kdSo 
  AND so.id_so = :idSo
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kdSo: params.param1,
      idSo: params.param2,
    },
  });
};

const getMR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select a.*,
        ga.nama_gudang gudang_asal,gt.nama_gudang gudang_tujuan
      from tb_m_mb a
      left outer join tb_m_gudang ga on ga.kode_gudang=a.kode_gudang
      left outer join tb_m_gudang gt on gt.kode_gudang=a.kode_tujuan
      where a.kode_mb=:kode_mb`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_mb: params.param1,
    },
  });
}

const getDR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select a.*,
      b.no_item,b.nama_item,
      convert(ifnull(b.berat,0)*a.qty_std,decimal(18,4)) brt,
      b.berat bobot, b.kode_akun_persediaan
      from tb_d_mb a 
      left outer join tb_m_item b on b.kode_item=a.kode_item
      where a.kode_mb=:kode_mb`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_mb: params.param1,
    },
  });
}
const getMasterTtbUtuhLangsung = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `#TTB_Utuh_Langsung2
    SELECT a.kode_sj AS kode_ttb,
    a.no_sj AS no_ttb,
    a.tgl_sj AS tgl_ttb,
    a.tgl_sj AS tgl_buku,
    a.no_sj AS no_reff,
    a.fob AS dokumen,
    a.kode_gudang,
    a.kode_cust,
    a.via,
    a.pengemudi,
    a.nopol,
    g.total_rp,
    g.total_diskon_rp,
    g.total_pajak_rp,
    g.netto_rp,
    a.keterangan,
    "Terbuka" AS STATUS,
    "Userid" AS userid,
    NOW() AS tgl_update,
    a.kode_jual,
    a.fdo AS alasan
      FROM tb_m_sj a
        LEFT JOIN tb_d_sj b ON b.kode_sj = a.kode_sj
        LEFT JOIN tb_m_do c ON c.kode_do = b.kode_do
        LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do
        LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so
        LEFT JOIN tb_d_fj f ON f.kode_sj = b.kode_sj
        LEFT JOIN tb_m_fj g ON g.kode_fj = f.kode_fj
    WHERE a.kode_sj = :kode_sj group by a.kode_sj;`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sj: params.param1,
    },
  });
}

const getTempGudang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT kode_gudang, nama_gudang, aktif  FROM tb_m_gudang WHERE nama_gudang LIKE "%langsung%" AND aktif ="Y"`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_gudang: params.param1,
    },
  });
}

const getDetailTtbUtuhLangsung = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `#DETAIL TTB_Utuh_Langsung2
 SELECT a.kode_sj AS kode_ttb,
   a.id_sj AS id_ttb,
  a.kode_sj,
   a.id_sj,
   a.kode_do,
   a.id_do,
   a.kode_so,
   a.id_so,
   a.kode_item,
   a.diskripsi,
   a.satuan,
   a.qty,
   a.sat_std,
   a.qty_std,
   a.qty_std AS qty_sisa,
   a.kode_mu,
  a.kurs,
  a.kurs_pajak,
  a.harga_mu,
  a.diskon,
  a.diskon_mu,
  a.potongan_mu,
  a.kode_pajak,
  a.pajak,
  a.include,
  a.pajak_mu,
  a.jumlah_mu,
  a.jumlah_rp,
  NULL AS ket,
  a.kode_dept,
  a.kode_kerja,
  a.hpp,
  a.qty_std AS qty_sisa_lkb
  FROM tb_d_sj a
  LEFT JOIN tb_m_do c ON c.kode_do = a.kode_do
  LEFT JOIN tb_d_do d ON d.kode_do = c.kode_do
  LEFT JOIN tb_m_so e ON e.kode_so = d.kode_so
 WHERE a.kode_sj = :kode_sj
 GROUP BY a.id_sj;`;
  
    return dbEnt.query(selectSql, {
    replacements: {
      kode_sj: params.param1,
    },
  });
}


const postSimpanTtb = async (body, dbEnt, t) => {
  let kodeTtb;

  const TIMEOUT = 30000;

  const executeWithTimeout = async () => {
    const [result] = await getSp_GenerateUcode(body.entitas, 'TB');
    kodeTtb = result[0]['@pUcode'];

    // Simpan Header
    const SqlQueryHeader = `
    INSERT INTO tb_m_ttb (kode_ttb, no_ttb, tgl_ttb, tgl_buku, no_reff, dokumen, kode_gudang, kode_cust, via, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, STATUS, userid, tgl_update, kode_jual, jenis_ttb, alasan)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Terbuka', ?, ?, ?, ?, ?)`;
    
    const headerValues = [
      kodeTtb,
      body.no_ttb,
      body.tgl_ttb,
      body.tgl_buku,
      body.no_reff,
      body.dokumen,
      body.kode_gudang,
      body.kode_cust,
      body.via,
      body.pengemudi,
      body.nopol,
      body.total_rp,
      body.total_diskon_rp,
      body.total_pajak_rp,
      body.netto_rp,
      body.keterangan,
      body.userid,
      body.tgl_update,
      body.kode_jual,
      body.jenis_ttb,
      body.alasan,
    ];

    await dbEnt.query(SqlQueryHeader, {
      replacements: headerValues,
      transaction: t,
    });

    // Simpan Detail
    const SqlQueryDetail = `
      INSERT INTO tb_d_ttb
      ( kode_ttb, id_ttb, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, hpp, qty_sisa_lkb)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

    for (const detail of body.detail) {
      const detailValues = [
        kodeTtb,
        detail.id_ttb,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.hpp,
        detail.qty_sisa_lkb,
      ];

      await dbEnt.query(SqlQueryDetail, {
        replacements: detailValues,
        transaction: t,
      });
    }

    // Simpan Jurnal
    const SqlQueryJurnal = `
      INSERT INTO tb_d_jurnal 
      (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

    for (const jurnal of body.jurnal) {
      const jurnalValues = [
        kodeTtb,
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

      await dbEnt.query(SqlQueryJurnal, {
        replacements: jurnalValues,
        transaction: t,
      });
    }

    
    //audit trail
    const { audit } = body;
    const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'MB');
    const auditValues = {
        dokumen: audit.dokumen,
        no_dokumen: audit.no_dokumen,
        tanggal: audit.tanggal,
        proses: audit.proses,
        diskripsi: audit.diskripsi,
        userid: audit.userid,
        system_user: audit.system_user,
        system_ip: audit.system_ip,
        system_mac: audit.system_mac,
        };
    await auditOtomatisSequelize(auditValues, dbEnt, kode_audit[0]['@pUcode'], audit.kode_dokumen, t);
    

    return kodeTtb;
  };

  try {
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('Server sedang sibuk, mohon coba lagi beberapa saat.')), TIMEOUT);
    });

    const result = await Promise.race([executeWithTimeout(), timeoutPromise]);

    return result;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`${error.original ?? error}`);
  }
};

const BatalMBKL = async (body, dbEnt, t) => {
  const { mbBaru, mbLama } = body;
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

    const quSaveMaster = `INSERT INTO tb_m_mb (kode_mb, no_mb, tgl_mb, tgl_valuta, kode_gudang, kode_tujuan, netto_rp, total_berat, keterangan, status, userid, tgl_update, persediaan, no_reff, kode_supp, kode_cust, nopol, via, alamat_kirim, kontrak, kode_gudang_cabang, nama_gudang_cabang, jenis_mb, pengajuan)
                          VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quSaveDetail = `INSERT INTO tb_d_mb (kode_mb, id_mb, kode_pmb, id_pmb, kode_item, satuan, qty, sat_std, qty_std, harga_rp, jumlah_rp, berat, hpp, no_kontrak, kode_fpb, id_fpb, export, no_refkontrak, fbm_id_so, fbm_kode_so, nota, berat_cetak, no_mbref)
                          VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    const quSaveJurnal = `INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update)
                          VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdateMaster = `UPDATE tb_m_mb SET status="Tertutup" WHERE kode_mb=:kode_mb;`;
    const quUpdateDetail = `UPDATE tb_d_mb SET no_refkontrak=TRIM(no_kontrak),no_kontrak=NULL WHERE kode_mb=:kode_mb;`;
    
    if (body.ttb) {
      await postSimpanTtb(body.ttb, dbEnt, t);
    }
    const [pUcodeResult] = await getSp_GenerateUcode(body.entitas, 'MB');
    const kodeMB = pUcodeResult[0]['@pUcode'];

    //Save Master MB
    const valuesMaster = [
        kodeMB,
        mbBaru.no_mb,
        mbBaru.tgl_mb,
        mbBaru.tgl_valuta,
        mbBaru.kode_gudang,
        mbBaru.kode_tujuan,
        mbBaru.netto_rp,
        mbBaru.total_berat,
        mbBaru.keterangan,
        mbBaru.status,
        mbBaru.userid,
        mbBaru.tgl_update,
        mbBaru.persediaan,
        mbBaru.no_reff,
        mbBaru.kode_supp,
        mbBaru.kode_cust,
        mbBaru.nopol,
        mbBaru.via,
        mbBaru.alamat_kirim,
        mbBaru.kontrak,
        mbBaru.kode_gudang_cabang,
        mbBaru.nama_gudang_cabang,
        mbBaru.jenis_mb,
        mbBaru.pengajuan,
    ];

    await dbEnt.query(quSaveMaster, {
      replacements: valuesMaster,
      transaction: t,
    });

    //Save Detail MB
    for (const detail of mbBaru.detail) {
      const valuesDetail = [
          kodeMB,
          detail.id_mb,
          detail.kode_pmb,
          detail.id_pmb,
          detail.kode_item,
          detail.satuan,
          detail.qty,
          detail.sat_std,
          detail.qty_std,
          detail.harga_rp,
          detail.jumlah_rp,
          detail.berat,
          detail.hpp,
          detail.no_kontrak,
          detail.kode_fpb,
          detail.id_fpb,
          detail.export,
          detail.no_refkontrak,
          detail.fbm_id_so,
          detail.fbm_kode_so,
          detail.nota,
          detail.berat_cetak,
          detail.no_mbref,
      ];
      await dbEnt.query(quSaveDetail, {
        replacements: valuesDetail,
        transaction: t
      });
    }

    //Save Jurnal MB
    for (const jurnal of mbBaru.jurnal) {
      const valuesJurnal = [
          kodeMB,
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
      ];
      await dbEnt.query(quSaveJurnal, {
        replacements: valuesJurnal,
        transaction: t
      });
    }

    //Update Master MB
    await dbEnt.query(quUpdateMaster, {
      replacements: { kode_mb: mbLama.kode_mb_lama },
      transaction: t
    });

    //Update Detail MB
    await dbEnt.query(quUpdateDetail, {
      replacements: { kode_mb: mbLama.kode_mb_lama },
      transaction: t
    });

    //audit trail
    const { audit } = mbLama;
    const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'MB');
    const auditValues = {
        dokumen: audit.dokumen,
        no_dokumen: audit.no_dokumen,
        tanggal: audit.tanggal,
        proses: audit.proses,
        diskripsi: audit.diskripsi,
        userid: audit.userid,
        system_user: audit.system_user,
        system_ip: audit.system_ip,
        system_mac: audit.system_mac,
        };
    await auditOtomatisSequelize(auditValues, dbEnt, kode_audit[0]['@pUcode'], audit.kode_dokumen, t);
    
    //update HPP
    const quUpdateHPP = `UPDATE tb_m_item 
          SET 
            hpp=IFNULL(udf_hppgudang(:kode_item, NOW(),"%%"),0), 
            harga4=IFNULL(( 
            SELECT IFNULL(d.harga_mu,0) 
          FROM tb_d_lpb d 
            LEFT JOIN tb_m_lpb m ON m.kode_lpb=d.kode_lpb 
            WHERE (m.tgl_lpb <= NOW()) AND (d.kode_item=:kode_item) 
            ORDER BY m.tgl_lpb DESC LIMIT 1),0) 
          WHERE kode_item=:kode_item;`;
    for (const detail of mbBaru.detail) {
      await dbEnt.query(quUpdateHPP, {
        replacements: { kode_item: detail.kode_item },
        transaction: t
      });
    }

    //update MB Status
    const quUpdateMBStatus = `update tb_m_mb set pengajuan = "3" where kode_mb = :kode_mb;`;
    await dbEnt.query(quUpdateMBStatus, {
      replacements: { kode_mb: mbLama.kode_mb_lama },
      transaction: t
    });

    return { kodeMB };
    
  } catch (error) {
    console.error('Error in BatalMBKL:', error);
    throw new Error(`${error.original ?? error}`);     
  }
};
module.exports = {
  getListMB,
  getListKendaraanMB,
  postSimpanMb,
  getMasterMB,
  getDetailMB,
  patchUpdateMB,
  getListDetailItemKontrakDlgMBLKG,
  getListBarangMB,
  getFBMKodeGroupMB,
  getListSOKirimLangsungMB,
  getListBarangKontrak,
  getListBarangNonKontrak,
  getListRefMBIn,
  getDetailSOKirimLangsungMB,
  getDR,
  getMR,
  getMasterTtbUtuhLangsung,
  getTempGudang,
  getDetailTtbUtuhLangsung,
  BatalMBKL
};
