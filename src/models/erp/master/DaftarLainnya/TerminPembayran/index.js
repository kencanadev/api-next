const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode } = require('../../../global');

const ListTerminPembayaran = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_termin`;
  return dbEnt.query(selectSql);
};

const DetailTerminPembayaran = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_m_termin
where kode_termin=:kode_termin
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_termin: params.param1,
    },
  });
};

const SimpanTerminPembayaran = async (body, dbEnt, t) => {
  try {
    const [terminUcode] = await getSp_GenerateUcode(body.entitas, 'TR');
    const query = `INSERT INTO tb_m_termin (kode_termin, nama_termin, hari, persen, tempo, cod, catatan, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      terminUcode[0]['@pUcode'],
      body.nama_termin,
      body.hari,
      body.persen,
      body.tempo,
      body.cod,
      body.catatan,
      body.userid,
      body.tgl_update,
    ];

    await dbEnt.query(query, {
      replacements: values,
      transaction: t,
    });

    return terminUcode[0]['@pUcode'];
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateTerminPembayaran = async (body, dbEnt, t) => {
  try {
    const query = ` UPDATE tb_m_termin SET nama_termin = ?, hari = ?, persen = ?, tempo = ?, cod = ?, catatan = ?, userid = ?, tgl_update = ? WHERE kode_termin = ?`;
    const values = [
      body.nama_termin,
      body.hari,
      body.persen,
      body.tempo,
      body.cod,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_termin,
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
  ListTerminPembayaran,
  DetailTerminPembayaran,
  SimpanTerminPembayaran,
  UpdateTerminPembayaran,
};
