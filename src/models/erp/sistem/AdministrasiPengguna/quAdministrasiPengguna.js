const queryFrmUser = () => {
  return {
    quUser: {
      select: 'select * from tb_users where',
      insert: `INSERT INTO tb_users (kode_user, userid, password, nama_user, aktif, grup, tgl_expired, kode_entitas, kode_kry, nip, kode_jabatan, nama_jabatan, level) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      update: `UPDATE tb_users SET userid = ?, password = ?, nama_user = ?, aktif = ?, grup = ?, tgl_expired = ?, kode_entitas = ?, kode_kry = ?, nip = ? , kode_jabatan = ?, nama_jabatan = ?, level = ? WHERE kode_user = ?`,
      delete: `DELETE FROM tb_users WHERE kode_user = ?`,
    },
    quUserMenu: {
      select: ``,
      insert: ` INSERT INTO tb_users_menu (kode_user, kode_menu, baru, edit, hapus, cetak) VALUES (?, ?, ?, ?, ?, ?)`,
      update: ``,
      delete: ``,
    },
    quGrup: {
      select: ``,
      insert: `INSERT INTO tb_users_grup (kode_user, kode_grup) VALUES (?, ?)`,
      update: ``,
      delete: ``,
    },
    quKomp: {
      select: ``,
      insert: `INSERT INTO tb_users_akses (kode_user, nama_komponen, jenis, name, field, caption, akses) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      update: ``,
      delete: ``,
    },
    quApp: {
      select: ``,
      insert: `INSERT INTO tb_users_app (kode_user, ppa, poa, pba, soa, ma_debet, ma_kredita, ma_kreditb, bd, swsales, overbeli, overdue, minjual, cek_hargabeli, app_hargabeli, cek_hargajual, app_hargajual, app_slowmoving, app_stitem1, app_stitem2, reminder_piutang, reminder_hutang, reminder_warkat, reminder_jual, reminder_beli, reminder_stok, showbi, kasir, super, kode_sales, kode_kry, cspm, fpba1, fpba2, kpb_hargajualkecil, fdo_app1, fdo_app2, validasi_ppi, csj, app_proses, app_target, target_offer, view_hpp, target_app, monitor_pb, hari_od, app_komisi, app_blacklist, app_backdate, app_rks, app_fpp, app_opname, faktur_so, hms_jabatan, show_custom_tab, app_rps, app_rba, app_rpe, app_openbl, app_vch, app_um, profit_minso, akses_byr_um, acc_po) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `,
      update: ``,
      delete: ``,
    },

    quGudang: {
      select: ``,
      insert: `INSERT INTO tb_users_gudang (kode_user, kode_gudang) VALUES (?, ?)`,
      update: ``,
      delete: ``,
    },
    quSales: {
      select: ``,
      insert: `INSERT INTO tb_users_sales (kode_user, kode_sales) VALUES (?, ?)`,
      update: ``,
      delete: ``,
    },
    quAkun: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quFP: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quFilterIP: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quFilterMac: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quMPpi: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quDPpi: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quMBkk: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quDBkk: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    quMBkm: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
    qudBkm: {
      select: ``,
      insert: ``,
      update: ``,
      delete: ``,
    },
  };
};

module.exports = {
  queryFrmUser,
};

