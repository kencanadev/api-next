const { initializeBranchConnections } = require('../../../../../config/orm');
const { ansiReplaceText } = require('../../../../../lib');

const HargaJualPerItem = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  await dbEnt.query('SET @kodegudang = "%"');
  let conditions = [];
  selectSql = `
        SELECT i.kode_item,
       i.no_item,
       i.nama_item,
       i.harga1 h_jual,
       i.harga1 hargajual,
       i.harga2 h_counter,
       i.harga2 hargacounter,
       i.harga3 h_min,
       i.harga3 hargamin,
       i.grp grup,
       i.kustom10 kel,
       i.kustom8 gol,
       i.hpp AS hpp,

  udf_hppenjualan(i.kode_item,NOW()) AS hpp_hitung,
  #udf_hppgudang(i.kode_item,NOW(),'%') AS hpp_hitung,

  IFNULL(( 
    SELECT 
      (a.jumlah_mu/a.qty_std) AS harga 
    FROM tb_d_fj a
    LEFT JOIN tb_m_fj b ON (b.kode_fj=a.kode_fj)
    LEFT JOIN tb_m_cust c ON (c.kode_cust=b.kode_cust)
    WHERE LOWER(c.tipe)<>'cabang' AND a.kode_item=i.kode_item
    ORDER BY b.tgl_fj DESC LIMIT 1
  ),0) AS hargajualakhir,

  IFNULL(( 
    SELECT 
      (a.jumlah_mu/a.qty_std) AS harga 
    FROM tb_d_lpb a
    LEFT JOIN tb_m_lpb b ON (b.kode_lpb=a.kode_lpb)
    WHERE a.kode_item=i.kode_item
    ORDER BY b.tgl_lpb DESC, b.no_lpb DESC LIMIT 1
  ),0) AS hargabeliakhir,
  
  CAST("N" AS CHAR(1)) cek
        
FROM tb_m_item i 
LEFT OUTER JOIN tb_m_supp msp ON msp.kode_supp=i.kode_supp
LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi=msp.kode_relasi     
WHERE i.kode_item LIKE '%%' #PI#  
      #PII# 

   `;
  if (params.param1 !== 'all') conditions.push(`i.no_item like '${params.param1}%'`);
  if (params.param2 !== 'all') conditions.push(`i.nama_item like '${params.param2}%'`);
  if (params.param3 !== 'all') conditions.push(`i.grp = '${params.param3}'`);
  if (params.param4 !== 'all') conditions.push(`i.kustom10 = '${params.param4}'`);
  if (params.param5 !== 'all') conditions.push(`i.kustom4 = '${params.param5}'`);
  if (params.param6 !== 'all') conditions.push(`ifnull(i.kustom9,"") = '${params.param6}'`);
  if (params.param7 !== 'all') conditions.push(`ifnull(i.kustom8,"") = '${params.param7}'`);
  if (conditions.length > 0) {
    let conditionsString = conditions.join(' AND ');
    selectSql = ansiReplaceText(selectSql, '#PI#', ' AND ' + conditionsString);
  }
  selectSql += ` order by no_item`;
  if (params.param8 !== 'all') {
    selectSql = ansiReplaceText(selectSql, '#PII#', ' AND r.nama_relasi LIKE "%' + params.param8 + '%"');
  }
  return dbEnt.query(selectSql);
};
const SimpanHargaJualPerItem = async (body, dbEnt, t) => {
  try {
    const query = `update tb_m_item set harga1 = ? ,harga2 = ?,harga3 = ? where kode_item = ?`;
    for (const item of body.items) {
      if (item.cek === 'Y') {
        const values = [item.harga1, item.harga2, item.harga3, item.kode_item];
        await dbEnt.query(query, {
          replacements: values,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(error.original ?? error);
  }
};
module.exports = {
  HargaJualPerItem,
  SimpanHargaJualPerItem,
};
