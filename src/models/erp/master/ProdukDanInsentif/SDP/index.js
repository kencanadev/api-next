const { initializeBranchConnections } = require('../../../../../config/orm');

const ListSDP = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select *
from tb_m_denda
order by prioritas,id_line
   `;
  return dbEnt.query(selectSql);
};
const CreateTableDenda = async (body, dbEnt, t) => {
  try {
    let selectSql = `CREATE TABLE IF NOT EXISTS tb_m_denda ( 
    prioritas varchar(1) collate latin1_general_ci NOT NULL default "1" COMMENT "1=Target Jual 2=AROD 3=Stok 4=SNI",
    id_line SMALLINT(6) NOT NULL DEFAULT "0" COMMENT "Line number", 
    operator ENUM("Antara",">","<",">=","<=","=") COLLATE latin1_general_ci DEFAULT "Antara" COMMENT "Operator",
    jml1 DECIMAL(16,4) DEFAULT "0.0000" COMMENT "Pencapaian 1", 
    jml2 DECIMAL(16,4) DEFAULT "0.0000" COMMENT "Pencapaian 2", 
    kpi DECIMAL(16,4) DEFAULT "0.0000" COMMENT "Nilai KPI", 
    persen DECIMAL(16,4) DEFAULT "0.0000" COMMENT "Persen Denda", 
    PRIMARY KEY  (prioritas,id_line) 
  ) ENGINE=INNODB DEFAULT CHARSET=latin1 COLLATE=latin1_general_ci`;
    await dbEnt.query(selectSql, { transaction: t });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const SimpanSDP = async (body, dbEnt, t) => {
  try {
    const quDelete = `DELETE FROM tb_m_denda`;
    const quInsert = `INSERT INTO tb_m_denda (prioritas, id_line, operator, jml1, jml2, kpi, persen) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    await dbEnt.query(quDelete, { transaction: t });
    for (const denda of body.denda) {
      const values = [denda.prioritas, denda.id_line, denda.operator, denda.jml1, denda.jml2, denda.kpi, denda.persen];
      await dbEnt.query(quInsert, { replacements: values, transaction: t });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
module.exports = { ListSDP, CreateTableDenda, SimpanSDP };
