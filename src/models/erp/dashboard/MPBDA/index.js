const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const ListMonitoringPBDokumenAsli = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT * FROM (
SELECT DISTINCT m.no_lpb,m.tgl_lpb,r.nama_relasi AS supplier,m.no_reff AS no_sj,g.nama_gudang AS gudang,
  IFNULL(b.netto_mu,m.netto_rp) AS nominal, d.*, ca.nama_cabang,
  m.kode_lpb as kode_pb,m.status AS status,IFNULL(s.kelas,'A') AS kelas,IFNULL(s.kelas_barang,'A') AS kelas_barang,
  IF(IFNULL(ca.nama_cabang,'')='','N','Y') AS transaksi,
  m.tgl_sj,m.kontrak,m.kode_gudang,
  IF(IFNULL(lunas_mu,0)=0 AND IFNULL(memo_mu,0)=0,'Belum ada pelunasan',
  IF((IFNULL(netto_mu,0)-IFNULL(lunas_mu,0)-IFNULL(memo_mu,0))<=0,
    'Lunas semua','Lunas sebagian')) AS lunas,
  IF(IFNULL(d.filesj,'')='','N','Y') AS tombol1,  
  IF(IFNULL(d.filefaktur,'')='','N','Y') AS tombol2,  
  IF(IFNULL(d.filepajak,'')='','N','Y') AS tombol3,
  (SELECT IFNULL(SUM(qty_retur*harga_mu),0) AS nilai_retur FROM tb_d_lpb 
         WHERE kode_lpb=m.kode_lpb GROUP BY kode_lpb ) AS nilai_retur
FROM tb_m_lpb m
LEFT JOIN tb_m_fb b ON b.kode_lpb=m.kode_lpb
LEFT JOIN tb_m_supp s ON s.kode_supp=m.kode_supp
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi
LEFT JOIN tb_m_gudang g ON g.kode_gudang=m.kode_gudang
LEFT JOIN tb_m_lpb_monitor d ON d.kode_lpb=m.kode_lpb
LEFT JOIN tb_d_lpb da ON da.kode_lpb=m.kode_lpb 
LEFT JOIN tb_d_sp db ON db.kode_sp=da.kode_sp AND db.id_sp=da.id_sp
LEFT JOIN tb_cabang ca ON ca.kodecabang=db.kodecabang 
) a WHERE 
   `;

  if (params.param1 !== 'all') {
    conditions.push(`tgl_lpb between '${params.param1}'`);
    if (params.param2 !== 'all') {
      conditions.push(`'${params.param2} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59' `);
    }
  }
  if (params.param3 !== 'all') {
    conditions.push(`no_lpb LIKE '${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`no_sj LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`tgl_sj between ${params.param5}'`);
    if (params.param6 !== 'all') {
      conditions.push(`${params.param6}' 23:59:59`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59' `);
    }
  }

  if (params.param7 !== 'all') {
    conditions.push(`supplier LIKE '${params.param7}%'`);
  }
  if (params.param8 !== 'all') {
    conditions.push(`kode_gudang LIKE '${params.param8}%'`);
  }
  if (params.param9 !== 'all') {
    conditions.push(`kode_pb in 
    ( 
      select distinct 
        im.kode_lpb 
      from 
        tb_d_lpb im 
        left join tb_m_item ii on (ii.kode_item=im.kode_item) 
      where 
        ii.nama_item like "${params.param9}%" 
    )`);
  }
  if (params.param10 !== 'all') {
    conditions.push(`status LIKE '${params.param10}%'`);
  }
  if (params.param11 !== 'all') {
    conditions.push(`lunas LIKE '${params.param11}%'`);
  }
  if (params.param12 === 1) {
    conditions.push('IFNULL(kelas_barang,"A")="B" ');
  } else if (params.param12 === 2) {
    conditions.push('IFNULL(kelas_barang,"A")="N" ');
  } else if (params.param12 === 3) {
    conditions.push('IFNULL(kelas_barang,"A")="A" ');
  }
  if (params.param13 === 0) {
    conditions.push('IFNULL(transaksi,"N")="Y" ');
  } else if (params.param13 === 1) {
    conditions.push('IFNULL(transaksi,"N")="N" ');
  }
  if (params.param14 && params.param15 === 1) {
    conditions.push(
      '((IFNULL(komplit,"")="Y" AND IFNULL(ku_faktur,"")<>"Y") or (IFNULL(komplit,"")="Y" AND IFNULL(pa_faktur,"")<>"Y" AND IFNULL(transaksi,"N")="Y"))  ',
    );
  } else if (params.param14 === 1) {
    conditions.push('IFNULL(komplit,"")="Y" AND IFNULL(ku_faktur,"")<>"Y"  ');
  } else if (params.param15 === 1) {
    conditions.push('IFNULL(komplit,"")="Y" AND IFNULL(pa_faktur,"")<>"Y" AND IFNULL(transaksi,"N")="Y"  ');
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};
const DetailPBDokumenAsli = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select a.*,
       a.qty_sj-a.qty as qty_retur,
       c.satuan as sat_sp,
       b.no_item,
       d.no_sp
from tb_d_lpb a
     left join tb_m_item b on b.kode_item=a.kode_item
     left join tb_d_sp c on c.kode_sp=a.kode_sp and c.id_sp = a.id_sp
     left join tb_m_sp d on d.kode_sp=a.kode_sp


 where a.kode_lpb= :kode_lpb
 order by a.id_lpb`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_lpb: params.param1,
    },
  });
};

const UpdateFieldMonitoringPBDokumenAsli = async (body, dbEnt, t) => {
  try {
    const quData = `INSERT INTO tb_m_lpb_monitor SET kode_lpb = ?, pu_serah = ?, pu_tanggal = ?, pu_userid = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, komplit = ?, tgl_pabrik = ?, tgl_terima = ?, no_suratjalan = ?, no_faktur = ?, no_pajak = ?, tgl_update = ?, userid = ?, ku_faktur = ?, ku_no_faktur = ?, ku_tgl_faktur = ?, ku_userid_faktur = ?, pa_faktur = ?, pa_no_faktur = ?, pa_tgl_faktur = ?, pa_userid_faktur = ?, catatan = ?, filesj = ?, filefaktur = ?, filepajak = ?, kunci= ? ON DUPLICATE KEY UPDATE pu_serah = ?, pu_tanggal = ?, pu_userid = ?, ku_terima = ?, ku_tanggal = ?, ku_userid = ?, komplit = ?, tgl_pabrik = ?, tgl_terima = ?, no_suratjalan = ?, no_faktur = ?, no_pajak = ?, tgl_update = ?, userid = ?, ku_faktur = ?, ku_no_faktur = ?, ku_tgl_faktur = ?, ku_userid_faktur = ?, pa_faktur = ?, pa_no_faktur = ?, pa_tgl_faktur = ?, pa_userid_faktur = ?, catatan = ?, filesj = ?, filefaktur = ?, filepajak = ?, kunci= ?`;
    const values = [
      body.kode_pb,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.komplit,
      body.tgl_pabrik,
      body.tgl_terima,
      body.no_suratjalan,
      body.no_faktur,
      body.no_pajak,
      body.tgl_update,
      body.userid,
      body.ku_faktur,
      body.ku_no_faktur,
      body.ku_tgl_faktur,
      body.ku_userid_faktur,
      body.pa_faktur,
      body.pa_no_faktur,
      body.pa_tgl_faktur,
      body.pa_userid_faktur,
      body.catatan,
      body.filesj,
      body.filefaktur,
      body.filepajak,
      body.kunci,
      body.pu_serah,
      body.pu_tanggal,
      body.pu_userid,
      body.ku_terima,
      body.ku_tanggal,
      body.ku_userid,
      body.komplit,
      body.tgl_pabrik,
      body.tgl_terima,
      body.no_suratjalan,
      body.no_faktur,
      body.no_pajak,
      body.tgl_update,
      body.userid,
      body.ku_faktur,
      body.ku_no_faktur,
      body.ku_tgl_faktur,
      body.ku_userid_faktur,
      body.pa_faktur,
      body.pa_no_faktur,
      body.pa_tgl_faktur,
      body.pa_userid_faktur,
      body.catatan,
      body.filesj,
      body.filefaktur,
      body.filepajak,
      body.kunci,
    ];
    await dbEnt.query(quData, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListMonitoringPBDokumenAsli,
  DetailPBDokumenAsli,
  UpdateFieldMonitoringPBDokumenAsli,
};
