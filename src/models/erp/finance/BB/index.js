const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const getListBukuBesar = async (ent, param1, param2, param3, param4) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
    SELECT
        d.kode_dokumen,
        d.dokumen,
        d.tgl_dokumen,
        (
        CASE
                
                WHEN m.no_dokumen IS NOT NULL THEN
                m.no_dokumen 
                WHEN mlpb.no_lpb IS NOT NULL THEN
                mlpb.no_lpb 
                WHEN mfb.no_fb IS NOT NULL THEN
                mfb.no_fb 
                WHEN rb.no_mpb IS NOT NULL THEN
                rb.no_mpb 
                WHEN mfj.no_fj IS NOT NULL THEN
                mfj.no_fj 
                WHEN mmk.no_mk IS NOT NULL THEN
                mmk.no_mk 
                WHEN mlkb.no_lkb IS NOT NULL THEN
                mlkb.no_lkb 
                WHEN mlpsb.no_lpsb IS NOT NULL THEN
                mlpsb.no_lpsb 
                WHEN mps.no_ps IS NOT NULL THEN
                mps.no_ps 
                WHEN sj.no_sj IS NOT NULL THEN
                sj.no_sj 
                WHEN ttb.no_ttb IS NOT NULL THEN
                ttb.no_ttb 
                WHEN mb.no_mb IS NOT NULL THEN
                mb.no_mb ELSE '' 
            END 
            ) AS no_dokumen,
            m.STATUS,
            cast(
            IF
                (
                    ifnull( d.catatan, "" )<> "",
                    d.catatan,
                IF
                    (
                        ifnull( m.catatan, "" )<> "",
                        m.catatan,
                    udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS catatan,
            d.debet_rp AS debet,
            d.kredit_rp AS kredit,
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
        IF
            (
                a.tipe = 'Hutang',
                concat( sd.no_supp, '-', rsd.nama_relasi ),
            IF
                (
                    a.tipe = 'Piutang',
                    concat( cd.no_cust, '-', rcd.nama_relasi ),
                concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
            dp.no_dept,
            dp.nama_dept,
            k.no_kerja,
            p.nama_kry,
            d.kode_jual 
        FROM
            tb_d_jurnal d
            LEFT JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
            LEFT JOIN tb_m_lpb mlpb ON mlpb.kode_lpb = d.kode_dokumen
            LEFT JOIN tb_m_fb mfb ON mfb.kode_fb = d.kode_dokumen
            LEFT JOIN tb_m_mpb rb ON rb.kode_mpb = d.kode_dokumen
            LEFT JOIN tb_m_fj mfj ON mfj.kode_fj = d.kode_dokumen
            LEFT JOIN tb_m_mk mmk ON mmk.kode_mk = d.kode_dokumen
            LEFT JOIN tb_m_lkb mlkb ON mlkb.kode_lkb = d.kode_dokumen
            LEFT JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb = d.kode_dokumen
            LEFT JOIN tb_m_ps mps ON mps.kode_ps = d.kode_dokumen
            LEFT JOIN tb_m_sj sj ON sj.kode_sj = d.kode_dokumen
            LEFT JOIN tb_m_ttb ttb ON ttb.kode_ttb = d.kode_dokumen
            LEFT JOIN tb_m_mb mb ON mb.kode_mb = d.kode_dokumen
            LEFT JOIN tb_m_dept dp ON dp.kode_dept = d.kode_dept
            LEFT JOIN tb_m_kerja k ON k.kode_kerja = d.kode_kerja
            LEFT JOIN tb_m_kry p ON p.kode_kry = d.kode_kry
            LEFT JOIN tb_m_akun a ON a.kode_akun = d.kode_akun
            LEFT JOIN tb_m_cust cd ON cd.kode_cust = d.kode_subledger
            LEFT JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
            LEFT JOIN tb_m_supp sd ON sd.kode_supp = d.kode_subledger
            LEFT JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
            LEFT JOIN tb_m_subledger sl ON sl.kode_subledger = d.kode_subledger 
        WHERE
            d.kode_akun = "${param1}" AND
   `;

  if (param2 !== 'all') {
    conditions.push(`( d.kode_jual LIKE "%${param2}%") `);
  }

  if (param3 !== 'all') {
    conditions.push(`d.tgl_dokumen BETWEEN "${param3}"`);
  } else {
    conditions.push(`d.tgl_dokumen BETWEEN "2000-01-01"`);
  }
  if (param4 !== 'all') {
    conditions.push(`"${param4} 23:59:59"`);
  } else {
    conditions.push(`"${moment().format('YYYY-MM-DD')} 23:59:59"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `
    ORDER BY
        tgl_dokumen;
    `;
  return dbEnt.query(selectSql);
};

const getTotalBukuBesar = async (ent, param1, param2) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollations = "SET collation_connection = 'latin1_general_ci';";
  const setKodeAkun = `SET @kode ="${param1}";`;
  const selectSql = `
    SELECT
        udf_saldoawalgl ( @kode, "${param2 === 'all' ? '2000-01-01' : param2}" ) AS saldoawal
   `;
  return dbEnt
    .query(setCollations)
    .then(() => dbEnt.query(setKodeAkun))
    .then(() => dbEnt.query(selectSql));
};
module.exports = { getListBukuBesar, getTotalBukuBesar };
