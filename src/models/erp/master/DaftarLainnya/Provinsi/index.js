const { initializeBranchConnections } = require('../../../../../config/orm');

const ListProvinsi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_propinsi
order by nama_propinsi`;
  return dbEnt.query(selectSql);
};
const ListKota = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_kota
order by nama_kota`;
  return dbEnt.query(selectSql);
};

const SimpanProvinsiKota = async (body, dbEnt, t) => {
  try {
    const quMasterDelete = `DELETE FROM tb_m_propinsi `;
    const quDetailDelete = `DELETE FROM tb_m_kota`;
    const quMaster = `INSERT INTO tb_m_propinsi (nama_propinsi) VALUES (?)`;
    const quDetail = `INSERT INTO tb_m_kota (nama_propinsi, nama_kota) VALUES (?,?) `;

    // for (const detail of body.kota) {
      await dbEnt.query(quDetailDelete, {
        transaction: t,
      });
    // }
    // for (const master of body.provinsi) {
      await dbEnt.query(quMasterDelete, {
        transaction: t,
      });
    // }
    for (const master of body.provinsi) {
      await dbEnt.query(quMaster, {
        replacements: [master.nama_propinsi],
        transaction: t,
      });
    }
    for (const detail of body.kota) {
      await dbEnt.query(quDetail, {
        replacements: [detail.nama_propinsi, detail.nama_kota],
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

module.exports = {
  ListProvinsi,
  ListKota,
  SimpanProvinsiKota,
};
