const { initializeBranchConnections, kcnapiConnection } = require('../../../../../config/orm');
const moment = require('moment');
const baseDataKSAADBB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const dbKCNAPI = kcnapiConnection;
  let conditions = [];
  selectSql = `
        SELECT * FROM (

SELECT a.*, udf_saldoakhir(a.valuta, a.account_number) AS balance FROM (
SELECT  MAX(a.id) AS id,
	a.account_number,
	b.account_name,
	b.entitas,
	b.bank_name,
        MAX(a.valuta) AS valuta
       FROM mutasi a
	   LEFT JOIN cabang b ON b.account_number = a.account_number
   WHERE a.valuta <= :valuta AND b.bank_name = 'BCA'
GROUP BY a.account_number
ORDER BY a.valuta
)a

UNION ALL

SELECT a.*, b.balance FROM (
SELECT  MAX(a.id) AS id,
	a.account_number,
	b.account_name,
	b.entitas,
	b.bank_name,
        MAX(a.valuta) AS valuta
       FROM mutasi a
	   LEFT JOIN cabang b ON b.account_number = a.account_number
   WHERE a.valuta <= :valuta AND b.bank_name <> 'BCA'
         AND IFNULL(a.dokumen,'') NOT IN ('AUTO','DEL','CLOSE','BATAL')
GROUP BY a.account_number
ORDER BY a.valuta
) a LEFT JOIN mutasi b ON b.valuta = a.valuta AND b.id = a.id
)a WHERE a.account_name IS NOT NULL AND
   `;
  const [selectBANKQuery] = await dbEnt.query(`select no_rekening from tb_m_akun_bank`);
  let accountBank = [];
  for (const bank of selectBANKQuery) {
    accountBank.push(bank.no_rekening);
  }

  if (accountBank.length) {
    const bankConditions = accountBank.map((value) => {
      return `(a.account_number= '${value}')`;
    });
    conditions.push(`(${bankConditions.join(' OR ')})`);
  } else {
    conditions.push(`(a.account_number= 'XXX')`);
  }

  if (params.param1 !== 'all') {
    conditions.push(`a.valuta <= '${params.param1} 23:59:59'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`a.account_number LIKE '%${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`a.bank_name LIKE '%${params.param3}%'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`a.account_name LIKE '%${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`a.account_number LIKE '%${params.param5}%'`);
  }
  if (params.param6 === 'Y') {
    conditions.push(`a.aktif = "Y"`);
  } else if (params.param6 === 'N') {
    conditions.push(`a.aktif = "N"`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` GROUP BY a.account_number ORDER BY a.valuta`;
  const valuta = `${params.param1} 23:59:59`;
  console.log(selectSql);

  return dbKCNAPI.query(selectSql, {
    replacements: { valuta },
  });
};
const dataFas = async (ent, tgl_akhir, norek) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const setCollation = `SET collation_connection='latin1_general_ci';`;
  const setTglAkhir = `SET @tglakhir = :tglakhir;`;
  selectSql = `

SELECT c.* FROM 
(
SELECT a.kode_akun,a.nama_bank,a.no_rekening,a.nama_rekening ,b.no_akun,b.nama_akun,b.aktif,b.tipe 
     ,ROUND(udf_saldoawalgl(a.kode_akun,@tglakhir),2) AS saldo_akhir
FROM tb_m_akun_bank a
LEFT OUTER JOIN tb_m_akun b ON b.kode_akun=a.kode_akun
) c WHERE c.no_rekening= :no_rekening
   `;
  return await dbEnt
    .query(setCollation)
    .then(() => dbEnt.query(setTglAkhir, { replacements: { tglakhir: `${tgl_akhir} 00:00:00` } }))
    .then(() => dbEnt.query(selectSql, { replacements: { no_rekening: norek } }));
};
module.exports = {
  baseDataKSAADBB,
  dataFas,
};
