const { initializeBranchConnections } = require("../../../../../config/orm");

const ListTargetDistribusi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT 
   b.no_sales,b.nama_sales,a.kode_sales,a.tahun,a.bulan,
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
    tb_m_tarif_distribusi a
    LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales
   `;
  if (params.param1 !== 'all') conditions.push(`a.tahun = '${params.param1}'`);
  if (params.param2 !== 'all') {
    const bulanParams = params.param2.split(';');
    conditions.push(`a.bulan in (${bulanParams.join(',')})`);
  }
  if (params.param3 !== 'all')
    conditions.push(`a.kode_sales in (SELECT kode_salesman FROM tb_d_sales WHERE kode_sales='${params.param3}')`);
  if (params.param4 !== 'all') {
    const salesParams = params.param4.split(';');
    let sales = salesParams.map((sales) => `b.kode_sales = '${sales}'`).join(' OR ');
    conditions.push(`(${sales})`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` GROUP BY a.kode_sales,a.tahun,a.bulan order by nama_sales`;
  return dbEnt.query(selectSql);
};

const quMasterDistribusi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `SELECT 
      a.kode_sales,b.nama_sales,a.tahun,a.bulan 
    FROM tb_m_tarif_distribusi a
    LEFT JOIN tb_m_sales b ON b.kode_sales=a.kode_sales
    WHERE a.kode_sales=:kode_sales AND
          a.tahun=:tahun AND 
          a.bulan=:bulan 
    GROUP BY a.kode_sales,a.tahun,a.bulan;`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_sales: params.param1,
      tahun: params.param2,
      bulan: params.param3
    }
  });

};

const quDetailDistribusi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT *
    FROM tb_m_tarif_distribusi 
    WHERE kode_sales=:kode_sales AND
          tahun=:tahun AND 
          bulan=:bulan;`;
  return dbEnt.query(selectSql, { replacements: {
    kode_sales: params.param1,
    tahun: params.param2,
    bulan: params.param3
  } });
}

const SimpanTargetDistribusi = async (body, dbEnt, t) => {
  try {
      const newDetail = body.detail.map(item => item.ket);
      const deleteUnusedData = `DELETE FROM tb_m_tarif_distribusi  WHERE kode_sales=:kode_sales AND tahun=:tahun AND  bulan=:bulan AND ket NOT IN (:ket);`;
      let quSaveDetail = `INSERT INTO tb_m_tarif_distribusi (kode_sales, tahun, bulan, ket, val1, r1, r2, r3, r4, r5, userid, tgl_update) 
          VALUES `;
      let data = [];
      let values = '';
      for (item of body.detail) {
        data.push(`('${item.kode_sales}', '${item.tahun}', '${item.bulan}', '${item.ket}', '${item.val1}', '${item.r1}', '${item.r2}', '${item.r3}', '${item.r4}', '${item.r5}', '${item.userid}', '${item.tgl_update}')`);
      }
      if (data.length > 0 ) {
        values = data.join(', ');
        quSaveDetail += values;
      }
      quSaveDetail += 'ON DUPLICATE KEY UPDATE kode_sales=VALUES(kode_sales), tahun=VALUES(tahun), bulan=VALUES(bulan), ket=VALUES(ket), val1=VALUES(val1), r1=VALUES(r1), r2=VALUES(r2), r3=VALUES(r3), r4=VALUES(r4), r5=VALUES(r5), userid=VALUES(userid), tgl_update=VALUES(tgl_update);';
      // console.log('trey', quSaveDetail);
      await dbEnt.query(quSaveDetail, {
        transaction: t
      })
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`${error.original ?? error}`);
  }
}

const HapusTargetDistribusi = async (body, dbEnt, t) => {
  try {
      const quHapusDetail = `DELETE FROM tb_m_tarif_distribusi WHERE kode_sales = :kode_sales AND tahun = :tahun AND bulan = :bulan;`;
      await dbEnt.query(quHapusDetail, {
        replacements: {
          kode_sales: body.kode_sales,
          tahun: body.tahun,
          bulan: body.bulan
        },
        transaction: t
      })
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`${error.original ?? error}`);
  }
}
const UpdateDistribusi = async (body, dbEnt, t) => {
  try {
    const quUpdate = `UPDATE tb_m_tarif_distribusi SET kode_sales = ?, tahun = ?, bulan = ?, ket = ?, val1 = ?, r1 = ?, r2 = ?, r3 = ?, r4 = ?, r5 = ?, userid = ?, tgl_update = ? WHERE kode_sales = ? AND tahun = ? AND bulan = ? AND ket = ?`;
    for (const detail of body.detail) {
      const values = [
        detail.kode_sales,
        detail.tahun,
        detail.bulan,
        detail.ket,
        detail.val1,
        detail.r1,
        detail.r2,
        detail.r3,
        detail.r4,
        detail.r5,
        detail.userid,
        detail.tgl_update,
        detail.Old_kode_sales,
        detail.Old_tahun,
        detail.Old_bulan,
        detail.Old_ket,
      ];
      await dbEnt.query(quUpdate, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};

module.exports = {
  ListTargetDistribusi,
  quMasterDistribusi,
  quDetailDistribusi,
  SimpanTargetDistribusi,
  UpdateDistribusi
};
