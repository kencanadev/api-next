const { initializeBranchConnections } = require('../../../../../config/orm');
const moment = require('moment');
const { firstDayInPeriod, getDayOfWeek } = require('../../../../../lib');
const { getSp_GenerateUcode } = require('../../../../../models/erp/global/index');
const RKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
      select m.*,
       s.no_sales,s.nama_sales,
       concat('[', s.no_sales, ']  ',s.nama_sales) as salesman,  
       cast(
       case m.bulan
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bln,
       if(d.kode_hks is null,'Tidak','Ya') as hasil
from tb_msp_rks m
left outer join tb_msp_hks d on d.kode_rks=m.kode_rks
left outer join tb_m_sales s on s.kode_sales=m.kode_sales  
   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_rks like LIKE "${params.param1}%"`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_rks between "${params.param2}"`);
    if (params.param3 !== 'all') {
      conditions.push(`"${params.param3} 23:59:59"`);
    } else {
      conditions.push(`"${moment().endOf('month').format('YYYY-MM-DD')} 23:59:59"`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`m.kode_sales = "${params.param4}"`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`tahun LIKE "${params.param5}%"`);
  }
  if (params.param6 !== 'all') {
    conditions.push(
      `bulan IN (${params.param6
        .split(';')
        .map((item) => `${item}`)
        .join(',')})`,
    );
  }
  if (params.param7 !== 'all') {
    if (params.param7 === 'Y') {
      conditions.push(`d.kode_hks is not null`);
    } else if (params.param7 === 'N') {
      conditions.push(`d.kode_hks is null`);
    }
  }
  if (conditions.length > 0) {
    selectSql += ' where ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by tahun Limit 0,25`;
  return dbEnt.query(selectSql);
};

const DetailRKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const quMaster = `select m.*,
       concat('[', s.no_sales, ']  ',s.nama_sales) as salesman,
       concat('No. HKS : ', d.no_hks) as pakai
from tb_msp_rks m
left outer join tb_msp_hks d on d.kode_rks=m.kode_rks
left outer join tb_m_sales s on s.kode_sales=m.kode_sales
where m.kode_rks = :kode_rks`;
  const quTanggal = `select 
  cast(null as char(1)) as id,
  cast(null as char(10)) as hari,
  cast(null as date) as tanggal,
  cast(null as char(1)) as libur,
  cast(null as char(75)) as keterangan
`;
  const quLibur = `select * from tb_m_libur where DATE_FORMAT(tgl_libur,'%Y%m') = :th_bl`;
  const quDetail = `select #m.*,
  m.kode_rks,
  m.tanggal,
  c.no_cust,
  m.kode_cust,
  m.rowid,
  m.rencana,
  m.kunjung,
  m.baru,
  m.ket,
  m.ket1,
  m.ket2,
  m.filegambar,
  m.validasi,
  m.tgl_validasi,
  m.app1,
  m.tgl_app1,
  m.app2,
  m.tgl_app2,
  m.latitude,
  m.longitude,
  m.radius,
  m.jarak,
  m.tgl_masuk,
  m.app3,
  m.tgl_app3,
  m.app4,
  m.tgl_app4,
  m.ket_jarak,
  m.cust_offline,
  IF(IFNULL(m.jam_masuk,'23:59:59')='00:00:00',NULL,m.jam_masuk) AS jam_masuk,
  IF(IFNULL(m.jam_keluar,'23:59:59')='00:00:00',NULL,m.jam_keluar) AS jam_keluar,
  m.latitude_jam_masuk,
  m.longitude_jam_masuk,
  m.filegambar_jam_masuk,
  m.lama_kunjungan,
  r.nama_relasi, r.alamat,
  day(m.tanggal) as hari
from tb_dsp_rks m
left outer join tb_m_cust c on c.kode_cust=m.kode_cust
left outer join tb_m_relasi r on r.kode_relasi=c.kode_relasi
where m.kode_rks= :kode_rks and m.rencana='Y' 
order by m.tanggal,m.rowid`;
  const quLihat = `select
  cast(null as date) as tanggal,
  cast(null as char(12)) as kode_cust`;
  const quCopy = `select 
  cast(null as date) as tanggal,
  cast(null as char(12)) as kode_cust,
  cast(null as char(300)) as ket,
  cast(null as char(40)) as nama_relasi,
  cast(null as char(50)) as alamat
`;
  const [master] = await dbEnt.query(quMaster, {
    replacements: {
      kode_rks: params.param1,
    },
  });
  const [tanggal] = await dbEnt.query(quTanggal);
  const [libur] = await dbEnt.query(quLibur, {
    replacements: {
      th_bl: params.param2,
    },
  });
  const [detail] = await dbEnt.query(quDetail, {
    replacements: {
      kode_rks: params.param1,
    },
  });
  const [lihat] = await dbEnt.query(quLihat);
  const [copy] = await dbEnt.query(quCopy);
  return {
    master: master[0],
    tanggal: tanggal,
    libur: libur,
    detail: detail,
    lihat: lihat[0],
    copy: copy[0],
  };
};

const ListCustomer = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select 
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
  conditions.push(`a.rks = 'Y'`);
  if (params.param1 !== 'all') {
    conditions.push(`a.kode_sales LIKE "${params.param1}%"`);
  }
  if (params.param2 !== 'all') {
    const custParams = params.param2.split(';');
    conditions.push(`kode_cust NOT IN (${custParams.map((item) => `'${item}'`).join(',')})`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY b.nama_relasi`;
  return dbEnt.query(selectSql);
};

const SimpanRKS = async (body, dbEnt, t) => {
  try {
    const [pUcodeRKS] = await getSp_GenerateUcode(body.entitas, 'RK');
    const quMaster = `INSERT INTO tb_msp_rks (kode_rks, no_rks, tgl_rks, kode_sales, tahun, bulan, catatan, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quDetail = `INSERT INTO tb_dsp_rks ( kode_rks, tanggal, kode_cust, rowid, rencana, kunjung, baru, ket, ket1, ket2, filegambar, filegambar_identifikasi, validasi, tgl_validasi, app1, tgl_app1, app2, tgl_app2, latitude, longitude, radius, jarak, tgl_masuk, app3, tgl_app3, app4, tgl_app4, tolak_app1_lat, tgl_tolak_app1_lat, ket_tolak1, tolak_app2_lat, tgl_tolak_app2_lat, ket_tolak2, ket_jarak, cust_offline, jam_masuk, jam_keluar, latitude_jam_masuk, longitude_jam_masuk, filegambar_jam_masuk, lama_kunjungan, koreksisebelum, identifikasi, keterangan, koreksi, ket_jarak_jam_masuk, jarak_jam_masuk, tgl_koreksi, tgl_upd_koreksi) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    const valueMaster = [
      pUcodeRKS[0]['@pUcode'],
      body.no_rks,
      body.tgl_rks,
      body.kode_sales,
      body.tahun,
      body.bulan,
      body.catatan,
      body.userid,
      body.tgl_update,
    ];
    console.log('valueMaster', valueMaster);
    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    for (const detail of body.detail) {
      const values = [
        pUcodeRKS[0]['@pUcode'],
        detail.tanggal,
        detail.kode_cust,
        detail.rowid,
        detail.rencana,
        detail.kunjung,
        detail.baru,
        detail.ket,
        detail.ket1,
        detail.ket2,
        detail.filegambar,
        detail.filegambar_identifikasi,
        detail.validasi,
        detail.tgl_validasi,
        detail.app1,
        detail.tgl_app1,
        detail.app2,
        detail.tgl_app2,
        detail.latitude,
        detail.longitude,
        detail.radius,
        detail.jarak,
        detail.tgl_masuk,
        detail.app3,
        detail.tgl_app3,
        detail.app4,
        detail.tgl_app4,
        detail.tolak_app1_lat,
        detail.tgl_tolak_app1_lat,
        detail.ket_tolak1,
        detail.tolak_app2_lat,
        detail.tgl_tolak_app2_lat,
        detail.ket_tolak2,
        detail.ket_jarak,
        detail.cust_offline,
        detail.jam_masuk,
        detail.jam_keluar,
        detail.latitude_jam_masuk,
        detail.longitude_jam_masuk,
        detail.filegambar_jam_masuk,
        detail.lama_kunjungan,
        detail.koreksisebelum,
        detail.identifikasi,
        detail.keterangan,
        detail.koreksi,
        detail.ket_jarak_jam_masuk,
        detail.jarak_jam_masuk,
        detail.tgl_koreksi,
        detail.tgl_upd_koreksi,
      ];
      await dbEnt.query(quDetail, {
        replacements: values,
        transaction: t,
      });
    }
    return {
      kode_rks: pUcodeRKS[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateRKS = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_msp_rks SET no_rks = ?, tgl_rks = ?, kode_sales = ?, tahun = ?, bulan = ?, catatan = ?, userid = ?, tgl_update = ? WHERE kode_rks = ?`;
    const quDetail = `INSERT INTO tb_dsp_rks ( kode_rks, tanggal, kode_cust, rowid, rencana, kunjung, baru, ket, ket1, ket2, filegambar, filegambar_identifikasi, validasi, tgl_validasi, app1, tgl_app1, app2, tgl_app2, latitude, longitude, radius, jarak, tgl_masuk, app3, tgl_app3, app4, tgl_app4, tolak_app1_lat, tgl_tolak_app1_lat, ket_tolak1, tolak_app2_lat, tgl_tolak_app2_lat, ket_tolak2, ket_jarak, cust_offline, jam_masuk, jam_keluar, latitude_jam_masuk, longitude_jam_masuk, filegambar_jam_masuk, lama_kunjungan, koreksisebelum, identifikasi, keterangan, koreksi, ket_jarak_jam_masuk, jarak_jam_masuk, tgl_koreksi, tgl_upd_koreksi) VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    const quDetailDelete = `DELETE FROM tb_dsp_rks WHERE kode_rks = ? `;
    const valueMaster = [
      body.no_rks,
      body.tgl_rks,
      body.kode_sales,
      body.tahun,
      body.bulan,
      body.catatan,
      body.userid,
      body.tgl_update,
      body.kode_rks,
    ];
    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });
    for (const detail of body.detail) {
      // if (detail.isDelete) {
      await dbEnt.query(quDetailDelete, {
        replacements: [body.kode_rks],
        transaction: t,
      });
      // }
    }
    for (const detail of body.detail) {
      const values = [
        body.kode_rks,
        detail.tanggal,
        detail.kode_cust,
        detail.rowid,
        detail.rencana,
        detail.kunjung,
        detail.baru,
        detail.ket,
        detail.ket1,
        detail.ket2,
        detail.filegambar,
        detail.filegambar_identifikasi,
        detail.validasi,
        detail.tgl_validasi,
        detail.app1,
        detail.tgl_app1,
        detail.app2,
        detail.tgl_app2,
        detail.latitude,
        detail.longitude,
        detail.radius,
        detail.jarak,
        detail.tgl_masuk,
        detail.app3,
        detail.tgl_app3,
        detail.app4,
        detail.tgl_app4,
        detail.tolak_app1_lat,
        detail.tgl_tolak_app1_lat,
        detail.ket_tolak1,
        detail.tolak_app2_lat,
        detail.tgl_tolak_app2_lat,
        detail.ket_tolak2,
        detail.ket_jarak,
        detail.cust_offline,
        detail.jam_masuk,
        detail.jam_keluar,
        detail.latitude_jam_masuk,
        detail.longitude_jam_masuk,
        detail.filegambar_jam_masuk,
        detail.lama_kunjungan,
        detail.koreksisebelum,
        detail.identifikasi,
        detail.keterangan,
        detail.koreksi,
        detail.ket_jarak_jam_masuk,
        detail.jarak_jam_masuk,
        detail.tgl_koreksi,
        detail.tgl_upd_koreksi,
      ];
      await dbEnt.query(quDetail, {
        replacements: values,
        transaction: t,
      });
    }
    return {
      kode_rks: pUcodeRKS[0]['@pUcode'],
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ListCopyRKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  if (params.param1 === 'LIST') {
    const quMaster = `SELECT
  a.kode_rks, a.no_rks, a.tgl_rks, a.tahun, a.bulan,
  CAST(case a.bulan
         when 1 then 'Januari'
         when 2 then 'Pebruari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'Nopember'
         when 12 then 'Desember'
       end as char(10)) nama_bln,
     b.nama_sales, b.jabatan, b.kode_sales,
     concat('[', b.no_sales, ']  ',b.nama_sales) as salesman,
     b.kode_kry,b.nip
FROM
  tb_msp_rks a
LEFT OUTER JOIN
  tb_m_sales b on b.kode_sales = a.kode_sales
WHERE a.kode_rks <> :kode_rks
ORDER BY a.tahun DESC, CAST(a.bulan AS UNSIGNED) DESC, nama_sales`;
    const [master] = await dbEnt.query(quMaster, {
      replacements: {
        kode_rks: params.param1,
      },
    });
    return master;
  } else if (params.param1 === 'GETTANGGAL') {
    const [supportData] = await dbEnt.query(
      ` select m.*, k.tahun, k.bulan, r.nama_relasi, r.alamat 
               from tb_dsp_rks m  
               left outer join tb_msp_rks k on k.kode_rks=m.kode_rks 
               left outer join tb_m_cust c on c.kode_cust=m.kode_cust 
               left outer join tb_m_relasi r on r.kode_relasi=c.kode_relasi 
               where m.kode_rks= :kode_rks and m.rencana="Y" 
                and c.kelas<>"G" 
               order by m.tanggal,m.rowid`,
      {
        replacements: {
          kode_rks: params.param2,
        },
      },
    );
    return supportData;
  }
};
const ReportRKS = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        SELECT a.*, b.nama_sales, b.no_sales, #c.lokasi, 
       concat('[', b.no_sales, ']  ',b.nama_sales) as salesman, 
       a.tahun, a.bulan, 
       cast(
       case a.bulan
         when 1 then 'Januari'
         when 2 then 'Februari'
         when 3 then 'Maret'
         when 4 then 'April'
         when 5 then 'Mei'
         when 6 then 'Juni'
         when 7 then 'Juli'
         when 8 then 'Agustus'
         when 9 then 'September'
         when 10 then 'Oktober'
         when 11 then 'November'
         when 12 then 'Desember'
       end as char(10) 
       ) nama_bln
FROM tb_msp_rks a
LEFT JOIN
  tb_m_sales b on b.kode_sales = a.kode_sales
#LEFT JOIN
#  tb_m_area c on c.kode_sales = b.kode_sales
WHERE kode_rks = :kode_rks
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_rks: params.param1,
    },
  });
};
module.exports = {
  RKS,
  DetailRKS,
  ListCustomer,
  SimpanRKS,
  UpdateRKS,
  ListCopyRKS,
  ReportRKS,
};
