const { initializeBranchConnections } = require('../../../../../config/orm');

const buRefreshKursMataUangClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_m_kurs`;
  return dbEnt.query(selectSql);
};
const buEditKursClick = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `SELECT * FROM tb_m_kurs
WHERE kode_mu=:kode_mu
`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_mu: params.param1,
    },
  });
};
const SimpanKursMataUang = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_m_kurs (kode_mu, kurs, kurs_pajak, negara, simbol, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    const values = [body.kode_mu, body.kurs, body.kurs_pajak, body.negara, body.simbol, body.userid, body.tgl_update];

    await dbEnt.query(query, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateKursMataUang = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_kurs SET kode_mu = ?, kurs = ?, kurs_pajak = ?, negara = ?, simbol = ?, userid = ?, tgl_update = ? WHERE kode_mu = ?`;
    const values = [
      body.kode_mu,
      body.kurs,
      body.kurs_pajak,
      body.negara,
      body.simbol,
      body.userid,
      body.tgl_update,
      body.Old_kode_mu,
    ];

    await dbEnt.query(query, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  buRefreshKursMataUangClick,
  buEditKursClick,
  SimpanKursMataUang,
  UpdateKursMataUang,
};
