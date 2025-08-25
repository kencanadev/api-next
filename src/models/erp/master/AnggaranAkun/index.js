const { initializeBranchConnections } = require('../../../../config/orm');

const getTahun = async (ent, params) => {
  console.log('ent', ent);
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select a.*,b.no_akun,b.nama_akun from tb_m_akun_budget a left outer join tb_m_akun b on b.kode_akun = a.kode_akun`;
  if (params.param2) {
    selectSql += ` where tahun LIKE '${params.param2}'`;
  }
  selectSql += ` order by no_akun`;
  return dbEnt.query(selectSql);
};
const ProsesData = async (body, dbEnt, t) => {
  try {
    const quSave = `INSERT INTO tb_m_akun_budget (tahun, kode_akun, budget1, budget2, budget3, budget4, budget5, budget6, budget7, budget8, budget9, budget10, budget11, budget12, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quEdit = `UPDATE tb_m_akun_budget SET tahun = ?, kode_akun = ?, budget1 = ?, budget2 = ?, budget3 = ?, budget4 = ?, budget5 = ?, budget6 = ?, budget7 = ?, budget8 = ?, budget9 = ?, budget10 = ?, budget11 = ?, budget12 = ?, userid = ?, tgl_update = ? WHERE tahun = ? AND kode_akun = ?`;
    const quDelete = `DELETE FROM tb_m_akun_budget WHERE tahun = ? AND kode_akun = ?`;

    for (const item of body.data) {
      if (item.state === 'NEW') {
        const values = [
          item.tahun,
          item.kode_akun,
          item.budget1,
          item.budget2,
          item.budget3,
          item.budget4,
          item.budget5,
          item.budget6,
          item.budget7,
          item.budget8,
          item.budget9,
          item.budget10,
          item.budget11,
          item.budget12,
          item.userid,
          item.tgl_update,
        ];
        await dbEnt.query(quSave, {
          replacements: values,
          transaction: t,
        });
      } else if (item.state === 'EDIT') {
        const values = [
          item.tahun,
          item.kode_akun,
          item.budget1,
          item.budget2,
          item.budget3,
          item.budget4,
          item.budget5,
          item.budget6,
          item.budget7,
          item.budget8,
          item.budget9,
          item.budget10,
          item.budget11,
          item.budget12,
          item.userid,
          item.tgl_update,
          item.Old_tahun ?? item.tahun,
          item.Old_kode_akun ?? item.kode_akun,
        ];
        await dbEnt.query(quEdit, {
          replacements: values,
          transaction: t,
        });
      } else if (item.state === 'DELETE') {
        const values = [item.tahun, item.kode_akun];
        await dbEnt.query(quDelete, {
          replacements: values,
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  getTahun,
  ProsesData,
};
