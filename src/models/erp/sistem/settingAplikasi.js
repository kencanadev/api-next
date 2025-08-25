const { initializeBranchConnections, hrdConnection } = require('../../../config/orm');
// -- Delete Insert quWAAcc, model8, KetInsentif, quTele
// -- Update quSetting
const SettingApplication = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let DeptHRD;
  let DivisiHRD;
  const quMINSOSelect = `SELECT MAX(profit_minso) INTO @max FROM tb_users_app WHERE IFNULL(profit_minso,0)<>999;`;
  const quMINSOUpdate = `UPDATE tb_preferensi SET profit_minso=IFNULL(@max,0) WHERE IFNULL(kode,"")<>"";`;
  const quWAAcc = 'select * from tb_wa_akunting';
  const quDeptHRD = `select distinct kode_dept,no_dept,nama_dept from tb_m_dept where aktif="Y" order by no_dept`;
  const quDivisiHRD = `select distinct kode_divisi,no_divisi,nama_divisi from tb_m_divisi where aktif="Y" order by no_divisi`;
  const quSetModel8 = `select * from tb_setting_insentif`;
  // const quCekKPI = ``
  // const quCekKPITahun = ``;
  const quKetInsentif = `select * from tb_setting_ket`;
  const quTele = `select * from tb_setting_tele`;
  const quSetting = `SELECT a.*,
       b.no_akun no_hutang,
       b.nama_akun nama_hutang,
       b.tipe tipe_hutang,
       c.no_akun no_diskon_beli,
       c.nama_akun nama_diskon_beli,
       c.tipe tipe_diskon_beli,
       d.no_akun no_kirim,
       d.nama_akun nama_kirim,
       d.tipe tipe_kirim,
       e.no_akun no_beban,
       e.nama_akun nama_beban,
       e.tipe tipe_beban,
       f.no_akun no_retbeli,
       f.nama_akun nama_retbeli,
       f.tipe tipe_retbeli,
       g.no_akun no_piutang,
       g.nama_akun nama_piutang,
       g.tipe tipe_piutang,
       h.no_akun no_diskon_item,
       h.nama_akun nama_diskon_item,
       h.tipe tipe_diskon_item,
       i.no_akun no_persediaan,
       i.nama_akun nama_persediaan,
       i.tipe tipe_persediaan,
       j.no_akun no_uangmukabeli,
       j.nama_akun nama_uangmukabeli,
       j.tipe tipe_uangmukabeli,
       k.no_akun no_penjualan,
       k.nama_akun nama_penjualan,
       k.tipe tipe_penjualan,
       l.no_akun no_retjual,
       l.nama_akun nama_retjual,
       l.tipe tipe_retjual,
       m.no_akun no_diskon_jual,
       m.nama_akun nama_diskon_jual,
       m.tipe tipe_diskon_jual,
       n.no_akun no_hpp,
       n.nama_akun nama_hpp,
       n.tipe tipe_hpp,
       o.no_akun no_rl_berjalan,
       o.nama_akun nama_rl_berjalan,
       o.tipe tipe_rl_berjalan,
       p.no_akun no_rl_ditahan,
       p.nama_akun nama_rl_ditahan,
       p.tipe tipe_rl_ditahan,
       q.no_akun no_rl_kurs,
       q.nama_akun nama_rl_kurs,
       q.tipe tipe_rl_kurs,
       s.no_akun no_uangmukajual,
       s.nama_akun nama_uangmukajual,
       s.tipe tipe_uangmukajual,
       udf_issubledger(a.kode_akun_uangmukajual) as isledger_uangmukajual,
       t.no_akun no_termin_jual,
       t.nama_akun nama_termin_jual,
       t.tipe tipe_termin_jual,
       u.no_akun no_termin_beli,
       u.nama_akun nama_termin_beli,
       u.tipe tipe_termin_beli,
       v.no_akun no_kerusakan_barang,
       v.nama_akun nama_kerusakan_barang,
       v.tipe tipe_kerusakan_barang,
       w.no_akun no_kas,
       w.nama_akun nama_kas,
       w.tipe tipe_kas,
       z.no_akun no_kastunai,
       z.nama_akun nama_kastunai,
       z.tipe tipe_kastunai,
       x.no_akun no_hutang_bg,
       x.nama_akun nama_hutang_bg,
       x.tipe tipe_hutang_bg,
       y.no_akun no_piutang_bg,
       y.nama_akun nama_piutang_bg,
       y.tipe tipe_piutang_bg,
       g1.nama_gudang, 
       g1.alamat alamat_gudang,
       g1.alamat2 alamat_gudang2,
       r.no_akun no_rl_pembulatan,
       r.nama_akun nama_rl_pembulatan,
       r.tipe tipe_rl_pembulatan,
       pc.no_akun no_penjualan_cabang,
       pc.nama_akun nama_penjualan_cabang,
       mp.no_akun no_modal,
       mp.nama_akun nama_modal,
       mt.no_akun no_transfer,
       mt.nama_akun nama_transfer,
       md.no_akun no_debet,
       md.nama_akun nama_debet,
       mdt.no_akun no_dtunai,
       mdt.nama_akun nama_dtunai,
       mk.no_akun no_kredit,
       mk.nama_akun nama_kredit,
       mkd.no_akun no_kdiskon,
       mkd.nama_akun nama_kdiskon,
       mkb.no_akun no_kbiaya,
       mkb.nama_akun nama_kbiaya,
       mv.no_akun no_voucher,
       mv.nama_akun nama_voucher,      
       mbl.no_akun no_bulat,
       mbl.nama_akun nama_bulat,    
       fnp.no_akun no_fnp,
       fnp.nama_akun nama_fnp,
       bp.no_akun no_beban_bulat,
       bp.nama_akun nama_beban_bulat,
       bp.tipe tipe_beban_bulat,
       pp.no_akun no_pend_bulat,
       pp.nama_akun nama_pend_bulat,
       pp.tipe tipe_pend_bulat,
       da.no_akun no_debet_aset,
       da.nama_akun nama_debet_aset,
       da.tipe tipe_debet_aset,
       ka.no_akun no_kredit_aset,
       ka.nama_akun nama_kredit_aset,
       ka.tipe tipe_kredit_aset,
       de.no_akun no_debet_eks,
       de.nama_akun nama_debet_eks,
       de.tipe tipe_debet_eks,
       ke.no_akun no_kredit_eks,
       ke.nama_akun nama_kredit_eks,
       ke.tipe tipe_kredit_eks, 
       pk.no_akun no_akun_pika,
       pk.nama_akun nama_akun_pika,
       pk.tipe tipe_akun_pika,
       rp.no_akun no_kredit_rpe,
       rp.nama_akun nama_kredit_rpe,
       rp.tipe tipe_kredit_rpe,
       keh.no_akun no_kredit_eksho,
       keh.nama_akun nama_kredit_eksho,
       keh.tipe tipe_kredit_eksho,
       ps.no_akun no_piutang_sales,
       ps.nama_akun nama_piutang_sales,
       ps.tipe tipe_piutang_sales,
       dt.nama_termin, dt.hari, dt.persen, dt.tempo, dt.cod,
       CONCAT(sk.no_subledger,'-',sk.nama_subledger) AS sub_pika ,
       np.no_akun no_non_persediaan,
       np.nama_akun nama_non_persediaan,
       np.tipe tipe_non_persesiaan,
       nps.no_akun no_non_beban_perlengkapan,
       nps.nama_akun nama_non_beban_perlengkapan,
       nps.tipe tipe_non_beban_perlengkapan            
FROM tb_preferensi a
     LEFT JOIN tb_m_akun b ON b.kode_akun = a.kode_akun_hutang
     LEFT JOIN tb_m_akun c ON c.kode_akun = a.kode_akun_diskon_beli
     LEFT JOIN tb_m_akun d ON d.kode_akun = a.kode_akun_pengiriman
     LEFT JOIN tb_m_akun e ON e.kode_akun = a.kode_akun_biaya
     LEFT JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_retbeli
     LEFT JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_piutang
     LEFT JOIN tb_m_akun h ON h.kode_akun = a.kode_akun_diskon_item
     LEFT JOIN tb_m_akun i ON i.kode_akun = a.kode_akun_persediaan
     LEFT JOIN tb_m_akun j ON j.kode_akun = a.kode_akun_uangmukabeli
     LEFT JOIN tb_m_akun k ON k.kode_akun = a.kode_akun_jual
     LEFT JOIN tb_m_akun l ON l.kode_akun = a.kode_akun_retjual
     LEFT JOIN tb_m_akun m ON m.kode_akun = a.kode_akun_diskon_jual
     LEFT JOIN tb_m_akun n ON n.kode_akun = a.kode_akun_hpp
     LEFT JOIN tb_m_akun o ON o.kode_akun = a.kode_akun_rl_berjalan
     LEFT JOIN tb_m_akun p ON p.kode_akun = a.kode_akun_rl_ditahan
     LEFT JOIN tb_m_akun q ON q.kode_akun = a.kode_akun_rl_kurs
     LEFT JOIN tb_m_akun s ON s.kode_akun = a.kode_akun_uangmukajual
     LEFT JOIN tb_m_akun t ON t.kode_akun = a.kode_termin_jual
     LEFT JOIN tb_m_akun u ON u.kode_akun = a.kode_termin_beli
     LEFT JOIN tb_m_akun v ON v.kode_akun = a.kode_akun_kerusakan_barang
     LEFT JOIN tb_m_akun w ON w.kode_akun = a.kode_akun_kas
     LEFT JOIN tb_m_akun z ON z.kode_akun = a.kode_akun_kastunai
     LEFT JOIN tb_m_akun X ON x.kode_akun = a.kode_akun_hutang_bg
     LEFT JOIN tb_m_akun Y ON y.kode_akun = a.kode_akun_piutang_bg
     LEFT JOIN tb_m_akun r ON r.kode_akun = a.kode_akun_rl_pembulatan
     LEFT JOIN tb_m_akun pc ON pc.kode_akun = a.kode_akun_penjualan_cabang
     LEFT JOIN tb_m_akun mp ON mp.kode_akun = a.kode_akun_modal
     LEFT JOIN tb_m_gudang g1 ON g1.kode_gudang = a.kode_gudang
     LEFT JOIN tb_m_akun mt ON mt.kode_akun = a.kode_akun_transfer
     LEFT JOIN tb_m_akun md ON md.kode_akun = a.kode_akun_debet
     LEFT JOIN tb_m_akun mdt ON mdt.kode_akun = a.kode_akun_dtunai
     LEFT JOIN tb_m_akun mk ON mk.kode_akun = a.kode_akun_kredit
     LEFT JOIN tb_m_akun mkd ON mkd.kode_akun = a.kode_akun_kdiskon
     LEFT JOIN tb_m_akun mkb ON mkb.kode_akun = a.kode_akun_kbiaya
     LEFT JOIN tb_m_akun mv ON mv.kode_akun = a.kode_akun_voucher
     LEFT JOIN tb_m_akun mbl ON mbl.kode_akun = a.kode_akun_bulat
     LEFT JOIN tb_m_akun fnp ON fnp.kode_akun = a.kode_akun_fnp
     LEFT JOIN tb_m_akun bp ON bp.kode_akun = a.kode_akun_bebbulat
     LEFT JOIN tb_m_akun pp ON pp.kode_akun = a.kode_akun_pendbulat
     LEFT JOIN tb_m_akun da ON da.kode_akun = a.kode_akun_dbaset
     LEFT JOIN tb_m_akun ka ON ka.kode_akun = a.kode_akun_craset
     LEFT JOIN tb_m_akun de ON de.kode_akun = a.kode_akun_dbeks
     LEFT JOIN tb_m_akun ke ON ke.kode_akun = a.kode_akun_creks
     LEFT JOIN tb_m_akun pk ON pk.kode_akun = a.kode_akun_pika
     LEFT JOIN tb_m_subledger sk on sk.kode_subledger = a.kode_sub_pika
     LEFT JOIN tb_m_akun rp ON rp.kode_akun = a.kode_akun_crrpe
     LEFT JOIN tb_m_akun keh ON keh.kode_akun = a.kode_akun_creksho 
     LEFT JOIN tb_m_akun ps ON ps.kode_akun = a.kode_akun_piutangsales 
     LEFT JOIN tb_m_termin dt on dt.kode_termin = a.kode_termin
     LEFT JOIN tb_m_akun np ON np.kode_akun = a.kode_akun_non_persediaan
     LEFT JOIN tb_m_akun nps ON nps.kode_akun = a.kode_akun_non_beban_perlengkapan`;
  await dbEnt.query(quMINSOSelect).then(() => dbEnt.query(quMINSOUpdate));
  const [WAACC] = await dbEnt.query(quWAAcc);
  const [SetModel8] = await dbEnt.query(quSetModel8);
  const [KetInsentif] = await dbEnt.query(quKetInsentif);
  const [Tele] = await dbEnt.query(quTele);
  const [Setting] = await dbEnt.query(quSetting);
  if (process.env.DBHRD_HOST) {
    DeptHRD = await dbEnt.query(quDeptHRD);
    DivisiHRD = await dbEnt.query(quDivisiHRD);
  } else {
    throw new Error('Koneksi ke database HRD tidak tersedia. Mohon hubungi administrator untuk bantuan lebih lanjut.');
  }
  const data = {
    WAACC: WAACC,
    SetModel8: SetModel8,
    KetInsentif: KetInsentif,
    Tele: Tele,
    Setting: Setting,
    DeptHRD: DeptHRD,
    DivisiHRD: DivisiHRD,
  };
  return data;
};
module.exports = {
  SettingApplication,
};
