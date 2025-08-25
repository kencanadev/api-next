const { initializeBranchConnections } = require('../../../../../config/orm');

const CheckSJ = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select kode_sj, no_sj from tb_m_sj 
        where tgl_sj between "${params.param2}" and "${params.param3}" 
         and (status="Terbuka" or status="Proses")`;
  return dbEnt.query(selectSql);
};
const CheckLPB = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select kode_lpb, no_lpb from tb_m_lpb 
        where tgl_lpb between "${params.param2}" and "${params.param3}" 
         and (status="Terbuka" or status="Proses")`;
  return dbEnt.query(selectSql);
};
const Proses = async (body, dbEnt, t) => {
  try {
    const query = `
      INSERT INTO tb_saldo_gl (
        kode_akun, periode, saldo_mu, debet_mu, kredit_mu, saldo_rp, debet_rp, kredit_rp
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        saldo_mu = VALUES(saldo_mu),
        debet_mu = VALUES(debet_mu),
        kredit_mu = VALUES(kredit_mu),
        saldo_rp = VALUES(saldo_rp),
        debet_rp = VALUES(debet_rp),
        kredit_rp = VALUES(kredit_rp)
    `;
    for (const item of body.data) {
      const values = [
        item.kode_akun,
        item.periode,
        item.saldo_mu,
        item.debet_mu,
        item.kredit_mu,
        item.saldo_rp,
        item.debet_rp,
        item.kredit_rp,
      ];
      await dbEnt.query(query, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const Akun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select no_akun,nama_akun from tb_m_akun where kode_akun like "${params.param1}"`;
  return dbEnt.query(selectSql);
};
const quSaldo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select *
from tb_saldo_gl
where periode=:periode
order by kode_akun

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: params.param2,
    },
  });
};
const quAkun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select kode_akun,no_akun,nama_akun,tipe 
from tb_m_akun
where
  tipe='Pendapatan' or
  tipe='Pendapatan Lain-Lain' or
  tipe='HPP' or
  tipe='Beban' or
  tipe='Beban Lain-Lain'
order by no_akun`;
  return dbEnt.query(selectSql);
};
module.exports = { CheckSJ, CheckLPB, Proses, Akun, quSaldo, quAkun };
