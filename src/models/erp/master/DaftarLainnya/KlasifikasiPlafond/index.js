const { initializeBranchConnections } = require('../../../../../config/orm');

const ListKlasifikasiPlafond = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_plafond order by kelas`;
  return dbEnt.query(selectSql);
};
const SimpanKlasifikasiPlafond = async (body, dbEnt, t) => {
  try {
    const quDeleteMaster = `DELETE FROM tb_m_plafond`;
    const quMaster = `INSERT INTO tb_m_plafond (kelas, plafond_atas, userid, tgl_update) VALUES (?, ?, ?, ?)`;

    await dbEnt.query(quDeleteMaster);
    for (const item of body.plafond) {
      const values = [item.kelas, item.plafond_atas, item.userid, item.tgl_update];
      await dbEnt.query(quMaster, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListKlasifikasiPlafond,
  SimpanKlasifikasiPlafond,
};
