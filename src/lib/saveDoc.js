const jurnalOtomatisSequlize = require('../models/erp/global');

async function saveMasterDetailFDO(connection, t, values, pUCode) {
  const quMFDOSimpan = `INSERT INTO tb_m_fdo (kode_fdo, no_fdo, tgl_fdo, kodecabang, transaksi, edata, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, kode_gudangasal, kode_gudangtujuan, kode_supp, reff_dokumen, reff_via, reff_nopol, kode_gudangcabang, nama_gudangcabang,bulan_po) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
  const quDFDOSimpan = `INSERT INTO tb_d_fdo (kode_fdo, id_fdo, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, kode_lpb, id_lpb) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  try {
    const valueFDO = [
      pUCode,
      values.no_fdo,
      values.tgl_fdo,
      values.kodecabang,
      values.transaksi,
      values.edata,
      values.no_reff,
      values.kode_sales,
      values.kode_cust,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.kode_termin,
      values.kode_mu,
      values.kurs,
      values.kurs_pajak,
      values.kena_pajak,
      values.diskon_dok,
      values.total_mu,
      values.diskon_dok_mu,
      values.total_diskon_mu,
      values.total_pajak_mu,
      values.kirim_mu,
      values.netto_mu,
      values.total_rp,
      values.diskon_dok_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.kirim_rp,
      values.netto_rp,
      values.total_berat,
      values.tutup,
      values.keterangan,
      values.status,
      values.approval,
      values.tgl_approval,
      values.userid,
      values.tgl_update,
      values.tgl_jatuh_tempo,
      values.tgl_BPB,
      values.tgl_dikirim,
      values.kirim_langsung,
      values.cara_kirim,
      values.kode_kirim,
      values.kode_jual,
      values.status_kirim,
      values.no_sjpabrik,
      values.tgl_sjpabrik,
      values.tgl_sjfax,
      values.nota,
      values.keterangan_batal,
      values.kode_gudangasal,
      values.kode_gudangtujuan,
      values.kode_supp,
      values.reff_dokumen,
      values.reff_via,
      values.reff_nopol,
      values.kode_gudangcabang,
      values.nama_gudangcabang,
      values.bulan_po,
    ];
    await connection.query(quMFDOSimpan, {
      replacements: valueFDO,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueDFDO = [
        pUCode,
        detail.id_fdo,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_sisa_po,
        detail.qty_batal,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.berat,
        detail.kode_dept,
        detail.kode_kerja,
        detail.kode_lpb,
        detail.id_lpb,
      ];
      await connection.query(quDFDOSimpan, {
        replacements: valueDFDO,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function SalesOrder(connection, t, values, pUcode) {
  try {
    const quSO = `INSERT INTO tb_m_so (kode_so, no_so, tgl_so, no_reff, kode_sales, kode_cust, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, tutup, keterangan, status, approval, tgl_approval, userid, tgl_update, tgl_jatuh_tempo, tgl_BPB, tgl_dikirim, kirim_langsung, cara_kirim, kode_kirim, kode_jual, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, keterangan_batal, fdo, komplit, fbm) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDSO = `INSERT INTO tb_d_so (kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_sisa_po, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal, kode_fpb, id_fpb, kode_fpac, id_fpac) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const valueSO = [
      pUcode,
      values.no_so,
      values.tgl_so,
      values.no_reff,
      values.kode_sales,
      values.kode_cust,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.kode_termin,
      values.kode_mu,
      values.kurs,
      values.kurs_pajak,
      values.kena_pajak,
      values.diskon_dok,
      values.total_mu,
      values.diskon_dok_mu,
      values.total_diskon_mu,
      values.total_pajak_mu,
      values.kirim_mu,
      values.netto_mu,
      values.total_rp,
      values.diskon_dok_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.kirim_rp,
      values.netto_rp,
      values.total_berat,
      values.tutup,
      values.keterangan,
      values.status,
      values.approval,
      values.tgl_approval,
      values.userid,
      values.tgl_update,
      values.tgl_jatuh_tempo,
      values.tgl_BPB,
      values.tgl_dikirim,
      values.kirim_langsung,
      values.cara_kirim,
      values.kode_kirim,
      values.kode_jual,
      values.status_kirim,
      values.no_sjpabrik,
      values.tgl_sjpabrik,
      values.tgl_sjfax,
      values.nota,
      values.keterangan_batal,
      values.fdo,
      values.komplit,
      values.fbm,
    ];

    await connection.query(quSO, {
      replacements: valueSO,
      transaction: t,
    });

    for (detail of values.detail) {
      const valueDSO = [
        pUcode,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_sisa_po,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.berat,
        detail.kode_dept,
        detail.kode_kerja,
        detail.qty_batal,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_fpac,
        detail.id_fpac,
      ];
      await connection.query(quDSO, {
        replacements: valueDSO,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function SuratPerintahMuat(connection, t, values, pUcode) {
  try {
    const quMSPM = `INSERT INTO tb_m_do (kode_do, no_do, tgl_do, tgl_kirim, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_berat, keterangan, status, userid, tgl_update, kode_gudang, kode_kirim, kode_jual, keterangan_batal, nota, fdo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDSPM = `INSERT INTO tb_d_do (kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, qty_batal) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const valueMSPM = [
      pUcode,
      values.no_do,
      values.tgl_do,
      values.tgl_kirim,
      values.kode_cust,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.pengemudi,
      values.nopol,
      values.total_berat,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.kode_gudang,
      values.kode_kirim,
      values.kode_jual,
      values.keterangan_batal,
      values.nota,
      values.fdo,
    ];
    await connection.query(quMSPM, {
      replacements: valueMSPM,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueDSPM = [
        pUcode,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.berat,
        detail.kode_dept,
        detail.kode_kerja,
        detail.qty_batal,
      ];
      await connection.query(quDSPM, {
        replacements: valueDSPM,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function SuratJalan(connection, t, values, pUcode) {
  try {
    const quMSJ = `INSERT INTO tb_m_sj (kode_sj, no_sj, tgl_sj, no_reff, kode_gudang, kode_cust, alamat_kirim, via, fob, pengemudi, nopol, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, dokumen, kode_jual, kirim, nota, fdo, tgl_trxsj, cetak_tunai) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quDSJ = `INSERT INTO tb_d_sj (kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_retur, kode_mu, kurs, kurs_pajak, harga_mu, hpp, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, diskon_dok_mu, kirim_mu, no_kontrak, no_mbref) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const valueMSJ = [
      pUcode,
      values.no_sj,
      values.tgl_sj,
      values.no_reff,
      values.kode_gudang,
      values.kode_cust,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.pengemudi,
      values.nopol,
      values.total_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.netto_rp,
      values.total_berat,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.dokumen,
      values.kode_jual,
      values.kirim,
      values.nota,
      values.fdo,
      values.tgl_trxsj,
      values.cetak_tunai,
    ];
    await connection.query(quMSJ, {
      replacements: valueMSJ,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueDSJ = [
        pUcode,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_retur,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.hpp,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.kode_dept,
        detail.kode_kerja,
        detail.diskon_dok_mu,
        detail.kirim_mu,
        detail.no_kontrak,
        detail.no_mbref,
      ];
      await connection.query(quDSJ, {
        replacements: valueDSJ,
        transaction: t,
      });
    }
    for (jurnal of values.jurnal) {
      await jurnalOtomatisSequlize(values, connection, pUcode, t);
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function FakturPenjualan(connection, t, values, pUcode) {
  try {
    const quMFJ = `INSERT INTO tb_m_fj (kode_fj, no_fj, tgl_fj, tgl_buku, no_reff, kode_sales, kode_cust, kode_akun_piutang, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, diskon_dok, total_mu, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, uang_Muka_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, dokumen, beban_antar_cabang, kode_tagih, kode_penjual, bd, bayar_mu, tunai, debet, debet_tunai, kredit, kredit_dp, kredit_diskon, kredit_bp, kredit_biaya, voucher, bulat, kode_mk, retur, tum, kode_tum, koreksi, referal, kode_jual, approval, apptime, fdo, komplit, fbm, klaim, tgl_trxfj, nama_om, nama_spv, tgl_limpahan, sales_penjual, cetak_tunai, kode_termin_cetak_fj) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quDFJ = `INSERT INTO tb_d_fj (kode_fj, id_fj, kode_sj, id_sj, kode_do, id_do, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, berat, kode_dept, kode_kerja, hpp, bonus, id_bonus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const valueMFJ = [
      pUcode,
      values.no_fj,
      values.tgl_fj,
      values.tgl_buku,
      values.no_reff,
      values.kode_sales,
      values.kode_cust,
      values.kode_akun_piutang,
      values.tgl_kirim,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.kode_termin,
      values.kode_mu,
      values.kurs,
      values.kurs_pajak,
      values.kena_pajak,
      values.no_faktur_pajak,
      values.diskon_dok,
      values.total_mu,
      values.diskon_dok_mu,
      values.total_diskon_mu,
      values.total_pajak_mu,
      values.kirim_mu,
      values.netto_mu,
      values.uang_Muka_mu,
      values.memo_mu,
      values.lunas_mu,
      values.memo_pajak,
      values.lunas_pajak,
      values.total_rp,
      values.diskon_dok_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.kirim_rp,
      values.netto_rp,
      values.total_berat,
      values.kode_akun_kirim,
      values.kode_akun_diskon_termin,
      values.kode_akun_diskon_dok,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.dokumen,
      values.beban_antar_cabang,
      values.kode_tagih,
      values.kode_penjual,
      values.bd,
      values.bayar_mu,
      values.tunai,
      values.debet,
      values.debet_tunai,
      values.kredit,
      values.kredit_dp,
      values.kredit_diskon,
      values.kredit_bp,
      values.kredit_biaya,
      values.voucher,
      values.bulat,
      values.kode_mk,
      values.retur,
      values.tum,
      values.kode_tum,
      values.koreksi,
      values.referal,
      values.kode_jual,
      values.approval,
      values.apptime,
      values.fdo,
      values.komplit,
      values.fbm,
      values.klaim,
      values.tgl_trxfj,
      values.nama_om,
      values.nama_spv,
      values.tgl_limpahan,
      values.sales_penjual,
      values.cetak_tunai,
      values.kode_termin_cetak_fj,
    ];
    await connection.query(quMFJ, {
      replacements: valueMFJ,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueDFJ = [
        pUcode,
        detail.id_fj,
        detail.kode_sj,
        detail.id_sj,
        detail.kode_do,
        detail.id_do,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.berat,
        detail.kode_dept,
        detail.kode_kerja,
        detail.hpp,
        detail.bonus,
        detail.id_bonus,
      ];
      await connection.query(quDFJ, {
        replacements: valueDFJ,
        transaction: t,
      });
    }
    for (jurnal of values.jurnal) {
      await jurnalOtomatisSequlize(values, connection, pUcode, t);
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function PermintaanPembelian(connection, t, values, pUcode) {
  try {
    const quM = `INSERT INTO tb_m_pp (kode_pp, no_pp, tgl_pp, dokumen, peminta, kode_dept, keterangan, status, userid, tgl_update, approval, tgl_approval, fdo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const quD = `INSERT INTO tb_d_pp (kode_pp, id_pp, id, id_ket, stok, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, tgl_butuh) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const valueM = [
      pUcode,
      values.no_pp,
      values.tgl_pp,
      values.dokumen,
      values.peminta,
      values.kode_dept,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.approval,
      values.tgl_approval,
      values.fdo,
    ];
    await connection.query(quM, {
      replacements: valueM,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueD = [
        pUcode,
        detail.id_pp,
        detail.id,
        detail.id_ket,
        detail.stok,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_batal,
        detail.tgl_butuh,
      ];
      await connection.query(quD, {
        replacements: valueD,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function PurchaseOrder(connection, t, values, pUcode) {
  try {
    const quM = `INSERT INTO tb_m_sp (kode_sp, no_sp, tgl_sp, kode_supp, tgl_berlaku, tgl_kirim, alamat_kirim, via, fob, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, keterangan, status, userid, tgl_update, approval, tgl_approval, kirim_langsung, status_kirim, no_sjpabrik, tgl_sjpabrik, tgl_sjfax, nota, kontrak, kode_beli, fdo) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quD = `INSERT INTO tb_d_sp (kode_sp, id_sp, kode_pp, id_pp, kode_so, id_so, kode_item, diskripsi, satuan, qty, sat_std, qty_std, qty_sisa, qty_batal, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, kode_dept, kode_kerja, kode_fpb, id_fpb, kode_fpac, id_fpac, kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const valueM = [
      pUcode,
      values.no_sp,
      values.tgl_sp,
      values.kode_supp,
      values.tgl_berlaku,
      values.tgl_kirim,
      values.alamat_kirim,
      values.via,
      values.fob,
      values.kode_termin,
      values.kode_mu,
      values.kurs,
      values.kurs_pajak,
      values.kena_pajak,
      values.total_mu,
      values.diskon_dok,
      values.diskon_dok_mu,
      values.total_diskon_mu,
      values.total_pajak_mu,
      values.kirim_mu,
      values.netto_mu,
      values.total_rp,
      values.diskon_dok_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.kirim_rp,
      values.netto_rp,
      values.total_berat,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.approval,
      values.tgl_approval,
      values.kirim_langsung,
      values.status_kirim,
      values.no_sjpabrik,
      values.tgl_sjpabrik,
      values.tgl_sjfax,
      values.nota,
      values.kontrak,
      values.kode_beli,
      values.fdo,
    ];
    await connection.query(quM, {
      replacements: valueM,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueD = [
        pUcode,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_so,
        detail.id_so,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_batal,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.kode_dept,
        detail.kode_kerja,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_fpac,
        detail.id_fpac,
        detail.kontrak,
      ];
      await connection.query(quD, {
        replacements: valueD,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function PenerimaanBarang(connection, t, values, pUcode) {
  try {
    const quM = `INSERT INTO tb_m_lpb (kode_lpb, no_lpb, tgl_lpb, tgl_sj, no_reff, dokumen, kode_gudang, kode_supp, fob, via, pengemudi, nopol, persediaan, total_rp, total_diskon_rp, total_pajak_rp, netto_rp, keterangan, total_berat, status, userid, tgl_update, kirim, kirim_mu, diskon_dok, diskon_dok_rp, kena_pajak, kode_termin, kontrak, status_export, fdo, tgl_trxlpb) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quD = `INSERT INTO tb_d_lpb (kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty_po, sat_sj, qty_sj, qty, sat_std, qty_std, qty_sisa, qty_retur, qty_lkb, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, export, kode_fpb, id_fpb, kode_fpac, id_fpac, qty_fdo, no_kontrak) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const valueM = [
      pUcode,
      values.no_lpb,
      values.tgl_lpb,
      values.tgl_sj,
      values.no_reff,
      values.dokumen,
      values.kode_gudang,
      values.kode_supp,
      values.fob,
      values.via,
      values.pengemudi,
      values.nopol,
      values.persediaan,
      values.total_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.netto_rp,
      values.keterangan,
      values.total_berat,
      values.status,
      values.userid,
      values.tgl_update,
      values.kirim,
      values.kirim_mu,
      values.diskon_dok,
      values.diskon_dok_rp,
      values.kena_pajak,
      values.kode_termin,
      values.kontrak,
      values.status_export,
      values.fdo,
      values.tgl_trxlpb,
    ];
    await connection.query(quM, {
      replacements: valueM,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueD = [
        pUcode,
        detail.id_lpb,
        detail.kode_sp,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty_po,
        detail.sat_sj,
        detail.qty_sj,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.qty_sisa,
        detail.qty_retur,
        detail.qty_lkb,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.export,
        detail.kode_fpb,
        detail.id_fpb,
        detail.kode_fpac,
        detail.id_fpac,
        detail.qty_fdo,
        detail.no_kontrak,
      ];
      await connection.query(quD, {
        replacements: valueD,
        transaction: t,
      });
    }
    for (jurnal of values.jurnal) {
      await jurnalOtomatisSequlize(values, connection, pUcode, t);
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function FakturPembelian(connection, t, values, pUcode) {
  try {
    const quM = `INSERT INTO tb_m_fb (kode_fb, no_fb, tgl_fb, tgl_buku, kode_supp, kode_termin, kode_mu, kurs, kurs_pajak, kena_pajak, no_faktur_pajak, total_mu, diskon_dok, diskon_dok_mu, total_diskon_mu, total_pajak_mu, kirim_mu, netto_mu, memo_mu, lunas_mu, memo_pajak, lunas_pajak, total_rp, diskon_dok_rp, total_diskon_rp, total_pajak_rp, kirim_rp, netto_rp, total_berat, kode_akun_kirim, kode_akun_diskon_termin, kode_akun_diskon_dok, keterangan, status, userid, tgl_update, kode_lpb, fdo, tgl_trxfb) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quD = `INSERT INTO tb_d_fb (kode_fb, id_fb, kode_lpb, id_lpb, kode_sp, id_sp, kode_pp, id_pp, kode_item, diskripsi, satuan, qty, sat_std, qty_std, kode_mu, kurs, kurs_pajak, harga_mu, diskon, diskon_mu, potongan_mu, kode_pajak, pajak, include, pajak_mu, jumlah_mu, jumlah_rp, ket, kode_dept, kode_kerja, berat) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const valueM = [
      pUcode,
      values.no_fb,
      values.tgl_fb,
      values.tgl_buku,
      values.kode_supp,
      values.kode_termin,
      values.kode_mu,
      values.kurs,
      values.kurs_pajak,
      values.kena_pajak,
      values.no_faktur_pajak,
      values.total_mu,
      values.diskon_dok,
      values.diskon_dok_mu,
      values.total_diskon_mu,
      values.total_pajak_mu,
      values.kirim_mu,
      values.netto_mu,
      values.memo_mu,
      values.lunas_mu,
      values.memo_pajak,
      values.lunas_pajak,
      values.total_rp,
      values.diskon_dok_rp,
      values.total_diskon_rp,
      values.total_pajak_rp,
      values.kirim_rp,
      values.netto_rp,
      values.total_berat,
      values.kode_akun_kirim,
      values.kode_akun_diskon_termin,
      values.kode_akun_diskon_dok,
      values.keterangan,
      values.status,
      values.userid,
      values.tgl_update,
      values.kode_lpb,
      values.fdo,
      values.tgl_trxfb,
    ];
    await connection.query(quM, {
      replacements: valueM,
      transaction: t,
    });
    for (detail of values.detail) {
      const valueD = [
        pUcode,
        detail.id_fb,
        detail.kode_lpb,
        detail.id_lpb,
        detail.kode_sp,
        detail.id_sp,
        detail.kode_pp,
        detail.id_pp,
        detail.kode_item,
        detail.diskripsi,
        detail.satuan,
        detail.qty,
        detail.sat_std,
        detail.qty_std,
        detail.kode_mu,
        detail.kurs,
        detail.kurs_pajak,
        detail.harga_mu,
        detail.diskon,
        detail.diskon_mu,
        detail.potongan_mu,
        detail.kode_pajak,
        detail.pajak,
        detail.include,
        detail.pajak_mu,
        detail.jumlah_mu,
        detail.jumlah_rp,
        detail.ket,
        detail.kode_dept,
        detail.kode_kerja,
        detail.berat,
      ];
      await connection.query(quD, {
        replacements: valueD,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}
async function setApproval(connection, t, values, pUcode) {
  try {
    const quM = `INSERT INTO tb_app (kode_app, id_app, kode_dokumen, kode_user, userid, keterangan, kode_user_app, user_app, tgl_app, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, now(), ?)`;
    const valueM = [
      pUcode,
      values.id_app,
      values.kode_dokumen,
      values.kode_user,
      values.userid.toUpperCase(),
      values.keterangan,
      values.kode_user_app ?? null,
      values.user_app ?? null,
      values.status,
    ];
    await connection.query(quM, {
      replacements: valueM,
      transaction: t,
    });
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
}

module.exports = {
  saveMasterDetailFDO,
  SalesOrder,
  SuratPerintahMuat,
  SuratJalan,
  FakturPenjualan,
  PermintaanPembelian,
  PurchaseOrder,
  PenerimaanBarang,
  FakturPembelian,
  setApproval,
};
