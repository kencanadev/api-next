const moment = require('moment');
const { initializeBranchConnections } = require('../../../../config/orm');
const getListHistoryJurnalTransaksi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  let dokSql = '';
  if (params.param1 !== 'all') {
    const validDokumen = [
      'BK',
      'BM',
      'BB',
      'PU',
      'JU',
      'LR',
      'FJ',
      'FT',
      'MK',
      'MP',
      'PB',
      'KB',
      'SB',
      'RB',
      'SJ',
      'TB',
      'MB',
      'PS',
    ];
    if (!validDokumen) {
      throw new Error("Invalid 'dokumen' Value");
    } else {
      const inputDokumen = params.param1.split(',');

      const Checked = validDokumen.map((dok) => inputDokumen.includes(dok));

      validDokumen.forEach((dok, index) => {
        if (Checked[index] === true) {
          dokSql += ` or d.dokumen="${dok}" `;
        }
      });

      if (dokSql === '') {
        dokSql = 'd.dokumen="!@#" and ';
      } else {
        dokSql = `( ${dokSql.substring(4)} ) `;
      }
    }
  }
  const sqlJoin = `LEFT JOIN ( 
        SELECT kode_dokumen, 
               CAST(SUM(IFNULL(debet_rp,0)) AS DECIMAL(18,2)) db, 
               CAST(SUM(IFNULL(kredit_rp,0)) AS DECIMAL(18,2)) cr  
        FROM tb_d_jurnal d 
        WHERE  ${dokSql} AND
        (d.tgl_dokumen between "${params.param3 !== 'all' ? params.param3 : '2000-01-01'}" AND "${
    params.param4 !== 'all' ? params.param4 : moment().format('YYYY-MM-DD')
  } 23:59:59 ") 
        GROUP BY kode_dokumen) ju ON ju.kode_dokumen=d.kode_dokumen`;
  selectSql = `
         select * from (
  SELECT  d.kode_dokumen,d.dokumen,
  	CASE d.dokumen
  	WHEN "BK" THEN k.no_dokumen
  	WHEN "BM" THEN k.no_dokumen
  	WHEN "BB" THEN k.no_dokumen
  	WHEN "PU" THEN k.no_dokumen
  	WHEN "JU" THEN k.no_dokumen
  	WHEN "FJ" THEN fj.no_fj
  	WHEN "FT" THEN fj.no_fj
  	WHEN "MK" THEN mk.no_mk
  	WHEN "MP" THEN mk.no_mk
  	WHEN "MD" THEN md.no_md
  	WHEN "PB" THEN pb.no_lpb
  	WHEN "KB" THEN kb.no_lkb
  	WHEN "SB" THEN sb.no_lpsb
  	WHEN "RB" THEN rb.no_mpb
  	WHEN "SJ" THEN sj.no_sj
  	WHEN "TB" THEN tb.no_ttb
  	WHEN "MB" THEN mb.no_mb
  	WHEN "PS" THEN ps.no_ps
  	END AS no_Dok,ak.no_akun,ak.nama_akun,ak.tipe,
         CASE LEFT(d.kode_subledger,2)
         WHEN "SS" THEN CONCAT("[",ss.no_subledger,"]-",ss.nama_subledger)
         WHEN "CS" THEN CONCAT("[",c.no_cust,"]-",r.nama_relasi)
         WHEN "SP" THEN CONCAT("[",s.no_supp,"]-",r2.nama_relasi)
  	END AS subledger,
  	d.tgl_dokumen,
         d.debet_rp,d.kredit_rp,d.catatan,d.id_dokumen,
         DATE_FORMAT(d.tgl_valuta,'%d-%m-%Y')tgl_valuta,
         d.userid,d.tgl_update,dp.nama_dept,p.nama_kry,d.kode_jual
  FROM tb_d_jurnal d
  LEFT OUTER JOIN tb_m_akun ak ON ak.kode_akun=d.kode_akun
  LEFT OUTER JOIN tb_m_keuangan k ON k.kode_dokumen=d.kode_dokumen
  LEFT OUTER JOIN tb_m_fj fj ON fj.kode_fj=d.kode_dokumen
  LEFT OUTER JOIN tb_m_mk mk ON mk.kode_mk=d.kode_dokumen
  LEFT OUTER JOIN tb_m_md md ON md.kode_md=d.kode_dokumen
  LEFT OUTER JOIN tb_m_lpb pb ON pb.kode_lpb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_lkb kb ON kb.kode_lkb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_lpsb sb ON sb.kode_lpsb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_mpb rb ON rb.kode_mpb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_sj sj ON sj.kode_sj=d.kode_dokumen
  LEFT OUTER JOIN tb_m_ttb tb ON tb.kode_ttb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_mb mb ON mb.kode_mb=d.kode_dokumen
  LEFT OUTER JOIN tb_m_ps ps ON ps.kode_ps=d.kode_dokumen
  LEFT OUTER JOIN tb_m_cust c ON c.kode_cust=d.kode_subledger
  LEFT OUTER JOIN tb_m_supp s ON s.kode_supp=d.kode_subledger
  LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=c.kode_relasi
  LEFT OUTER JOIN tb_m_relasi r2 ON r2.kode_relasi=s.kode_relasi
  LEFT OUTER JOIN tb_m_subledger ss ON ss.kode_subledger=d.kode_subledger
  LEFT OUTER JOIN tb_m_dept dp ON dp.kode_dept=d.kode_dept
  left outer join tb_m_kry p on p.kode_kry=d.kode_kry
${params.param2 === 'Y' ? sqlJoin : ''}
   where ${params.param1 !== 'all' ? dokSql : ''}
    AND
     `;
  if (params.param3 !== 'all') {
    conditions.push(
      `(d.tgl_dokumen between "${params.param3}" AND "${
        params.param4 !== 'all' ? params.param4 : moment().format('YYYY-MM-DD')
      } 23:59:59" )`,
    );
  }
  if (params.param2 === 'Y') {
    conditions.push('ROUND(ju.db,2)<>ROUND(ju.cr,2)');
  }
  if (params.param5 !== 'all') {
    conditions.push(`having no_dok like "${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`ak.nama_akun ="${params.param6}%"`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`(r.nama_relasi like '${params.param7}%' or 
     r2.nama_relasi like '${params.param7}%' or
     ss.nama_subledger like '${params.param7}%') AND`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1'; // If all parameters are 'all', then query for all records
  }
  selectSql += `) a order by a.tgl_dokumen,a.dokumen,a.no_dok,a.id_dokumen`;

  return dbEnt.query(selectSql);
};

module.exports = { getListHistoryJurnalTransaksi };
