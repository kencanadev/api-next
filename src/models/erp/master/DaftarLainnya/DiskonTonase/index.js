const { initializeBranchConnections } = require('../../../../../config/orm');

const ListDiskonTonase = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_diskontonase order by jml1`;
  return dbEnt.query(selectSql);
};

const SimpanDiskonTonase = async (body, dbEnt, t) => {
  try {
    const quDelete = `DELETE FROM tb_m_diskontonase`;
    const quData = `INSERT INTO tb_m_diskontonase (jml1, jml2, diskon, userid, tgl_update) VALUES (?, ?, ?, ?, ?)`;

    await dbEnt.query(quDelete);
    for (const data of body.data) {
      const values = [data.jml1, data.jml2, data.diskon, data.userid, data.tgl_update];
      await dbEnt.query(quData, {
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
  ListDiskonTonase,
  SimpanDiskonTonase,
};
