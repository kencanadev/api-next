const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode, auditOtomatisSequelize } = require('../../../../models/erp/global');
const moment = require('moment');
const ListAkun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select *,
   if(ifnull(tingkat,1)=1,no_akun,
     if(grp='Y',(case tingkat
                 when 2 then concat(space(2),no_akun)
                 when 3 then concat(space(4),no_akun)
                 when 4 then concat(space(6),no_akun)
                 else concat(space(8),no_akun) end),
                (case tingkat
                 when 2 then concat(space(4),no_akun)
                 when 3 then concat(space(6),no_akun)
                 when 4 then concat(space(8),no_akun)
                 else concat(space(10),no_akun) end))) 
   as noakun,
   if(ifnull(tingkat,1)=1,nama_akun,
     if(grp='Y',(case tingkat
                 when 2 then concat(space(2),nama_akun)
                 when 3 then concat(space(4),nama_akun)
                 when 4 then concat(space(6),nama_akun)
                 else concat(space(8),nama_akun) end),
                (case tingkat
                 when 2 then concat(space(4),nama_akun)
                 when 3 then concat(space(6),nama_akun)
                 when 4 then concat(space(8),nama_akun)
                 else concat(space(10),nama_akun) end))) 
   as namaakun,
#   udf_saldogl(m.kode_akun,curdate()) as balance
#   if(header='Y', udf_saldobalance(m.kode_akun), balance_rp) as balance
   0.0000 as balance
from tb_m_akun m WHERE
   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_akun LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`nama_akun LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`subtipe = '${params.param3}'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`aktif LIKE '${params.param4}'`);
  }
  if (params.param5 !== 'all') {
    if (params.param5 === 'G') {
      conditions.push(`(tingkat=1 or header="Y")`);
    }
  }

  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` order by no_akun`;

  return dbEnt.query(selectSql);
};
const LookupAkun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = ` select kode_akun,no_akun,nama_akun,tingkat,tipe from tb_m_akun ${
    params.param1 && ' WHERE ' + params.param1
  } order by nama_akun `;
  return dbEnt.query(selectSql);
};

const SimpanAkun = async (body, dbEnt, t) => {
  let pUcode;
  try {
    const quSave = `INSERT INTO tb_m_akun (kode_akun, no_akun, nama_akun, tipe, subtipe, aktif, header, grp, kode_grp, tingkat, normal, kode_mu, catatan, userid, tgl_update, kas, limit_bkk, jenis) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdate = `UPDATE tb_m_akun SET no_akun = ?, nama_akun = ?, tipe = ?, subtipe = ?, aktif = ?, header = ?, grp = ?, kode_grp = ?, tingkat = ?, normal = ?, kode_mu = ?, catatan = ?, userid = ?, tgl_update = ?, kas = ?, limit_bkk = ?, jenis = ? WHERE kode_akun = ?`;
    if (body.state === 'create') {
      const [result] = await getSp_GenerateUcode(body.entitas, 'AK');
      const values = [
        result[0]['@pUcode'],
        body.no_akun,
        body.nama_akun,
        body.tipe,
        body.subtipe,
        body.aktif,
        body.header,
        body.grp,
        body.kode_grp,
        body.tingkat,
        body.normal,
        body.kode_mu,
        body.catatan,
        body.userid,
        body.tgl_update,
        body.kas,
        body.limit_bkk,
        body.jenis,
      ];
      await dbEnt.query(quSave, {
        replacements: values,
        transaction: t,
      });
      pUcode = result[0]['@pUcode'];
    } else if (body.state === 'update') {
      const values = [
        body.no_akun,
        body.nama_akun,
        body.tipe,
        body.subtipe,
        body.aktif,
        body.header,
        body.grp,
        body.kode_grp,
        body.tingkat,
        body.normal,
        body.kode_mu,
        body.catatan,
        body.userid,
        body.tgl_update,
        body.kas,
        body.limit_bkk,
        body.jenis,
        body.kode_akun,
      ];
      await dbEnt.query(quUpdate, {
        replacements: values,
        transaction: t,
      });
    }

    await dbEnt.query(`call sp_updateheaderakun()`, {
      transaction: t,
    });

    const [resultUcode] = await getSp_GenerateUcode(body.entitas, 'AU');
    const auditValues = {
      dokumen: 'AK',
      no_dokumen: body.no_akun,
      tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
      proses: 'NEW',
      diskripsi: `Update Akun: ${body.no_akun + ' ' + body.nama_akun}`,
      userid: body.userid,
      system_user: '',
      system_ip: '',
      system_mac: '',
    };
    await auditOtomatisSequelize(auditValues, dbEnt, resultUcode[0]['@pUcode'], pUcode ?? body.kode_akun, t);
    return {
      kode_akun: pUcode,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const updateAktifAkun = async (body, dbEnt, t) => {
  try {
    if (body.kode_grp !== null) {
      const [dataRef] = await dbEnt.query(
        `select kode_akun FROM tb_m_akun where aktif = 'Y' and kode_grp = '${body.kode_grp}'`,
      );
      console.log('dataRef', dataRef);
      if (!dataRef.length) {
        await dbEnt.query(`update tb_m_akun set aktif="N" where kode_akun= ?`, {
          replacements: [body.kode_grp],
          transaction: t,
        });
      } else {
        await dbEnt.query(`update tb_m_akun set aktif="Y" where kode_akun= ?`, {
          replacements: [body.kode_grp],
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};
const CekSaldoAkun = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `SELECT udf_saldogl(:kode_akun,NOW()) AS balance`;
  return dbEnt.query(selectSql, {
    replacements: { kode_akun: params.param1 },
  });
};
const HapusAkun = async (body, dbEnt, t) => {
  try {
    const quDelete = `DELETE FROM tb_m_akun WHERE kode_akun = ?;`;
    const quUpdateHeader = `call sp_updateheaderakun();`;
    const values = [body.kode_akun];
    await dbEnt.query(quDelete, {
      replacements: values,
      transaction: t,
    });
    await dbEnt.query(quUpdateHeader, {
      transaction: t,
    });
    const [result] = await getSp_GenerateUcode(body.entitas, 'AU');
    const auditValues = {
      dokumen: 'AK',
      no_dokumen: body.no_akun,
      tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
      proses: 'DELETE',
      diskripsi: `Hapus Akun: ${body.no_akun + ' ' + body.nama_akun}`,
      userid: body.userid,
      system_user: '',
      system_ip: '',
      system_mac: '',
    };
    await auditOtomatisSequelize(auditValues, dbEnt, result[0]['@pUcode'], body.kode_akun, t);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListAkun,
  LookupAkun,
  SimpanAkun,
  CekSaldoAkun,
  HapusAkun,
  updateAktifAkun,
};
