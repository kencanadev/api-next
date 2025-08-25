const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../../models/erp/global');

const ListDepartement = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `select * from tb_m_dept`;
  selectSql += ` order by no_dept`;

  return dbEnt.query(selectSql);
};

const DetailDepartement = async (ent, param1) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];

  const SqlSelect = `select * from tb_m_dept where kode_dept = :kode_dept`;
  return dbEnt.query(SqlSelect, {
    replacements: {
      kode_dept: param1,
    },
  });
};

const SimpanDepartement = async (body, dbEnt, t) => {
  try {
    const quSave = `INSERT INTO tb_m_dept (kode_dept, no_dept, nama_dept, aktif, personal, catatan, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    const [result] = await getSp_GenerateUcode(body.entitas, 'DP');
    const values = [
      result[0]['@pUcode'],
      body.no_dept,
      body.nama_dept,
      body.aktif,
      body.personal,
      body.catatan,
      body.userid,
      body.tgl_update,
    ];
    await dbEnt.query(quSave, {
      replacements: values,
      transaction: t,
    });
    return {
      kode_dept: result[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateDepartement = async (body, dbEnt, t) => {
  try {
    const quUpdate = `UPDATE tb_m_dept SET kode_dept = ?, no_dept = ?, nama_dept = ?, aktif = ?, personal = ?, catatan = ?, userid = ?, tgl_update = ? WHERE kode_dept = ?`;
    const values = [
      body.kode_dept,
      body.no_dept,
      body.nama_dept,
      body.aktif,
      body.personal,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_dept,
    ];
    await dbEnt.query(quUpdate, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const DeleteDepartement = async (body, dbEnt, t) => {
  try {
    const quDelete = `DELETE FROM tb_m_dept WHERE kode_dept = ?`;
    const values = [body.kode_dept];
    await dbEnt.query(quDelete, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListDepartement,
  DetailDepartement,
  SimpanDepartement,
  UpdateDepartement,
  DeleteDepartement,
};
