const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../global');
const SimpanRayon = async (body, dbEnt, t) => {
  let kodeArea;
  const quArea = `INSERT INTO tb_m_area (kode_area, area, lokasi, userid, tgl_update, kode_sales) VALUES (?, ?, ?, ?, ?, ?)`;
  const quSubArea = `INSERT INTO tb_m_area_sub (kode_sub_area, kode_area, subarea, sublokasi, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?)`;
  const quUpdateSalesmanCustomer = `update tb_m_cust set kode_sales = ? where kode_area = ?`;
  try {
    await getSp_GenerateUcode(body.entitas, 'AR').then(([result]) => {
      kodeArea = result[0]['@pUcode'];
    });

    const areaValues = [kodeArea, body.area, body.lokasi, body.userid, body.tgl_update, body.kode_sales];
    await dbEnt.query(quArea, {
      replacements: areaValues,
      transaction: t,
    });
    if (body.subArea.length > 0) {
      for (const subArea of body.subArea) {
        const subAreaValues = [
          subArea.kode_sub_area,
          kodeArea,
          subArea.subarea,
          subArea.sublokasi,
          body.userid.toUpperCase(),
          body.tgl_update,
        ];
        await dbEnt.query(quSubArea, {
          replacements: subAreaValues,
          transaction: t,
        });
      }
    }
    await dbEnt.query(quUpdateSalesmanCustomer, {
      replacements: [body.kode_sales, kodeArea],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateRayon = async (body, dbEnt, t) => {
  let kodeArea;
  const quArea = `UPDATE tb_m_area SET area = ?, lokasi = ?, userid = ?, tgl_update = ?, kode_sales= ? WHERE kode_area = ?`;
  const quSubArea = `INSERT INTO tb_m_area_sub (kode_sub_area, kode_area, subarea, sublokasi, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?)`;
  const quUpdateSalesmanCustomer = `update tb_m_cust set kode_sales = ? where kode_area = ?`;
  const quDeleteSubArea = `DELETE FROM tb_m_area_sub WHERE  kode_area = ?`;
  try {
    const areaValues = [body.area, body.lokasi, body.userid, body.tgl_update, body.kode_sales, body.kode_area];
    await dbEnt.query(quArea, {
      replacements: areaValues,
      transaction: t,
    });
    if (body.subArea.length > 0) {
      await dbEnt.query(quDeleteSubArea, {
        replacements: [body.kode_area],
        transaction: t,
      });
      for (const subArea of body.subArea) {
        const subAreaValues = [
          subArea.kode_sub_area,
          body.kode_area,
          subArea.subarea,
          subArea.sublokasi,
          body.userid.toUpperCase(),
          body.tgl_update,
        ];
        await dbEnt.query(quSubArea, {
          replacements: subAreaValues,
          transaction: t,
        });
      }
    }
    await dbEnt.query(quUpdateSalesmanCustomer, {
      replacements: [body.kode_sales, body.kode_area],
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const MasterRayon = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = ` select * from tb_m_area where kode_area= :kode_area `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_area: params.param1,
    },
  });
};

const DetailRayon = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `select a.*, s.nama_sales, cast('N' as char(1)) as baru from tb_m_area_sub a left join tb_m_sales s on s.kode_sales=a.kode_sub_area where kode_area= :kode_area`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_area: params.param1,
    },
  });
};

module.exports = {
  SimpanRayon,
  MasterRayon,
  DetailRayon,
  UpdateRayon,
};
