const { initializeBranchConnections } = require('../../../../../config/orm');

const ListRPEKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT a.*,
cast(case a.approval
              when 'Y' then 'Disetujui'
              when 'N' then 'Ditolak'
              when 'C' then 'Koreksi'
              when 'B' then 'Dibatalkan'
              else 'Baru'
            end
         as char(10)) status_app,
         b.no_dokumen as no_dokumen,
         c.no_dokumen as no_dokumen_rev   
FROM tb_m_rpe a
left outer join tb_m_keuangan b on b.kode_dokumen=a.kode_dokumen
left outer join tb_m_keuangan c on c.kode_dokumen=a.kode_dokumen_rev
WHERE IFNULL(a.approval,"X") like '${params.param6 === 'all' ? '%' : params.param6}' AND `;

  if (params.param1 !== 'all') {
    conditions.push(`no_rpe LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_rpe between '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-DD-MM')} 23:59:59'`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`via LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param5}%'`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by no_rpe`;
  return dbEnt.query(selectSql);
};
const ListPHEKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT a.*,b.no_dokumen,c.no_dokumen as no_dokumen_rev,
cast(case a.approval
              when 'Y' then 'Disetujui'
              when 'N' then 'Ditolak'
              when 'C' then 'Koreksi'
              when 'B' then 'Dibatalkan'
              else 'Baru'
            end
         as char(10)) status_app  
FROM tb_m_phe a 
left outer join tb_m_keuangan b on b.kode_dokumen=a.kode_dokumen 
left outer join tb_m_keuangan c on c.kode_dokumen=a.kode_dokumen_rev
WHERE `;

  if (params.param1 !== 'all') {
    conditions.push(`no_rpe LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_rpe between '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-DD-MM')} 23:59:59'`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`via LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param5}%'`);
  }
  if (params.param6 === 'P') {
    conditions.push(`a.PPH23="P"`);
  } else if (params.param6 === 'N') {
    conditions.push(`a.PPH23="N"`);
  }

  if (params.param7 !== 'all') {
    conditions.push(`a.status="${params.param7}"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by no_phe`;
  return dbEnt.query(selectSql);
};
const CekNoInvPHEKonsolidasi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT DISTINCT f.no_reff, f.tgl_rpe
FROM tb_m_phe a 
LEFT OUTER JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen 
LEFT OUTER JOIN tb_m_keuangan c ON c.kode_dokumen=a.kode_dokumen_rev 
LEFT JOIN tb_d_phe d ON d.kode_phe = a.kode_phe
LEFT JOIN tb_m_rpe f ON f.kode_rpe = d.kode_rpe

WHERE a.kode_phe = :kdPhe
   `;

  return dbEnt.query(selectSql, {
    replacements: {
      kdPhe: params.param1,
    },
  });
};
module.exports = { ListRPEKonsolidasi, ListPHEKonsolidasi, CekNoInvPHEKonsolidasi };
