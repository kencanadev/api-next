const { initializeBranchConnections } = require('../../../../../config/orm');
const { ansiReplaceText } = require('../../../../../lib');
const quJCS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];

  let selectSql = `
# List PO Outstanding JCS =========================================
SELECT 
  a.kode_sp,a.id_sp,
  r.nama_relasi AS pabrik,i.kustom8 AS tipe,i.nama_item AS merek, 
  DATE(b.tgl_sp) AS tanggal,
  a.fpo_diameter AS diameter, 
  a.harga_cabang,
  #====== Penerimaan Barang ======
  IFNULL(IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
     (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))),0) AS sisa_tonase,
  #================================
  IF(
  IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
     (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))) > 0,  
      IF(a.qty_sisa=0,"TERTUTUP","TERBUKA"),"TERTUTUP") AS status,
  IF(EXISTS(SELECT kode_sp FROM tb_d_prapp_alokasi WHERE kode_sp=a.kode_sp AND id_sp=a.id_sp LIMIT 1),'Y','N') AS alokasi
FROM tb_d_sp a
LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
LEFT JOIN tb_d_lpb c ON c.kode_sp=a.kode_sp AND c.id_sp=a.id_sp
LEFT JOIN tb_m_lpb d ON d.kode_lpb=c.kode_lpb
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_cabang_pemilik cp ON cp.kodepemilik=a.kodepemilik
LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
WHERE b.approval="Y" AND LEFT(i.nama_item,3)="BB " #AND (a.qty_sisa-a.qty_batal) > 0 
  AND

  `;
  if (params.param2 !== 'all') {
    conditions.push(`a.kodegrup ="${params.param2}"`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`b.no_sp like "${params.param3}%"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`a.tgl_pp between "${params.param4}"`);
    if (params.param5 !== 'all') {
      conditions.push(`"${params.param5} 23:59:59"`);
    }
  }
  if (params.param6 !== 'all') {
    const kodeArray = params.param6.split(';');
    conditions.push(`((` + kodeArray.map((kode) => `b.kode_supp="${kode}"`).join(' or ') + `))`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom8 like "${params.param7}%"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`i.nama_item like "${params.param8}%"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`cp.nama_pemilik like "${params.param9}%"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`ca.nama_cabang like "${params.param10}%"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`d.no_reff like "${params.param11}%"`);
  }

  if (params.param12 !== 'all') {
    if (params.param12 !== '' && params.param13 !== '') {
      conditions.push(`a.fpo_harga_kg BETWEEN "${params.param12}" AND "${params.param13}"`);
    } else if (params.param12 !== '' && params.param13 === '') {
      conditions.push(`a.fpo_harga_kg >= "${params.param12}"`);
    } else if (params.param12 === '' && params.param13 !== '') {
      conditions.push(`a.fpo_harga_kg >= "${params.param13}"`);
    }
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` GROUP BY a.kode_sp,a.id_sp #HAVING# 
  ORDER BY pabrik,merek`;
  let having;
  if (params.param14 !== 'all') {
    if (params.param15 !== 'all') {
      if (params.param15 == 1) {
        having = `HAVING status="${params.param14}" and alokasi="Y"`;
      } else {
        having = `HAVING status="${params.param14}"`;
      }
    }
  } else {
    having = `HAVING alokasi="Y"`;
  }
  selectSql = ansiReplaceText(selectSql, '#HAVING#', having);
  const [data] = await dbEnt.query(selectSql);
  return data;
};
const quPO = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];

  let selectSql = `# List PO Outstanding ============================================
SELECT  
  a.kode_sp,a.id_sp, 
  a.kodegrup,b.no_sp,
  IF(
  IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
     (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))) > 0,  
      IF(a.qty_sisa=0,"TERTUTUP","TERBUKA"),"TERTUTUP") AS status,
  UPPER(CAST(DATE_FORMAT(b.tgl_sp,'%M') AS CHAR(3))) AS bulan, 
  DATE(b.tgl_sp) AS tanggal,
  r.nama_relasi AS pabrik,IF(IFNULL(s.singkat,'')='',r.nama_relasi,s.singkat) AS pabrik2,
  i.kustom8 AS tipe,i.nama_item AS merek, 
  a.fpo_diameter AS diameter, 
  CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2)) AS berat, a.qty_sisa, a.sat_std,
  a.fpo_qty AS tonase,
  IFNULL(a.fpo_harga_kg,0) AS harga, 
  IFNULL(a.fpo_harga_kg,0)*IFNULL(a.fpo_qty,0) AS nominal,
  cp.nama_pemilik,a.harga_cabang,ca.nama_cabang AS ppn,
  #====== Penerimaan Barang ======
  UPPER(CAST(DATE_FORMAT(MAX(d.tgl_lpb),'%M') AS CHAR(3))) AS bulan_pb, 
  DATE(MAX(DATE(d.tgl_lpb))) AS tanggal_pb, 
  DATEDIFF(MAX(DATE(d.tgl_lpb)),DATE(b.tgl_sp)) AS hari, 
  MAX(d.no_reff) AS no_kontrak,
  SUM(IFNULL(c.qty_std,0)) AS jml_batang,
  IFNULL(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2)),0) AS jml_tonase,
  IFNULL(IF((a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))<=0,0,
     (a.fpo_qty-(SUM(IFNULL(c.qty_std,0))*CAST(a.fpo_diameter * a.fpo_diameter * i.panjang * 0.006165 AS DECIMAL(10,2))))),0) AS sisa_tonase,
  SUM(IFNULL(c.jumlah_mu,0)) AS jml_nominal,
  IFNULL((IFNULL(a.fpo_harga_kg,0)*IFNULL(a.fpo_qty,0)),0)-
  SUM(IFNULL(c.jumlah_mu,0)) AS sisa_nominal,
  #================================
  a.kodepemilik,a.kodecabang,a.catatan_dashboard,a.tgl_selesai,
  MONTH(b.tgl_sp) AS bulanint,
  IF(EXISTS(

SELECT kode_sp FROM tb_d_prapp_alokasi 
WHERE kode_sp=a.kode_sp AND id_sp=a.id_sp LIMIT 1
  
#SELECT ma.kode_sp 
#FROM tb_d_prapp_alokasi ma
#LEFT JOIN (
#  SELECT kode_prapp,id_prapp,entitas,kode_item,SUM(IFNULL(qty_fdo,0)) AS qty_fdo 
#  FROM tb_d_prapp_fdo 
#  GROUP BY kode_prapp,id_prapp,entitas,kode_item
#) mb ON mb.kode_prapp=ma.kode_prapp AND mb.id_prapp=ma.id_prapp 
#  AND mb.entitas=ma.entitas AND mb.kode_item=ma.kode_item
#WHERE (ma.qty-IFNULL(mb.qty_fdo,0))>0 
#  AND ma.kode_sp=a.kode_sp AND ma.id_sp=a.id_sp
#LIMIT 1
  ),'Y','N') AS alokasi,a.kode_item
 
FROM tb_d_sp a
LEFT JOIN tb_m_sp b ON b.kode_sp=a.kode_sp
LEFT JOIN tb_d_lpb c ON c.kode_sp=a.kode_sp AND c.id_sp=a.id_sp
LEFT JOIN tb_m_lpb d ON d.kode_lpb=c.kode_lpb
LEFT JOIN tb_m_item i ON i.kode_item=a.kode_item
LEFT JOIN tb_m_supp s ON s.kode_supp=b.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_cabang_pemilik cp ON cp.kodepemilik=a.kodepemilik
LEFT JOIN tb_cabang ca ON ca.kodecabang=a.kodecabang
WHERE b.approval="Y" AND LEFT(i.nama_item,3)="BB " #AND (a.qty_sisa-a.qty_batal) > 0 
 AND

  `;
  if (params.param2 !== 'all') {
    conditions.push(`a.kodegrup ="${params.param2}"`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`b.no_sp like "${params.param3}%"`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`b.tgl_sp between "${params.param4}"`);
    if (params.param5 !== 'all') {
      conditions.push(`"${params.param5} 23:59:59"`);
    }
  }
  if (params.param6 !== 'all') {
    const kodeArray = params.param6.split(';');
    conditions.push(`((` + kodeArray.map((kode) => `b.kode_supp="${kode}"`).join(' or ') + `))`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`i.kustom8 like "${params.param7}%"`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`i.nama_item like "${params.param8}%"`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`cp.nama_pemilik like "${params.param9}%"`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`ca.nama_cabang like "${params.param10}%"`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`d.no_reff like "${params.param11}%"`);
  }

  if (params.param12 !== 'all') {
    if (params.param12 !== '' && params.param13 !== '') {
      conditions.push(`a.fpo_harga_kg BETWEEN "${params.param12}" AND "${params.param13}"`);
    } else if (params.param12 !== '' && params.param13 === '') {
      conditions.push(`a.fpo_harga_kg >= "${params.param12}"`);
    } else if (params.param12 === '' && params.param13 !== '') {
      conditions.push(`a.fpo_harga_kg >= "${params.param13}"`);
    }
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` GROUP BY a.kode_sp,a.id_sp #HAVING#`;
  let having;
  if (params.param14 !== 'all') {
    if (params.param15 !== 'all') {
      if (params.param15 == 1) {
        having = `HAVING status="${params.param14}" and alokasi="Y"`;
      } else {
        having = `HAVING status="${params.param14}"`;
      }
    }
  } else {
    having = `HAVING alokasi="Y"`;
  }
  selectSql = ansiReplaceText(selectSql, '#HAVING#', having);
  const [data] = await dbEnt.query(selectSql);
  return data;
};
const quPOUpdate = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_d_sp SET kodegrup = ?, harga_cabang = ?, kodepemilik = ?, kodecabang = ?, catatan_dashboard = ?, tgl_selesai = ? WHERE kode_sp = ? AND id_sp = ?`;
    const values = [
      body.kodegrup,
      body.harga_cabang,
      body.kodepemilik,
      body.kodecabang,
      body.catatan_dashboard,
      body.tgl_selesai,
      body.kode_sp,
      body.id_sp,
    ];
    await dbEnt.query(query, { replacements: values, transaction: t });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  quJCS,
  quPO,
  quPOUpdate,
};
