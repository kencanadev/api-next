const { initializeBranchConnections } = require('../../../../../config/orm');

const ListPajak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_pajak`;
  return dbEnt.query(selectSql);
};
const DetailPajak = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select m.*,
   a.no_akun as no_akun_jual,
   b.no_akun as no_akun_beli
from tb_m_pajak m
left outer join tb_m_akun a on a.kode_akun=m.kode_akun_pajakjual
left outer join tb_m_akun b on b.kode_akun=m.kode_akun_pajakbeli
where m.kode_pajak=:kode_pajak`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_pajak: params.param1,
    },
  });
};
const SimpanPajak = async (body, dbEnt, t) => {
  try {
    const query = `INSERT INTO tb_m_pajak (kode_pajak, nama_pajak, nilai, catatan, kode_akun_pajakjual, kode_akun_pajakbeli, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const values = [
      body.kode_pajak,
      body.nama_pajak,
      body.nilai,
      body.catatan,
      body.kode_akun_pajakjual,
      body.kode_akun_pajakbeli,
      body.userid,
      body.tgl_update,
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
const UpdatePajak = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_pajak SET kode_pajak = ?, nama_pajak = ?, nilai = ?, catatan = ?, kode_akun_pajakjual = ?, kode_akun_pajakbeli = ?, userid = ?, tgl_update = ? WHERE kode_pajak = ?`;
    const values = [
      body.kode_pajak,
      body.nama_pajak,
      body.nilai,
      body.catatan,
      body.kode_akun_pajakjual,
      body.kode_akun_pajakbeli,
      body.userid,
      body.tgl_update,
      body.Old_kode_pajak,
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
  ListPajak,
  DetailPajak,
  SimpanPajak,
  UpdatePajak,
};
