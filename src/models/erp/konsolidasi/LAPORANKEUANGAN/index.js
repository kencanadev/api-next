const { initializeBranchConnections, fasdbsConnection } = require('../../../../config/orm');
const queryLapKeuangan = () => {
  const quLR = `select * from tb_lap_labarugi WHERE tgl_lap BETWEEN :tgl_awal AND :tgl_akhir `;
  const quNeraca = `select * from tb_lap_neraca WHERE tgl_lap BETWEEN :tgl_awal AND :tgl_akhir`;
  return {
    quLR,
    quNeraca,
  };
};
const ListDataAutoGenerate = async (ent, params) => {
  let selectSql;
  if (params.param1 === 'AGN') {
    selectSql = queryLapKeuangan().quNeraca;
  } else if (params.param1 === 'AGLR') {
    selectSql = queryLapKeuangan().quLR;
  }
  return fasdbsConnection.query(selectSql, {
    replacements: {
      tgl_awal: params.param2 + ' 00:00:00',
      tgl_akhir: params.param2 + ' 23:59:59',
    },
  });
};

module.exports = {
  ListDataAutoGenerate,
};
