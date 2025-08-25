const { initializeBranchConnections } = require('../../../../../config/orm');

const ListTargetPenagihan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT 
   b.no_sales,b.nama_sales,a.kode_sales,a.tahun,a.bulan,a.target,
       cast(
       case a.bulan
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bln
FROM
    tb_m_target_tagih a
    LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales
   `;
  if (params.param1 !== 'all') conditions.push(`a.tahun LIKE '${params.param1}%'`);
  if (params.param2 !== 'all') {
    const bulanParams = params.param2.split(';');
    conditions.push(`a.bulan in (${bulanParams.join(',')})`);
  }
  if (params.param3 !== 'all')
    conditions.push(`a.kode_sales in (SELECT kode_salesman FROM tb_d_sales WHERE kode_sales='${params.param3}')`);
  if (params.param4 !== 'all') {
    const salesParams = params.param4.split(';');
    let sales = salesParams.map((sales) => `b.nama_sales = '${sales}'`).join(' OR ');
    conditions.push(`(${sales})`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by nama_sales`;
  return dbEnt.query(selectSql);
};
const DetailTargetPenagihan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select 
  a.*, b.nama_sales
from tb_m_target_tagih a
left join tb_m_sales b on b.kode_sales=a.kode_sales
where a.kode_sales=:kode_sales and
      a.tahun=:tahun and 
      a.bulan=:bulan
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param1,
      tahun: params.param2,
      bulan: params.param3,
    },
  });
};
const SimpanTargetPenagihan = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_m_target_tagih (kode_sales, tahun, bulan, target, userid, tgl_update) VALUES (?,?,?,?,?,?); `;
    const value = [body.kode_sales, body.tahun, body.bulan, body.target, body.userid, body.tgl_update];
    await dbEnt.query(query, {
      replacements: value,
      transaction: t,
    });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const UpdateTargetPenagihan = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_target_tagih SET kode_sales = ?, tahun = ?, bulan = ?, target = ?, userid = ?, tgl_update = ? where kode_sales = ? AND tahun = ? AND bulan = ?`;
    const value = [
      body.kode_sales,
      body.tahun,
      body.bulan,
      body.target,
      body.userid,
      body.tgl_update,
      body.Old_kode_sales,
      body.Old_tahun,
      body.Old_bulan,
    ];
    await dbEnt.query(query, {
      replacements: value,
      transaction: t,
    });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
module.exports = { ListTargetPenagihan, DetailTargetPenagihan, SimpanTargetPenagihan, UpdateTargetPenagihan };
