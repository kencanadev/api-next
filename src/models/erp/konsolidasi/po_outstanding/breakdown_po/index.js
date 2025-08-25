const { initializeBranchConnections } = require('../../../../../config/orm');
const quPoBreakOut = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];

  let selectSql = `
# Breakdown PO Outstanding ==============================================
SELECT nama_item,diameter,kode_supp,pabrik,pabrik2,SUM(sisa_tonase) AS sisa_tonase
FROM (
SELECT 
  i.nama_item,i.tebal AS diameter,b.kode_supp,
  r.nama_relasi AS pabrik,IF(IFNULL(s.singkat,'')='',r.nama_relasi,s.singkat) AS pabrik2,
  IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
     (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))) AS sisa_tonase
FROM tb_d_sp a
LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
LEFT JOIN tb_d_lpb c ON c.kode_sp=a.kode_sp AND c.id_sp=a.id_sp
LEFT JOIN tb_m_lpb d ON d.kode_lpb=c.kode_lpb
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
WHERE b.approval="Y" AND LEFT(i.nama_item,3)="BB " AND (a.qty_sisa-a.qty_batal) > 0  AND `;

  if (params.param1 !== 'all') {
    conditions.push(` a.kodegrup = '${params.param1}'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(` b.no_sp like '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(` b.tgl_sp between "${params.param3}" and "${params.param4} 23:59:59"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(` r.nama_relasi like '${params.param5}'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(` i.kustom8 like '${params.param6}'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(` i.nama_item like '${params.param7}'`);
  }
  if (params.param8 === 'error') {
    conditions.push(` cp.nama_pemilik like '${params.param8}'`);
  }
  if (params.param9 === 'error') {
    conditions.push(` ca.nama_cabang like '${params.param9}'`);
  }
  if (params.param10 !== 'all') {
    conditions.push(` d.no_reff like '${params.param10}'`);
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` GROUP BY a.kode_sp,a.id_sp ) a
WHERE sisa_tonase>0 GROUP BY nama_item,pabrik `;

  // console.log('selectSql',selectSql);

  const [data] = await dbEnt.query(selectSql);
  return data;
};

module.exports = {
  quPoBreakOut,
};
