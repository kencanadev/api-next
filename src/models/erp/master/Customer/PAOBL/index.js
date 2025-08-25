const moment = require('moment');
const { initializeBranchConnections } = require('../../../../../config/orm');
const { getSp_GenerateUcode, auditOtomatisSequelize } = require('../../../global');

const formatDate = (date) => {
    return date ? moment(date).format('YYYY-MM-DD HH:mm:ss') : null;
};
const ListPengajuanAktivasiDanOpenBlacklist = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT a.*,
  IF(a.level_aktivasi="1","2",IF(a.level_aktivasi="2","4","5")) AS maksimal_app,
  CONCAT(a.level_app," / ",
    IF(a.level_aktivasi="1","2",IF(a.level_aktivasi="2","4","5"))
  ) AS status_app,
  a.app AS status_hitung,
  b.no_cust,c.nama_relasi,
  IF(a.app='Y','',
  IF(a.level_app='1','Operasional Manager',  
  IF(a.level_app='2','Accounting HO',  
  IF(a.level_app='3','Manager / Asmen',  
  IF(a.level_app='4','Regional Manager',  
  IF(a.level_app='5','Komisaris',''))))) 
  ) AS jabatan 
FROM tb_m_openbl a
LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi

   `;
  if (params.param1 !== 'all') {
    conditions.push(`no_openbl LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_openbl BETWEEN '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().format('YYYY-MM-DD')} 23:59:59'`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`nama_relasi LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    if (params.param5 === 'O') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.posting="N" ');
    } else if (params.param5 === 'H') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="1" and a.app="N" and a.user_app1 IS NULL ');
    } else if (params.param5 === 'A') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.app="N" and a.user_app1 IS NOT NULL ');
    } else if (params.param5 === '1') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="1" and a.app="N" and a.user_app1 IS NULL ');
    } else if (params.param5 === '2') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="2" and a.app="N" and a.user_app2 IS NULL ');
    } else if (params.param5 === '3') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="3" and a.app="N" and a.user_app3 IS NULL ');
    } else if (params.param5 === '4') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="4" and a.app="N" and a.user_app4 IS NULL ');
    } else if (params.param5 === '5') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.level_app="5" and a.app="N" and a.user_app5 IS NULL ');
    } else if (params.param5 === 'F') {
      conditions.push('RIGHT(a.jenis,1)<>"*" and a.app="Y" and a.posting="Y" ');
    } else if (params.param5 === 'B') {
      conditions.push('RIGHT(a.jenis,1)="*" ');
    }
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};
const DetailPengajuanAktivasiDanOpenBlacklist = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  if (params.param1 === '' || params.param1 === 'all') {
    throw new Error('Kode OpenBL Tidak Boleh Kosong');
  }
  let selectSql = `
        SELECT a.*,
  IF(a.level_aktivasi="1","2",IF(a.level_aktivasi="2","4","5")) AS maksimal_app,
  b.no_cust,c.nama_relasi,b.kelas,b.kelas_lama,b.plafond_atas,b.alasan, b.catatan as catatan_master 
FROM tb_m_openbl a
LEFT JOIN tb_m_cust b ON b.kode_cust=a.kode_cust
LEFT JOIN tb_m_relasi c ON c.kode_relasi=b.kode_relasi
WHERE kode_openbl = :kode_openbl
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_openbl: params.param1,
    },
  });
};
const SimpanPengajuanAktivasiDanOpenBlacklist = async (body, dbEnt, t) => {
  try {
    const quMaster = `INSERT INTO tb_m_openbl (kode_openbl, no_openbl, tgl_openbl, kode_cust, jenis, plafond_awal, piutang_usaha, piutang_warkat, otd_pesanan, plafond_sisa, bpb, plafond, level_aktivasi, level_app, user_app1, tgl_app1, plafond1, user_app2, tgl_app2, plafond2, user_app3, tgl_app3, plafond3, user_app4, tgl_app4, plafond4, user_app5, tgl_app5, plafond5, user_app6, tgl_app6, plafond6, app, posting, user_posting, tgl_posting, catatan, tambahan, user_pic, tgl_pic, userid, tgl_update) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const [pUcode] = await getSp_GenerateUcode(body.entitas, 'OC');
    const quUpdateCustomerAktivasi = `update tb_m_cust set aktif="Y",catatan=:catatan_cust,plafond=:plafond where kode_cust=:kode_cust`;
    const quUpdateCustomer = `update tb_m_cust set aktif="Y",catatan=:catatan_cust,kelas=kelas_lama,plafond=:plafond,kode_termin=kode_termin_lama,kode_termin2=kode_termin_lama2 where kode_cust=":kode_cust"`;
    const setTglLama = `SET @tgl_lama = (SELECT IFNULL((SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust="${body.kode_cust}"),NOW()));`;
    const quSaveHistoriPlafond = `INSERT INTO tb_history_plafond (kode_cust, plafond_maksimal, plafond_lama, plafond_baru, kelas, tgl_lama, tgl_update, catatan, userid) VALUES ( ?, ?, ?, ?, ?, @tgl_lama, NOW(), ?, ?);`;
    const values = [
      pUcode[0]['@pUcode'],
      body.no_openbl,
      body.tgl_openbl,
      body.kode_cust,
      body.jenis,
      body.plafond_awal,
      body.piutang_usaha,
      body.piutang_warkat,
      body.otd_pesanan,
      body.plafond_sisa,
      body.bpb,
      body.plafond,
      body.level_aktivasi,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.plafond1,
      body.user_app2,
      body.tgl_app2,
      body.plafond2,
      body.user_app3,
      body.tgl_app3,
      body.plafond3,
      body.user_app4,
      body.tgl_app4,
      body.plafond4,
      body.user_app5,
      body.tgl_app5,
      body.plafond5,
      body.user_app6,
      body.tgl_app6,
      body.plafond6,
      body.app,
      body.posting,
      body.user_posting,
      body.tgl_posting,
      body.catatan,
      body.tambahan,
      body.user_pic,
      body.tgl_pic,
      body.userid,
      body.tgl_update,
    ];

    if (body.jenis === 'Aktivasi') {
      const catatan = `${body.catatan_cust} \n\n ${body.catatan} \n\n Aktivasi customer oleh ${body.userid} ${formatDate(new Date())}`;
      await dbEnt.query(quUpdateCustomerAktivasi, {
        replacements: {
          catatan_cust: catatan,
          plafond: body.plafond,
          kode_cust: body.kode_cust,
        },
      });
    } else {
      const catatan = `${body.catatan_cust} \n\n ${body.catatan} \n\n Perubahan kelas customer (Open Blacklist) oleh ${body.userid} ${formatDate(new Date())} sebelumnya kelas ${body.kelas} menjadi ${body.kelas_lama}`;
      await dbEnt.query(quUpdateCustomer, {
        replacements: {
          catatan_cust: catatan,
          plafond: body.plafond,
          kode_cust: body.kode_cust,
        },
      });
    }
    if(body.plafond_awal !== body.plafond) {
      await dbEnt.query(setTglLama);
      await dbEnt.query(quSaveHistoriPlafond, {
        replacements: [
          body.kode_cust,
          body.plafond_atas,
          body.plafond_awal,
          body.plafond,
          body.kelas,
          body.tambahan,
          body.userid,
        ],
        transaction: t,
      });
    }
        const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'AU');
        const auditValues = {
            dokumen: 'OC',
            no_dokumen: body.no_openbl,
            tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
            proses: 'EDIT',
            diskripsi: `Update OBL: ${body.no_openbl}`,
            userid: body.userid,
            system_user: '',
            system_ip: '',
            system_mac: '',
            };
        await auditOtomatisSequelize(auditValues, dbEnt, kode_audit[0]['@pUcode'], pUcode[0]['@pUcode'], t);

    await dbEnt.query(quMaster, {
      replacements: values,
      transaction: t,
    });
    return {
        kode_openbl: pUcode[0]['@pUcode']
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdatePengajuanAktivasiDanOpenBlacklist = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_openbl SET no_openbl = ?, tgl_openbl = ?, kode_cust = ?, jenis = ?, plafond_awal = ?, piutang_usaha = ?, piutang_warkat = ?, otd_pesanan = ?, plafond_sisa = ?, bpb = ?, plafond = ?, level_aktivasi = ?, level_app = ?, user_app1 = ?, tgl_app1 = ?, plafond1 = ?, user_app2 = ?, tgl_app2 = ?, plafond2 = ?, user_app3 = ?, tgl_app3 = ?, plafond3 = ?, user_app4 = ?, tgl_app4 = ?, plafond4 = ?, user_app5 = ?, tgl_app5 = ?, plafond5 = ?, user_app6 = ?, tgl_app6 = ?, plafond6 = ?, app = ?, posting = ?, user_posting = ?, tgl_posting = ?, catatan = ?, tambahan = ?, user_pic = ?, tgl_pic = ?, userid = ?, tgl_update = ? WHERE kode_openbl = ?`;
    const quUpdateCustomerAktivasi = `update tb_m_cust set aktif="Y",catatan=:catatan_cust,plafond=:plafond where kode_cust=:kode_cust`;
    const quUpdateCustomer = `update tb_m_cust set aktif="Y",catatan=:catatan_cust,kelas=kelas_lama,plafond=:plafond,kode_termin=kode_termin_lama,kode_termin2=kode_termin_lama2 where kode_cust=":kode_cust"`;
    const setTglLama = `SET @tgl_lama = (SELECT IFNULL((SELECT MAX(tgl_update) FROM tb_history_plafond WHERE kode_cust="${body.kode_cust}"),NOW()));`;
    const quSaveHistoriPlafond = `INSERT INTO tb_history_plafond (kode_cust, plafond_maksimal, plafond_lama, plafond_baru, kelas, tgl_lama, tgl_update, catatan, userid) VALUES ( ?, ?, ?, ?, ?, @tgl_lama, NOW(), ?, ?);`;
    const values = [
      body.no_openbl,
      body.tgl_openbl,
      body.kode_cust,
      body.jenis,
      body.plafond_awal,
      body.piutang_usaha,
      body.piutang_warkat,
      body.otd_pesanan,
      body.plafond_sisa,
      body.bpb,
      body.plafond,
      body.level_aktivasi,
      body.level_app,
      body.user_app1,
      body.tgl_app1,
      body.plafond1,
      body.user_app2,
      body.tgl_app2,
      body.plafond2,
      body.user_app3,
      body.tgl_app3,
      body.plafond3,
      body.user_app4,
      body.tgl_app4,
      body.plafond4,
      body.user_app5,
      body.tgl_app5,
      body.plafond5,
      body.user_app6,
      body.tgl_app6,
      body.plafond6,
      body.app,
      body.posting,
      body.user_posting,
      body.tgl_posting,
      body.catatan,
      body.tambahan,
      body.user_pic,
      body.tgl_pic,
      body.userid,
      body.tgl_update,
      body.kode_openbl,
    ];
    await dbEnt.query(quMaster, {
      replacements: values,
      transaction: t,
    });
    if (body.jenis === 'Aktivasi') {
      const catatan = `${body.catatan_cust} \n\n ${body.catatan} \n\n Aktivasi customer oleh ${body.userid} ${formatDate(new Date())}`;
      await dbEnt.query(quUpdateCustomerAktivasi, {
        replacements: {
          catatan_cust: catatan,
          plafond: body.plafond,
          kode_cust: body.kode_cust,
        },
      });
    } else {
      const catatan = `${body.catatan_cust} \n\n ${body.catatan} \n\n Perubahan kelas customer (Open Blacklist) oleh ${body.userid} ${formatDate(new Date())} sebelumnya kelas ${body.kelas} menjadi ${body.kelas_lama}`;
      await dbEnt.query(quUpdateCustomer, {
        replacements: {
          catatan_cust: catatan,
          plafond: body.plafond,
          kode_cust: body.kode_cust,
        },
      });
    }
    if(body.plafond_awal !== body.plafond) {
      await dbEnt.query(setTglLama);
      await dbEnt.query(quSaveHistoriPlafond, {
        replacements: [
          body.kode_cust,
          body.plafond_atas,
          body.plafond_awal,
          body.plafond,
          body.kelas,
          body.tambahan,
          body.userid,
        ],
        transaction: t,
      });
    }
        const [kode_audit] = await getSp_GenerateUcode(body.entitas, 'AU');
        const auditValues = {
            dokumen: 'OC',
            no_dokumen: body.no_openbl,
            tanggal: moment().format('YYYY-MM-DD HH:mm:ss'),
            proses: 'EDIT',
            diskripsi: `Update OBL: ${body.no_openbl}`,
            userid: body.userid,
            system_user: '',
            system_ip: '',
            system_mac: '',
            };
        await auditOtomatisSequelize(auditValues, dbEnt, kode_audit[0]['@pUcode'], body.kode_openbl, t);

  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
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
  if (params.param1 === 'aktivasi') {
    conditions.push(`a.kelas BETWEEN "A" AND "F" AND a.aktif="N"`);
  } else {
    conditions.push(`a.kelas="G"`);
  }
  if (conditions.length > 0) {
    selectSql += ` WHERE `;
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by nama_relasi LIMIT 25`;
  return dbEnt.query(selectSql);
};
const CustomerInfo = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  try {
    const selectSql = `select a.*,ifnull((ifnull(a.plafond,0) - ifnull(a.piutang_pelanggan,0)
           - ifnull(a.piutang_bg,0)- ifnull(a.so_outstanding,0)),0) as sisa from
          (select  m.*,
                  r.nama_relasi,r.alamat,r.alamat2,r.kodepos,r.kota,r.kelurahan,r.kecamatan,r.propinsi,r.negara,
                  r.npwp,r.siup,r.personal,r.ktp,r.sim,r.telp,r.telp2,r.hp,r.hp2,r.fax,r.email,r.website,
                  t.nama_termin,
                  if(m.tipe='Cabang', udf_saldogl(m.kode_akun_piutang,curdate()),
                      udf_saldobalancesubledger(m.kode_akun_piutang,m.kode_cust,curdate()) 
                    ) as piutang_pelanggan,
                  cast(udf_saldobalancesubledger((select kode_akun_piutang_bg from tb_preferensi),
                      m.kode_cust,curdate()) as decimal(18,4)) as Piutang_Bg,
                  udf_saldo_uangmukajual(m.kode_cust,curdate()) as uang_muka,
            (select ifnull(sum(d.jumlah_mu /qty_std * qty_sisa),0) from tb_d_so d
          left outer join tb_m_so m on m.kode_so=d.kode_so
          where qty_sisa > 0 and m.approval=1
          and kode_cust ='${params.param1}')
          +
          (
          select ifnull(sum(d.jumlah_mu /qty_std * qty_sisa),0) from tb_d_do d
          left outer join tb_m_do m on m.kode_do=d.kode_do
          where qty_sisa > 0
          and kode_cust ='${params.param1}')
          +
          (select if(b.a < 0,0,a) 
            from (select ifnull(sum(d.jumlah_mu /qty_std * (qty_sisa-qty_retur)),0) as a 
                from tb_d_sj d
                left outer join tb_m_sj m on m.kode_sj=d.kode_sj
                where (qty_sisa-qty_retur) > 0
                and kode_cust ='${params.param1}') b) as So_outstanding,
            if(m.kelas='G','BLACKLIST',if(m.aktif<>'Y','NON AKTIF','AKTIF')) as st,
            if(m.dikontak='T','Customer bisa dikonfirmasi by Telepon saja',
            if(m.dikontak='W','Customer tidak berkenan untuk ditelepon, cukup konfirmasi by WhatsApp',
            if(m.dikontak='N','Customer tidak berkenan untuk dihubungi',
              'Customer bisa dikonfirmasi by Telepon dan WhatsApp'))) as dikonfirmasi
          from tb_m_cust m
                  left outer join tb_m_relasi r on r.kode_relasi=m.kode_relasi
                  left outer join tb_m_termin t on t.kode_termin=m.kode_termin
          where kode_cust='${params.param1}') a`;

  return dbEnt.query(selectSql);
  } catch (error) {
    console.error('Error in CustomerInfo:', error);
    throw new Error(`Error in CustomerInfo: ${error.original ?? error}`);
    
  }
}
const LevelOpenBlacklist = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const Customer = `SET @Customer= :Customer;`;
  const Tanggal = `SET @Tanggal= (SELECT DATE_SUB(ADDDATE(CURDATE(), INTERVAL -3 MONTH), INTERVAL DAYOFMONTH(ADDDATE(CURDATE(), INTERVAL -3 MONTH))-1 DAY));`;
  let selectSql = `
        SELECT SUM(IF(umur>=90,1,0)) AS jml 
FROM (
SELECT *,
 TIMESTAMPDIFF(DAY, IF(st="Tolak" OR st="Cair", tgl_real, tgl_dokumen)
   ,DATE(tgl_fj)) * -1 AS umur, 
#  TIMESTAMPDIFF(DAY,DATE(NOW()),(ADDDATE(DATE(tgl_fj), INTERVAL tempo DAY)))*-1
#       AS od,    
  ((TIMESTAMPDIFF(DAY, IF(st="Tolak" OR st="Cair", tgl_real, tgl_dokumen)
   ,DATE(tgl_fj)) * -1) - tempo)   AS od, 
 IF(st="Warkat" OR st="Tolak" OR st="Memo Kredit", 0, bayar) AS realisasi  
FROM
(
(
SELECT IF(b.kosong="B","Warkat",IF(b.kosong="T","Tolak",IF(b.kosong="C","Cair",
        IF(TRIM(IFNULL(b.no_warkat,""))<>"","Transfer","Tunai")))) AS st,
      b.no_dokumen,b.tgl_dokumen, 
    CASE
    WHEN DAYNAME(b.tgl_dokumen) = "Sunday" THEN 'MINGGU'
    WHEN DAYNAME(b.tgl_dokumen) = "Monday" THEN 'SENIN'
    WHEN DAYNAME(b.tgl_dokumen) = "Tuesday" THEN 'SELASA'
    WHEN DAYNAME(b.tgl_dokumen) = "Wednesday" THEN 'RABU'
    WHEN DAYNAME(b.tgl_dokumen) = "Thursday" THEN 'KAMIS'
    WHEN DAYNAME(b.tgl_dokumen) = "Friday" THEN 'JUMAT'
    WHEN DAYNAME(b.tgl_dokumen) = "Saturday" THEN 'SABTU'
    END AS hari,

      c.nama_sales, b.no_warkat,
      CAST(IF((b.kosong<>"B" AND b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL, NULL, DATE(tgl_valuta)) AS DATETIME) tgl_tempo,
      CAST(IF((b.kosong<>"C" AND b.kosong<>"T") OR b.kosong IS NULL,NULL, DATE(tgl_pengakuan)) AS DATETIME) tgl_real,
      d.no_fj, d.tgl_trxfj AS tgl_fj, d.netto_mu, a.bayar_mu bayar, t.tempo
FROM tb_d_penerimaan a
LEFT JOIN tb_m_keuangan b ON b.kode_dokumen=a.kode_dokumen
LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT JOIN tb_m_cust s ON s.kode_cust = d.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
LEFT JOIN tb_m_sales c ON c.kode_sales=b.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
WHERE # (LOWER(s.tipe)<>"cabang") AND 
 (s.no_cust = @Customer)
ORDER BY b.tgl_dokumen
)
UNION ALL     
(
SELECT "Memo Kredit" AS st,
      a.no_mk AS no_dokumen, a.tgl_mk AS tgl_dokumen,
CASE
WHEN DAYNAME(a.tgl_mk) = "Sunday" THEN 'MINGGU'
WHEN DAYNAME(a.tgl_mk) = "Monday" THEN 'SENIN'
WHEN DAYNAME(a.tgl_mk) = "Tuesday" THEN 'SELASA'
WHEN DAYNAME(a.tgl_mk) = "Wednesday" THEN 'RABU'
WHEN DAYNAME(a.tgl_mk) = "Thursday" THEN 'KAMIS'
WHEN DAYNAME(a.tgl_mk) = "Friday" THEN 'JUMAT'
WHEN DAYNAME(a.tgl_mk) = "Saturday" THEN 'SABTU'
END AS hari,

      c.nama_sales, NULL AS no_warkat,
      NULL tgl_tempo,
      NULL tgl_real,
      d.no_fj, d.tgl_trxfj AS tgl_fj, d.netto_mu, a.netto_mu bayar, t.tempo
FROM tb_m_mk a
LEFT JOIN tb_m_fj d ON d.kode_fj=a.kode_fj
LEFT JOIN tb_m_cust s ON s.kode_cust = a.kode_cust
LEFT JOIN tb_m_relasi r ON r.kode_relasi=s.kode_relasi 
LEFT JOIN tb_m_sales c ON c.kode_sales=a.kode_sales
LEFT JOIN tb_m_termin t ON t.kode_termin = d.kode_termin
WHERE # (LOWER(s.tipe)<>"cabang") AND 
 (s.no_cust = @Customer)
ORDER BY a.tgl_mk
)
) a
WHERE tgl_dokumen>=@Tanggal
ORDER BY tgl_dokumen DESC
) a
   `;
  await dbEnt.query(Customer, {
    replacements: {
      Customer: params.param1,
    },
  });
  await dbEnt.query(Tanggal);
  return dbEnt.query(selectSql);
};

const BatalPengajuanAktivasiDanOpenBlacklist = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_m_openbl SET jenis = ?, posting = ?, user_posting = ?, tgl_posting = ? WHERE kode_openbl = ?`;
    const values = [
      body.jenis,
      body.posting,
      body.userid,
      moment().format('YYYY-MM-DD HH:mm:ss'),
      body.kode_openbl,
    ];
    await dbEnt.query(query, {
      replacements: values,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
module.exports = {
  ListPengajuanAktivasiDanOpenBlacklist,
  DetailPengajuanAktivasiDanOpenBlacklist,
  SimpanPengajuanAktivasiDanOpenBlacklist,
  UpdatePengajuanAktivasiDanOpenBlacklist,
  ListCustomer,
  CustomerInfo,
  LevelOpenBlacklist,
  BatalPengajuanAktivasiDanOpenBlacklist
};
