const { initializeBranchConnections } = require('../../../../../config/orm');
const { jurnalOtomatisSequlize, auditOtomatisSequelize, getSp_GenerateUcode } = require('../../../global');
const moment = require('moment')
const getPeriode = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select periode from tb_periode ${params.param2 ? params.param2 : 'order by akhir desc limit 1'}
   `;
  return dbEnt.query(selectSql);
};
const quPeriode = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_periode where periode=:periode `;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: params.param2,
    },
  });
};
const quKurs = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select *
from tb_m_kurs
where kode_mu<>(select kode_mu from tb_perusahaan)
order by kode_mu`;
  return dbEnt.query(selectSql);
};
const AKTIVA = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT kode_aktiva FROM tb_m_aktiva 
            WHERE aktif="Y" AND harga_jual=0 
             AND akumulasi_bulan<umur_bulan 
             AND NOT(tgl_beban BETWEEN "${params.param2}" AND "${params.param3}")`;
  return dbEnt.query(selectSql);
};
const quJurnal = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_m_keuangan
where userid = :userid
and dokumen = :dokumen
and tgl_dokumen = :tgl_dokumen`;
  return dbEnt.query(selectSql, {
    replacements: {
      userid: params.param2,
      dokumen: params.param3,
      tgl_dokumen: params.param4,
    },
  });
};
const quList = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  return dbEnt.query(atob(params.q));
};
const ResetNotif = async (body, dbEnt, t) => {
  try {
    const query = `update tb_notif set detik=0,aktif="N" where proses="TUTUP BUKU"`;
    await dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const UpdateCounterNotif = async (body, dbEnt, t) => {
  try {
    const query = `update tb_notif set detik=${body.detik} ${
      body.aktif ? `,aktif=${body.aktif}` : ''
    } where proses="TUTUP BUKU"`;
    await dbEnt.query(query);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};

const quLR = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select * from tb_d_jurnal
where kode_dokumen = :kode_dokumen`;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_dokumen: params.param2,
    },
  });
};
const quSaldo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select *
from tb_saldo_gl
where periode=:periode
order by kode_akun`;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: params.param2,
    },
  });
};
const quSub = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select *
from tb_saldo_subgl
where periode=:periode
order by kode_akun,kode_subledger`;
  return dbEnt.query(selectSql, {
    replacements: {
      periode: params.param2,
    },
  });
};
const SimpanJurnal = async (body, dbEnt, t) => {
  try {
    const queryJurnal = `INSERT INTO tb_m_keuangan (kode_dokumen, dokumen, no_dokumen, tgl_dokumen, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, status, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const queryLR = `INSERT INTO tb_d_jurnal (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, persen, userid) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    for (const jurnal of body.jurnal) {
      const values = [
        jurnal.kode_dokumen,
        jurnal.dokumen,
        jurnal.no_dokumen,
        jurnal.tgl_dokumen,
        jurnal.kurs,
        jurnal.debet_rp,
        jurnal.kredit_rp,
        jurnal.jumlah_rp,
        jurnal.jumlah_mu,
        jurnal.catatan,
        jurnal.status,
        jurnal.userid,
        jurnal.tgl_update,
      ];
      console.log(values);
      await dbEnt.query(queryJurnal, {
        replacements: values,
        transaction: t,
      });
    }
    for (const lr of body.lr) {
      const values = [
        lr.kode_dokumen,
        lr.id_dokumen,
        lr.dokumen,
        lr.tgl_dokumen,
        lr.kode_akun,
        lr.kode_subledger,
        lr.kurs,
        lr.debet_rp,
        lr.kredit_rp,
        lr.jumlah_rp,
        lr.jumlah_mu,
        lr.catatan,
        lr.persen,
        lr.userid,
      ];
      await dbEnt.query(queryLR, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const ExecCmd = async (body, dbEnt, t) => {
  try {
    await dbEnt.query(atob(body.cmd), {
      transaction: t,
    });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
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

const Proses = async (body, dbEnt, t) => {
  try {
    const quSaldo = `INSERT INTO tb_saldo_gl (kode_akun, periode, saldo_mu, debet_mu, kredit_mu, saldo_rp, debet_rp, kredit_rp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    const quSub = `INSERT INTO tb_saldo_subgl (kode_akun, kode_subledger, periode, saldo_mu, debet_mu, kredit_mu, saldo_rp, debet_rp, kredit_rp) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quKurs = `UPDATE tb_m_kurs SET kurs = ?, kurs_pajak = ?, negara = ?, simbol = ?, userid = ?, tgl_update = ? WHERE kode_mu = ?;`;
    const quPeriode = `INSERT INTO tb_periode (periode, awal, akhir, status) VALUES (?, ?, ?, ?)`;
    const quInfo = `UPDATE tb_perusahaan SET periode = ? WHERE kode = ?`;
    if (body.quSaldo) {
      for (const saldo of body.quSaldo) {
        const values = [
          saldo.kode_akun,
          saldo.periode,
          saldo.saldo_mu,
          saldo.debet_mu,
          saldo.kredit_mu,
          saldo.saldo_rp,
          saldo.debet_rp,
          saldo.kredit_rp,
        ];
        await dbEnt.query(quSaldo, {
          replacements: values,
          transaction: t,
        });
      }
    }
    if (body.quSub) {
      for (const sub of body.quSub) {
        const values = [
          sub.kode_akun,
          sub.kode_subledger,
          sub.periode,
          sub.saldo_mu,
          sub.debet_mu,
          sub.kredit_mu,
          sub.saldo_rp,
          sub.debet_rp,
          sub.kredit_rp,
        ];
        await dbEnt.query(quSub, {
          replacements: values,
          transaction: t,
        });
      }
    }
    if (body.quKurs) {
      for (const kurs of body.quKurs) {
        const values = [
          kurs.kurs,
          kurs.kurs_pajak,
          kurs.negara,
          kurs.simbol,
          kurs.userid,
          kurs.tgl_update,
          kurs.kode_mu,
        ];
        await dbEnt.query(quKurs, {
          replacements: values,
          transaction: t,
        });
      }
    }
    if (body.quPeriode) {
      const values = [body.quPeriode.periode, body.quPeriode.awal, body.quPeriode.akhir, body.quPeriode.status];
      await dbEnt.query(quPeriode, {
        replacements: values,
        transaction: t,
      });
    }
    if (body.quInfo) {
      const values = [body.quInfo.periode, body.quInfo.kode];
      await dbEnt.query(quInfo, {
        replacements: values,
        transaction: t,
      });
    }
    // Audit
    const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'AU');
    const auditValues = {
      dokumen: 'SYS',
      no_dokumen: '',
      tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
      proses: 'PROCESS',
      diskripsi: `Tutup Buku Akhir Periode`,
      userid: body.userid,
      system_user: '',
      system_ip: '',
      system_mac: '',
    };
    await auditOtomatisSequelize(auditValues, dbEnt, kode_audit[0]['@pUcode'], '', t);
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
module.exports = {
  getPeriode,
  quKurs,
  ResetNotif,
  UpdateCounterNotif,
  AKTIVA,
  quList,
  quJurnal,
  quLR,
  SimpanJurnal,
  ExecCmd,
  quSaldo,
  quSub,
  quAkun,
  Proses,
  quPeriode,
};
