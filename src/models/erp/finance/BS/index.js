const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');

const getListBukuSubledger = async (ent, param1, param2, param3, param4, param5, param6) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
	SELECT COALESCE(a.nama_sub_cust, a.nama_sub_supp, a.nama_subledger) AS nama_sub, a.* FROM (
	SELECT d.kode_akun, d.kode_subledger,
	CONCAT(mc.no_cust,'-',mr1.nama_relasi)AS nama_sub_cust, CONCAT(ms.no_supp,'-',mr2.nama_relasi)AS nama_sub_supp, msub.nama_subledger,
	d.kode_dokumen,d.dokumen,d.tgl_dokumen,
	(CASE 
		WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen 
		WHEN mlpb.no_lpb IS NOT NULL THEN mlpb.no_lpb 
		WHEN mfb.no_fb IS NOT NULL THEN mfb.no_fb 
		WHEN rb.no_mpb IS NOT NULL THEN rb.no_mpb 
		WHEN mfj.no_fj IS NOT NULL THEN mfj.no_fj 
		WHEN mmk.no_mk IS NOT NULL THEN mmk.no_mk 
		WHEN mlkb.no_lkb IS NOT NULL THEN mlkb.no_lkb 
		WHEN mlpsb.no_lpsb IS NOT NULL THEN mlpsb.no_lpsb 
		WHEN mps.no_ps IS NOT NULL THEN mps.no_ps 
		WHEN sj.no_sj IS NOT NULL THEN sj.no_sj
		WHEN ttb.no_ttb IS NOT NULL THEN ttb.no_ttb   
		WHEN mb.no_mb IS NOT NULL THEN mb.no_mb  
		ELSE ''  END) AS no_dokumen,m.status, 
	CAST( IF(IFNULL(d.catatan,"")<>"",d.catatan,IF(IFNULL(m.catatan,"")<>"",m.catatan, 
	udf_catatan(d.dokumen))) AS CHAR(160)) AS catatan, 
	d.debet_rp AS debet,d.kredit_rp AS kredit,
	dp.no_dept,k.no_kerja,p.nama_kry,d.kode_jual, um.no_kontrak
	FROM tb_d_jurnal d 
	LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen=d.kode_dokumen
	LEFT OUTER JOIN tb_m_lpb mlpb ON mlpb.kode_lpb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_fb mfb ON mfb.kode_fb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_mpb rb ON rb.kode_mpb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_fj mfj ON mfj.kode_fj=d.kode_dokumen
	LEFT OUTER JOIN tb_m_mk mmk ON mmk.kode_mk=d.kode_dokumen
	LEFT OUTER JOIN tb_m_lkb mlkb ON mlkb.kode_lkb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_lpsb mlpsb ON mlpsb.kode_lpsb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_ps mps ON mps.kode_ps=d.kode_dokumen
	LEFT OUTER JOIN tb_m_sj sj ON sj.kode_sj=d.kode_dokumen
	LEFT OUTER JOIN tb_m_ttb ttb ON ttb.kode_ttb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_mb mb ON mb.kode_mb=d.kode_dokumen
	LEFT OUTER JOIN tb_m_dept dp ON dp.kode_dept=d.kode_dept
	LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja=d.kode_kerja
	LEFT OUTER JOIN tb_m_kry p ON p.kode_kry=d.kode_kry
	LEFT OUTER JOIN tb_m_uang_muka um ON um.kode_um = m.kode_um
	LEFT OUTER JOIN tb_m_cust mc ON mc.kode_cust = d.kode_subledger
	LEFT OUTER JOIN tb_m_supp ms ON ms.kode_supp = d.kode_subledger
	LEFT OUTER JOIN tb_m_relasi mr1 ON mr1.kode_relasi = mc.kode_relasi
	LEFT OUTER JOIN tb_m_relasi mr2 ON mr2.kode_relasi = ms.kode_relasi
	LEFT OUTER JOIN tb_m_subledger msub ON msub.kode_subledger = d.kode_subledger

	WHERE d.kode_akun="${param1}" AND d.kode_subledger="${param2}" AND CAST(d.tgl_dokumen AS DATE) BETWEEN "${param5}" AND "${param6} 23:59:59"  
	AND
	`;
  if (param3 !== 'all') {
    conditions.push(`( d.kode_jual LIKE "%${param3}%")`);
  }
  if (param4 !== 'all') {
    conditions.push(`( um.no_kontrak LIKE "%${param4}%")`);
  }
  if (!conditions.length) {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  } else {
    selectSql += conditions.join(' AND ');
  }

  selectSql += `
    ORDER BY tgl_dokumen 
	) a`;

  return dbEnt.query(selectSql);
};
const getListTotalBukuSubledger = async (ent, param1, param2, param3) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let setCollations = `SET collation_connection = 'latin1_general_ci';`;
  let setKodeAkun = `SET @kode ="${param1}";`;
  let setKodeSub = `SET @kodesub ="${param2}";`;
  const selectSql = `
    SELECT
        udf_saldoawalsubledger ( @kode, @kodesub, "${param3}" ) AS saldoawal
   `;

  return dbEnt
    .query(setCollations)
    .then(() => dbEnt.query(setKodeAkun))
    .then(() => dbEnt.query(setKodeSub))
    .then(() => dbEnt.query(selectSql));
};

module.exports = {
  getListBukuSubledger,
  getListTotalBukuSubledger,
};
