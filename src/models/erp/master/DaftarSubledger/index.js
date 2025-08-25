const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode, auditOtomatisSequelize } = require('../../../../models/erp/global/index');
const moment = require('moment');
const ListAkunSubledger = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select m.*,
    a.no_akun,a.nama_akun,a.normal,
    concat(a.no_akun,' - ',a.nama_akun) as namaakun,
#    udf_saldobalancesubledger(m.kode_akun,m.kode_subledger,curdate()) as balance
    0.0000 as balance
from tb_m_subledger m
left outer join tb_m_akun a on a.kode_akun=m.kode_akun
   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_subledger LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`nama_subledger LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`m.kode_akun = '${params.param3}'`);
  }
  if (params.param4 !== 'all') {
    conditions.push(`m.aktif LIKE '${params.param4}'`);
  }

  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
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

  let selectSql = `
        select kode_akun,no_akun,nama_akun,tingkat,tipe
from tb_m_akun
where tipe<>'Kas' and tipe<>'Hutang' and tipe<>'Piutang'
     and tipe<>'Ekuitas'
  and aktif='Y' and header='N'
order by nama_akun
   `;
  return dbEnt.query(selectSql);
};
const DetailSubledger = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_m_subledger
where kode_subledger = :kode_subledger
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_subledger: params.param1,
    },
  });
};

const ListCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `select 
 IF(a.kelas = 'N','NOO',IF(a.kelas = 'G','BlackList-G',
 IF(a.kelas = 'M','Batal NOO',
 IF(a.kelas = 'L','Tidak Digarap',
 IF(a.aktif = 'Y','Aktif','Non Aktif'))))) AS status_warna,
       a.kode_cust,
       a.kode_relasi,  
       a.kode_mu,
       a.no_cust,
       a.kode_termin,
       a.harga_def,
       a.diskon_def,
       a.kode_pajak,
   CAST( 
   CONCAT(
   TRIM(IFNULL(a.alamat_kirim1,'')),
   IF(IFNULL(a.alamat_kirim1,'')='','',CHAR(13)),
   TRIM(IFNULL(a.alamat_kirim2,'')),
   IF(IFNULL(a.alamat_kirim2,'')='','',CHAR(13)),
   IF(IFNULL(a.kecamatan_kirim,'')='','',CONCAT('KEC.',TRIM(IFNULL(a.kecamatan_kirim,'')))), 
   IF(IFNULL(a.kelurahan_kirim,'')='','',CONCAT(IF(IFNULL(a.kecamatan_kirim,'')='','',' '),'KEL.',TRIM(IFNULL(a.kelurahan_kirim,'')))),
   IF(IFNULL(a.kecamatan_kirim,'')='' AND IFNULL(a.kelurahan_kirim,'')='','',CHAR(13)), 
   IF(IFNULL(a.kota_kirim,'')='','',TRIM(IFNULL(a.kota_kirim,''))), 
   IF(IFNULL(a.propinsi_kirim,'')='','',CONCAT(IF(IFNULL(a.kota_kirim,'')='','',', '),TRIM(IFNULL(a.propinsi_kirim,'')))), 
   IF(IFNULL(a.negara_kirim,'')='','',CONCAT(IF(IFNULL(a.propinsi_kirim,'')='','',', '),TRIM(IFNULL(a.negara_kirim,'')))),
   IF(IFNULL(a.kodepos_kirim,'')='' OR IFNULL(a.kodepos_kirim,'')='-','',CONCAT(CHAR(13),'KODEPOS ',TRIM(IFNULL(a.kodepos_kirim,''))))
   ) AS BINARY) AS alamat_kirim1,
       a.catatan,
       a.aktif,
       a.tipe, a.kelas,
       a.kode_akun_piutang,
       ak.nama_akun nama_akun_piutang,
       ak.no_akun no_akun_piutang,
       concat(no_cust, '-', nama_relasi) as subledger,
       b.nama_relasi,
       b.alamat,
       c.nama_termin,
       c.hari,
       c.persen,
       c.tempo,
       c.cod,
       d.kurs,
       d.kurs_pajak,
       e.nilai as nilai_pajak,
       f.kode_sales,f.no_sales,f.nama_sales, f.hp2 as wa_sales,
       a.tipe,a.kode_akun_beban,a.beban_dikirim,a.beban_diambil,
       s.kode_sales as kode_salesman,s.no_sales as no_salesman,s.nama_sales as nama_salesman, s.hp2 as wa_salesman,
       a.tgl_sales,a.kode_sales_lama, t.nama_sales as nama_sales_lama
from tb_m_cust a
     left join tb_m_relasi b on b.kode_relasi = a.kode_relasi
     left join tb_m_termin c on c.kode_termin = a.kode_termin
     left join tb_m_kurs d on d.kode_mu = a.kode_mu
     left join tb_m_pajak e on e.kode_pajak = a.kode_pajak
     left join tb_m_area ar on ar.kode_area = a.kode_area
     left join tb_m_sales f on f.kode_sales = ar.kode_sales
     left join tb_m_sales s on s.kode_sales = a.kode_sales
     left join tb_m_sales t on t.kode_sales = a.kode_sales_lama
     left join tb_m_akun ak on ak.kode_akun = a.kode_akun_piutang

   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_cust LIKE "${params.param1}%"`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`nama_relasi LIKE "${params.param2}%"`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`f.kode_sales LIKE "${params.param3}%"`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` ORDER BY nama_relasi LIMIT 25`;
  return dbEnt.query(selectSql);
};

const ListSalesman = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT kode_sales,no_sales,nama_sales,aktif,nama_om,nama_spv,jabatan, 
          CONCAT("[", no_sales, "]  ", nama_sales) AS salesman, hp2 AS wa_sales 
        FROM tb_m_sales 
        WHERE jabatan = "Salesman"
   `;
  return dbEnt.query(selectSql);
};

const SimpanSubledger = async (body, dbEnt, t) => {
  try {
    const quSimpan = `INSERT INTO tb_m_subledger (kode_subledger, kode_akun, no_subledger, nama_subledger, aktif, catatan, userid, tgl_update, kode_relasi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quUpdate = `UPDATE tb_m_subledger SET kode_akun = ?, no_subledger = ?, nama_subledger = ?, aktif = ?, catatan = ?, userid = ?, tgl_update = ?, kode_relasi = ? WHERE kode_subledger = ? AND kode_akun = ?`;
    if (body.type === 'insert') {
      const [pUcode] = await getSp_GenerateUcode(body.entitas, 'SS');
      const [pUcodeAu] = await getSp_GenerateUcode(body.entitas, 'AU');
      const value = [
        pUcode[0]['@pUcode'],
        body.kode_akun,
        body.no_subledger,
        body.nama_subledger,
        body.aktif,
        body.catatan,
        body.userid,
        body.tgl_update,
        body.kode_relasi,
      ];
      await dbEnt.query(quSimpan, {
        replacements: value,
        transaction: t,
      });
      const bodyAudit = {
        dokumen: 'SS',
        no_dokumen: body.no_subledger,
        tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
        proses: 'NEW',
        diskripsi: 'Update Subledger: ' + body.no_subledger + ' ' + body.nama_subledger,
        userid: body.userid,
        system_user: '',
        system_ip: '',
        system_mac: '',
      };
      await auditOtomatisSequelize(bodyAudit, dbEnt, pUcodeAu[0]['@pUcode'], pUcode[0]['@pUcode'], t);
      return {
        kode_subledger: pUcode[0]['@pUcode'],
      };
    } else {
      const [pUcodeAu] = await getSp_GenerateUcode(body.entitas, 'AU');

      const value = [
        body.kode_akun,
        body.no_subledger,
        body.nama_subledger,
        body.aktif,
        body.catatan,
        body.userid,
        body.tgl_update,
        body.kode_relasi,
        body.kode_subledger,
        body.kode_akun,
      ];
      console.log(value);
      await dbEnt.query(quUpdate, {
        replacements: value,
        transaction: t,
      });
      const bodyAudit = {
        dokumen: 'SS',
        no_dokumen: body.no_subledger,
        tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
        proses: 'UPDATE',
        diskripsi: 'Update Subledger: ' + body.no_subledger + ' ' + body.nama_subledger,
        userid: body.userid,
        system_user: '',
        system_ip: '',
        system_mac: '',
      };
      await auditOtomatisSequelize(bodyAudit, dbEnt, pUcodeAu[0]['@pUcode'], body.kode_subledger, t);
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const HapusSubledger = async (body, dbEnt, t) => {
  try {
    await dbEnt.query(`delete from tb_saldo_subgl where kode_akun = ? and kode_subledger = ?`, {
      replacements: [body.kode_akun, body.kode_subledger],
      transaction: t,
    });
    await dbEnt.query(`delete from tb_m_subledger where kode_subledger = ?`, {
      replacements: [body.kode_subledger],
      transaction: t,
    });
    const [pUcodeAu] = await getSp_GenerateUcode(body.entitas, 'AU');
    const bodyAudit = {
      dokumen: 'SS',
      no_dokumen: body.no_subledger,
      tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
      proses: 'DELETE',
      diskripsi: 'Hapus Subledger: ' + body.no_subledger + ' ' + body.nama_subledger,
      userid: body.userid,
      system_user: '',
      system_ip: '',
      system_mac: '',
    };
    await auditOtomatisSequelize(bodyAudit, dbEnt, pUcodeAu[0]['@pUcode'], body.kode_subledger, t);
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListAkunSubledger,
  LookupAkun,
  DetailSubledger,
  ListCustomer,
  ListSalesman,
  SimpanSubledger,
  HapusSubledger,
};
