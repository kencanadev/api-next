const { initializeBranchConnections } = require('../../../../../config/orm');

const ListPengemudi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT * FROM tb_m_pengemudi ORDER BY pengemudi `;
  return dbEnt.query(selectSql);
};
const SimpanPengemudi = async (body, dbEnt, transaction) => {
  try {
    const quDelete = `DELETE FROM tb_m_pengemudi`;
    await dbEnt.query(quDelete, { transaction: transaction });
    const quInsert = `INSERT INTO tb_m_pengemudi (pengemudi, hp_wa, aktif, sopir_kirim, userid, tgl_update, nip) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    for (const pengemudi of body.pengemudi) {
      const values = [
        pengemudi.pengemudi,
        pengemudi.hp_wa,
        pengemudi.aktif,
        pengemudi.sopir_kirim,
        pengemudi.userid,
        pengemudi.tgl_update,
        pengemudi.nip,
      ];
      await dbEnt.query(quInsert, { replacements: values, transaction: transaction });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListPengemudi,
  SimpanPengemudi,
};
