const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');
const { queryFrmUser } = require('./quAdministrasiPengguna');

const AdministrasiPengguna = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];

  if (params.param1 !== 'all') {
    conditions.push(`userid LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`nama_user LIKE '${params.param2}%'`);
  }
  if (params.param3 !== 'all') {
    conditions.push(`nama_jabatan LIKE '${params.param3}%'`);
  }
  if (conditions.length > 0) {
    quUser.select += conditions.join(' AND ');
  } else {
    quUser.select += '1';
  }
  quUser.select += ``;
  return dbEnt.query(quUser.select);
};
const TambahAdministrasiPengguna = async (body, dbEnt, t) => {
  let uCodeUser;
  try {
    await getSp_GenerateUcode(body.entitas, 'ID').then(([result]) => {
      uCodeUser = result[0]['@pUcode'];
    });

    // Simpan Master Record User
    const valueUser = [
      uCodeUser,
      body.userid,
      body.password,
      body.nama_user,
      body.aktif,
      body.grup,
      body.tgl_expired,
      body.kode_entitas,
      body.kode_kry,
      body.nip,
      body.kode_jabatan,
      body.nama_jabatan,
      body.level,
    ];

    await dbEnt.query(queryFrmUser().quUser.insert, { replacements: valueUser, transaction: t });
    // User Menu
    if (body.userMenu) {
      for (const menu of body.userMenu) {
        const valueUserMenu = [uCodeUser, menu.kode_menu, menu.baru, menu.edit, menu.hapus, menu.cetak];
        await dbEnt.query(queryFrmUser().quUserMenu.insert, { replacements: valueUserMenu, transaction: t });
      }
    }
    // GRUOPING
    if (body.grouping) {
      for (const grup of body.grouping) {
        const valueUserMenu = [uCodeUser, grup.kode_user, grup.kode_grup];
        await dbEnt.query(queryFrmUser().quGrup.insert, { replacements: valueUserMenu, transaction: t });
      }
    }
    // Komponen Menu
    if (body.komponen) {
      for (const komponen of body.komponen) {
        const valueUserMenu = [
          uCodeUser,
          komponen.nama_komponen,
          komponen.jenis,
          komponen.name,
          komponen.field,
          komponen.caption,
          komponen.akses,
        ];
        await dbEnt.query(queryFrmUser().quKomp.insert, { replacements: valueUserMenu, transaction: t });
      }
    }
    // UserApp
    if (body.userApp) {
      for (const app of body.userApp) {
        const valueUserMenu = [
          uCodeUser,
          app.ppa,
          app.poa,
          app.pba,
          app.soa,
          app.ma_debet,
          app.ma_kredita,
          app.ma_kreditb,
          app.bd,
          app.swsales,
          app.overbeli,
          app.overdue,
          app.minjual,
          app.cek_hargabeli,
          app.app_hargabeli,
          app.cek_hargajual,
          app.app_hargajual,
          app.app_slowmoving,
          app.app_stitem1,
          app.app_stitem2,
          app.reminder_piutang,
          app.reminder_hutang,
          app.reminder_warkat,
          app.reminder_jual,
          app.reminder_beli,
          app.reminder_stok,
          app.showbi,
          app.kasir,
          app.super,
          app.kode_sales,
          app.kode_kry,
          app.cspm,
          app.fpba1,
          app.fpba2,
          app.kpb_hargajualkecil,
          app.fdo_app1,
          app.fdo_app2,
          app.validasi_ppi,
          app.csj,
          app.app_proses,
          app.app_target,
          app.target_offer,
          app.view_hpp,
          app.target_app,
          app.monitor_pb,
          app.hari_od,
          app.app_komisi,
          app.app_blacklist,
          app.app_backdate,
          app.app_rks,
          app.app_fpp,
          app.app_opname,
          app.faktur_so,
          app.hms_jabatan,
          app.show_custom_tab,
          app.app_rps,
          app.app_rba,
          app.app_rpe,
          app.app_openbl,
          app.app_vch,
          app.app_um,
          app.profit_minso,
          app.akses_byr_um,
          app.acc_po,
        ];
        await dbEnt.query(quApp.insert, { replacements: valueUserMenu, transaction: t });
      }
    }
    if (body.gudang) {
      for (const gudang of body.gudang) {
        const valueUserMenu = [uCodeUser, gudang.kode_gudang];
        await dbEnt.query(queryFrmUser().quGudang.insert, { replacements: valueUserMenu, transaction: t });
      }
    }
    // TODO: BELUM BERES BARU SAMPE QUERY GUDANG
    return uCodeUser;
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = { AdministrasiPengguna, TambahAdministrasiPengguna };
