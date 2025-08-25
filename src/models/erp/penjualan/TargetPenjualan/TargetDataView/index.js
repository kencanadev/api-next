const { initializeBranchConnections } = require("../../../../../config/orm");

const ListTargetDataViewPenjualan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = ` SELECT m.*, 'N' AS h1, 'N' AS h2, 'N' AS h3, 'N' AS h4, 'N' AS h5, 'N' AS h6, 'N' AS h7, 'N' AS h8, 'N' AS h9, 'N' AS h10, 'N' AS h11, 'N' AS h12 FROM tb_m_targetjual m LEFT JOIN tb_m_kategori k ON k.kategori=m.kategori where tahun= :tahun ORDER BY m.prioritas,m.margin DESC,m.kategori,m.kelompok `;
  return dbEnt.query(selectSql, {
    replacements: {
      tahun: params.param1,
    },
  });
};

module.exports = {
  ListTargetDataViewPenjualan,
};