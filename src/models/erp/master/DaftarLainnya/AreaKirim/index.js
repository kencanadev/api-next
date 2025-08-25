const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../global');

const ListAreaKirim = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_areakirim order by nama_kirim`;

  return dbEnt.query(selectSql);
};
const DetailAreaKirim = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select m.*
from tb_m_areakirim m
where m.kode_kirim=:kode_kirim
`;

  return dbEnt.query(selectSql, {
    replacements: {
      kode_kirim: params.param1,
    },
  });
};

const SimpanAreaKirim = async (body, dbEnt, t) => {
  try {
    const [pUcode] = await getSp_GenerateUcode(body.entitas, 'KI');

    const quArea = `INSERT INTO tb_m_areakirim (kode_kirim, nama_kirim, kirim1, kirim2, kirim3, kirim4, biaya, userid, tgl_update, aktif) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      pUcode[0]['@pUcode'],
      body.nama_kirim,
      body.kirim1,
      body.kirim2,
      body.kirim3,
      body.kirim4,
      body.biaya,
      body.userid,
      body.tgl_update,
      body.aktif,
    ];
    await dbEnt.query(quArea, {
      replacements: values,
      transaction: t,
    });
    return {
      kode_kirim: pUcode[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateAreaKirim = async (body, dbEnt, t) => {
  try {
    const quArea = `UPDATE tb_m_areakirim SET nama_kirim = ?, kirim1 = ?, kirim2 = ?, kirim3 = ?, kirim4 = ?, biaya = ?, userid = ?, tgl_update = ?, aktif = ? WHERE kode_kirim = ?`;
    const values = [
      body.nama_kirim,
      body.kirim1,
      body.kirim2,
      body.kirim3,
      body.kirim4,
      body.biaya,
      body.userid,
      body.tgl_update,
      body.aktif,
      body.kode_kirim,
    ];
    await dbEnt.query(quArea, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListAreaKirim,
  DetailAreaKirim,
  SimpanAreaKirim,
  UpdateAreaKirim,
};
