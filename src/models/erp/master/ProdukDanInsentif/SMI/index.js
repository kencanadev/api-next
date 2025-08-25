const { initializeBranchConnections } = require('../../../../../config/orm');

const quJenis = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_d_insentif_jenis
order by grp,kelompok
   `;
  return dbEnt.query(selectSql);
};
const quNilai = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_d_insentif_nilai
order by produk
   `;
  return dbEnt.query(selectSql);
};
const quReset = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ` SELECT DISTINCT * FROM ( SELECT DISTINCT grp_item AS grp,kel_item AS kustom10,NULL AS produk FROM tb_m_targetdetail UNION ALL SELECT DISTINCT i.grp,i.kustom10,NULL AS produk FROM tb_d_fj d LEFT JOIN tb_m_item i ON i.kode_item=d.kode_item ) a ORDER BY grp,kustom10 `;
  return dbEnt.query(selectSql);
};

const SimpanSMI = async (body, dbEnt, t) => {
  try {
    const quSaveJenis = `INSERT INTO tb_d_insentif_jenis (grp, kelompok, produk, produk2) VALUES (?, ?, ?, ?);`;
    const quDeleteJenis = `DELETE FROM tb_d_insentif_jenis`;
    const quSaveNilai = `INSERT INTO tb_d_insentif_nilai (produk, minimal, persen, minimal3, persen3, minimal4, persen4, minimal5, persen5, persen51) VALUES (?,?,?,?,?,?,?,?,?,?);`;
    const quDeleteNilai = `DELETE FROM tb_d_insentif_nilai`;
    await dbEnt.query(quDeleteJenis, { transaction: t });
    await dbEnt.query(quDeleteNilai, { transaction: t });
    for (const jenis of body.jenis) {
      await dbEnt.query(quSaveJenis, {
        replacements: [jenis.grp, jenis.kelompok, jenis.produk, jenis.produk2],
        transaction: t,
      });
    }
    for (const nilai of body.nilai) {
      await dbEnt.query(quSaveNilai, {
        replacements: [
          nilai.produk,
          nilai.minimal,
          nilai.persen,
          nilai.minimal3,
          nilai.persen3,
          nilai.minimal4,
          nilai.persen4,
          nilai.minimal5,
          nilai.persen5,
          nilai.persen51,
        ],
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
module.exports = {
  quJenis,
  quNilai,
  quReset,
  SimpanSMI,
};
