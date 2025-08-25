const { initializeBranchConnections } = require('../../../../../config/orm');

const ListKecamatan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_kecamatan order by nama_kecamatan `;
  return dbEnt.query(selectSql);
};
const ListKelurahan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_kelurahan order by nama_kelurahan `;
  return dbEnt.query(selectSql);
};
const SimpanKecamatanKelurahan = async (body, dbEnt, t) => {
  try {
    const quDeleteDetail = `DELETE FROM tb_m_kelurahan`;
    const quDeleteMaster = `DELETE FROM tb_m_kecamatan`;
    const quMaster = `INSERT INTO tb_m_kecamatan (nama_kecamatan) VALUES (?)`;
    const quDetail = `INSERT INTO tb_m_kelurahan (nama_kecamatan, nama_kelurahan, nama_kodepos) VALUES (?, ?, ?) `;
    await dbEnt.query(quDeleteDetail, { transaction: t });
    await dbEnt.query(quDeleteMaster, { transaction: t });
    for (const Master of body.Kecamatan) {
      await dbEnt.query(quMaster, {
        replacements: [Master.nama_kecamatan],
        transaction: t,
      });
    }
    for (const Detail of body.Kelurahan) {
      await dbEnt.query(quDetail, {
        replacements: [Detail.nama_kecamatan, Detail.nama_kelurahan, Detail.nama_kodepos],
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const CheckKecamatanKelurahan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ``;
  if (params.param1 === 'KECAMATAN') {
    selectSql = `select kode_relasi from tb_m_relasi where kecamatan = ?`;
  } else if (params.param1 === 'KELURAHAN') {
    selectSql = `select kode_relasi from tb_m_relasi where kelurahan = ?`;
  }
  return dbEnt.query(selectSql, {
    replacements: [params.param2],
  });
};
module.exports = {
  ListKecamatan,
  ListKelurahan,
  SimpanKecamatanKelurahan,
  CheckKecamatanKelurahan,
};
