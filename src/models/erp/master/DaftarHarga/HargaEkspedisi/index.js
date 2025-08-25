const { initializeBranchConnections } = require('../../../../../config/orm');

const HargaEkspedisi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query('select * from tb_m_harga_eks');
};

const SimpanHargaEkspedisi = async (body, dbEnt, t) => {
  try {
    const quDelete = `DELETE FROM tb_m_harga_eks`;
    const quInsert = `INSERT INTO tb_m_harga_eks (ekspedisi, jenis_mobil, nama_jarak, jenis_kirim, harga, harga_tambahan, userid, tgl_update, max_tonase , min_tonase) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ? , ?)`;
    await dbEnt.query(quDelete, {
      transaction: t,
    });
    for (const ekspedisi of body.ekspedisi) {
      const valueEkspedisi = [
        ekspedisi.ekspedisi,
        ekspedisi.jenis_mobil,
        ekspedisi.nama_jarak,
        ekspedisi.jenis_kirim,
        ekspedisi.harga,
        ekspedisi.harga_tambahan,
        ekspedisi.userid,
        ekspedisi.tgl_update,
        ekspedisi.max_tonase,
        ekspedisi.min_tonase,
      ];
      await dbEnt.query(quInsert, {
        replacements: valueEkspedisi,
        transaction: t,
      });
    }
    // throw new Error('MANTAP');
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};

module.exports = { HargaEkspedisi, SimpanHargaEkspedisi };
