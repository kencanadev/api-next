const { initializeBranchConnections } = require('../../../../../config/orm');

const quSet = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT * FROM tb_m_tarif_insentif ORDER BY jabatan, id `;
  return dbEnt.query(selectSql);
};
const quParam1 = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_tarif_insentif where jabatan= :jabatan and id= :id order by jabatan,id`;
  return dbEnt.query(selectSql, {
    replacements: {
      jabatan: params.param2,
      id: params.param3,
    },
  });
};

const SimpanSPI = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_tarif_insentif SET jabatan = ?, id = ?, ket = ?, val1 = ?, r1 = ?, r2 = ?, r3 = ?, r4 = ?, r5 = ?, userid = ?, tgl_update = ? WHERE jabatan = ? AND id = ?`;
    for (const ins of body.insentif) {
      const values = [
        ins.jabatan,
        ins.id,
        ins.ket,
        ins.val1,
        ins.r1,
        ins.r2,
        ins.r3,
        ins.r4,
        ins.r5,
        ins.userid,
        ins.tgl_update,
        ins.jabatan,
        ins.id,
      ];
      await dbEnt.query(query, {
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
  quSet,
  quParam1,
  SimpanSPI,
};
