const { initializeBranchConnections } = require('../../../../../config/orm');

const ListSBBPP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select *,
       cast(
       case bulan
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
from tb_m_insentif
   `;
  if (params.param1 !== 'all') conditions.push(`grp_item LIKE '${params.param1}%'`);
  if (params.param2 !== 'all') conditions.push(`kel_item LIKE '${params.param2}%'`);
  if (params.param3 !== 'all') conditions.push(`bulan = '${params.param3}'`);
  if (params.param4 !== 'all') conditions.push(`tahun LIKE '${params.param4}%'`);
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by grp_item`;
  return dbEnt.query(selectSql);
};
const quMIns = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select *
from tb_m_insentif
where tahun=:tahun and 
      bulan=:bulan and 
      grp_item=:grp_item and 
      kel_item=:kel_item
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
      bulan: params.param2,
      grp_item: params.param3,
      kel_item: params.param4,
    },
  });
};
const quDIns = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select *
from tb_d_insentif
where tahun=:tahun and 
      bulan=:bulan and 
      grp_item=:grp_item and 
      kel_item=:kel_item

order by batas_bawah

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
      bulan: params.param2,
      grp_item: params.param3,
      kel_item: params.param4,
    },
  });
};
const SimpanSBBPP = async (body, dbEnt, t) => {
  try {
    const quMIns = `INSERT INTO tb_m_insentif (grp_item, kel_item, tahun, bulan, batas_bayar, tanggal, rata_bulan, rata_kali) VALUES (?, ?, ?, ?, ?, date(concat(?,'-',?,'-1')), ?, ?)`;
    const quDIns = `INSERT INTO tb_d_insentif (grp_item, kel_item, tahun, bulan, batas_bawah, persentase, tanggal) VALUES (?, ?, ?, ?, ?, ?, date(concat(?,'-',?,'-1')))`;

    const masterValue = [
      body.grp_item,
      body.kel_item,
      body.tahun,
      body.bulan,
      body.batas_bayar,
      body.tahun,
      body.bulan,
      body.rata_bulan,
      body.rata_kali,
    ];
    await dbEnt.query(quMIns, {
      replacements: masterValue,
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDetail = [
        detail.grp_item,
        detail.kel_item,
        detail.tahun,
        detail.bulan,
        detail.batas_bawah,
        detail.persentase,
        detail.tahun,
        detail.bulan,
      ];
      await dbEnt.query(quDIns, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const UpdateSBBPP = async (body, dbEnt, t) => {
  try {
    const quMIns = `UPDATE tb_m_insentif SET grp_item = ?, kel_item = ?, tahun = ?, bulan = ?, batas_bayar = ?, tanggal = date(concat(?,'-',?,'-1')), rata_bulan = ?, rata_kali = ? WHERE grp_item = ? AND kel_item = ? AND tahun = ? AND bulan = ?`;
    const quDIns = `UPDATE tb_d_insentif SET grp_item = ?, kel_item = ?, tahun = ?, bulan = ?, batas_bawah = ?, persentase = ?, tanggal = date(concat(?,'-',?,'-1')) WHERE grp_item = ? AND kel_item = ? AND tahun = ? AND bulan = ? AND batas_bawah = ?`;
    await dbEnt.query(quMIns, {
      replacements: [
        body.grp_item,
        body.kel_item,
        body.tahun,
        body.bulan,
        body.batas_bayar,
        body.tahun,
        body.bulan,
        body.rata_bulan,
        body.rata_kali,
        body.Old_grp_item,
        body.Old_kel_item,
        body.Old_tahun,
        body.Old_bulan,
      ],
      transaction: t,
    });
    for (const detail of body.detail) {
      const valueDetail = [
        detail.grp_item,
        detail.kel_item,
        detail.tahun,
        detail.bulan,
        detail.batas_bawah,
        detail.persentase,
        detail.tahun,
        detail.bulan,
        detail.Old_grp_item,
        detail.Old_kel_item,
        detail.Old_tahun,
        detail.Old_bulan,
        detail.Old_batas_bawah,
      ];
      await dbEnt.query(quDIns, {
        replacements: valueDetail,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
module.exports = {
  ListSBBPP,
  quMIns,
  quDIns,
  SimpanSBBPP,
  UpdateSBBPP,
};
