const { initializeBranchConnections } = require('../../../../../config/orm');

const ListLegalitasEkspedisi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        select * from tb_m_ekspedisi
   `;
  if (params.param1 !== 'all') {
    conditions.push(`ekspedisi like  '${params.param1}%'`);
  }
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ``;
  return dbEnt.query(selectSql);
};
const quArmada = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_m_armada_eks
where ekspedisi = :ekspedisi

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      ekspedisi: params.param1,
    },
  });
};

const quLegalEkspedisi = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_m_ekspedisi
where ekspedisi = :ekspedisi

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      ekspedisi: params.param1,
    },
  });
};
const quDataHargaEks = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `
        select * from tb_m_harga_eks
where ekspedisi = :ekspedisi

   `;
  return dbEnt.query(selectSql, {
    replacements: {
      ekspedisi: params.param1,
    },
  });
};

const SimpanLegalitasEkspedisi = async (body, dbEnt, t) => {
  try {
    const quArmada = `INSERT INTO tb_m_armada_eks (ekspedisi, jenis_mobil, nopol, max_tonase, min_tonase) VALUES (?, ?, ?, ?, ?)`;
    const quLegalitas = `INSERT INTO tb_m_ekspedisi (ekspedisi, tonase, pic, hp, npwp, kode_pajak, bank, norek, nama_rek, bank_ppn, norek_ppn, nama_rek_ppn, aktif, userid, tgl_update, jenis_badan_usaha, nama_perusahaan, domisili_perusahaan, telp_perusahaan, email_perusahaan, akta_pendirian, akta_perubahan, no_tdp_nib, masa_berlaku_tdp_nib, no_siup, masa_berlaku_siup, no_skdp, masa_berlaku_skdp, jumlah_armada, nama_pemilik, alamat_pemilik, ktp_pemilik, npwp_pemilik, tlp_pemilik, tempat_lahir_pemilik, tgl_lahir_pemilik, filepdf, filepdf2, filegambar, filegambar2, filegambar3, filegambar4, scan_npwp, scan_npwp_perusahaan, scan_ktp, scan_akta_perusahaan, scan_akta_perubahan, scan_tdp, scan_siup, scan_skdp, scan_stnk, scan_foto_lokasi, scan_surat_pernyataan, pic2, ktp_pic1, tlp_pic1, ktp_pic2, tlp_pic2, lat_perusahaan, long_perusahaan, kode_kel_pemilik, kel_pemilik, kode_kec_pemilik, kec_pemilik, kode_kota_pemilik, kota_pemilik, kode_propinsi_pemilik, propinsi_pemilik, negara_pemilik, kode_pos_pemilik, kode_kel_perusahaan, kel_perusahaan, kode_kec_perusahaan, kec_perusahaan, kode_kota_perusahaan, kota_perusahaan, kode_propinsi_perusahaan, propinsi_perusahaan, negara_perusahaan, kode_pos_perusahaan, jabatan_pemilik, jabatan_pic_1, jabatan_pic_2, kode_kel_armada, kel_armada, kode_kec_armada, kec_armada, kode_kota_armada, kota_armada, kode_propinsi_armada, propinsi_armada, negara_armada, kode_pos_armada, lat_armada, long_armada, alamat_armada, jabatan_lain1, jabatan_lain2, jabatan_lain3) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    const quHarga = `INSERT INTO tb_m_harga_eks (ekspedisi, jenis_mobil, nama_jarak, jenis_kirim, harga, harga_tambahan, userid, tgl_update, max_tonase, min_tonase) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;

    const valuesLegalitas = [
      body.ekspedisi,
      body.tonase,
      body.pic,
      body.hp,
      body.npwp,
      body.kode_pajak,
      body.bank,
      body.norek,
      body.nama_rek,
      body.bank_ppn,
      body.norek_ppn,
      body.nama_rek_ppn,
      body.aktif,
      body.userid,
      body.tgl_update,
      body.jenis_badan_usaha,
      body.nama_perusahaan,
      body.domisili_perusahaan,
      body.telp_perusahaan,
      body.email_perusahaan,
      body.akta_pendirian,
      body.akta_perubahan,
      body.no_tdp_nib,
      body.masa_berlaku_tdp_nib,
      body.no_siup,
      body.masa_berlaku_siup,
      body.no_skdp,
      body.masa_berlaku_skdp,
      body.jumlah_armada,
      body.nama_pemilik,
      body.alamat_pemilik,
      body.ktp_pemilik,
      body.npwp_pemilik,
      body.tlp_pemilik,
      body.tempat_lahir_pemilik,
      body.tgl_lahir_pemilik,
      body.filepdf,
      body.filepdf2,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.scan_npwp,
      body.scan_npwp_perusahaan,
      body.scan_ktp,
      body.scan_akta_perusahaan,
      body.scan_akta_perubahan,
      body.scan_tdp,
      body.scan_siup,
      body.scan_skdp,
      body.scan_stnk,
      body.scan_foto_lokasi,
      body.scan_surat_pernyataan,
      body.pic2,
      body.ktp_pic1,
      body.tlp_pic1,
      body.ktp_pic2,
      body.tlp_pic2,
      body.lat_perusahaan,
      body.long_perusahaan,
      body.kode_kel_pemilik,
      body.kel_pemilik,
      body.kode_kec_pemilik,
      body.kec_pemilik,
      body.kode_kota_pemilik,
      body.kota_pemilik,
      body.kode_propinsi_pemilik,
      body.propinsi_pemilik,
      body.negara_pemilik,
      body.kode_pos_pemilik,
      body.kode_kel_perusahaan,
      body.kel_perusahaan,
      body.kode_kec_perusahaan,
      body.kec_perusahaan,
      body.kode_kota_perusahaan,
      body.kota_perusahaan,
      body.kode_propinsi_perusahaan,
      body.propinsi_perusahaan,
      body.negara_perusahaan,
      body.kode_pos_perusahaan,
      body.jabatan_pemilik,
      body.jabatan_pic_1,
      body.jabatan_pic_2,
      body.kode_kel_armada,
      body.kel_armada,
      body.kode_kec_armada,
      body.kec_armada,
      body.kode_kota_armada,
      body.kota_armada,
      body.kode_propinsi_armada,
      body.propinsi_armada,
      body.negara_armada,
      body.kode_pos_armada,
      body.lat_armada,
      body.long_armada,
      body.alamat_armada,
      body.jabatan_lain1,
      body.jabatan_lain2,
      body.jabatan_lain3,
    ];
    await dbEnt.query(quLegalitas, {
      replacements: valuesLegalitas,
      transaction: t,
    });
    for (const armada of body.armada) {
      const values = [body.ekspedisi, armada.jenis_mobil, armada.nopol, armada.max_tonase, armada.min_tonase];
      await dbEnt.query(quArmada, {
        replacements: values,
        transaction: t,
      });
    }
    for (const harga of body.harga) {
      const values = [
        body.ekspedisi,
        harga.jenis_mobil,
        harga.nama_jarak,
        harga.jenis_kirim,
        harga.harga,
        harga.harga_tambahan,
        harga.userid,
        harga.tgl_update,
        harga.max_tonase,
        harga.min_tonase,
      ];
      await dbEnt.query(quHarga, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
const UpdateLegalitasEkspedisi = async (body, dbEnt, t) => {
  try {
    const quArmadaDelete = `DELETE FROM tb_m_armada_eks WHERE ekspedisi = ?`;
    const quHargaDelete = `DELETE FROM tb_m_harga_eks WHERE ekspedisi = ?`;
    const quArmada = `INSERT INTO tb_m_armada_eks (ekspedisi, jenis_mobil, nopol, max_tonase, min_tonase) VALUES (?, ?, ?, ?, ?)`;
    const quLegalitas = `UPDATE tb_m_ekspedisi SET ekspedisi = ?, tonase = ?, pic = ?, hp = ?, npwp = ?, kode_pajak = ?, bank = ?, norek = ?, nama_rek = ?, bank_ppn = ?, norek_ppn = ?, nama_rek_ppn = ?, aktif = ?, userid = ?, tgl_update = ?, jenis_badan_usaha = ?, nama_perusahaan = ?, domisili_perusahaan = ?, telp_perusahaan = ?, email_perusahaan = ?, akta_pendirian = ?, akta_perubahan = ?, no_tdp_nib = ?, masa_berlaku_tdp_nib = ?, no_siup = ?, masa_berlaku_siup = ?, no_skdp = ?, masa_berlaku_skdp = ?, jumlah_armada = ?, nama_pemilik = ?, alamat_pemilik = ?, ktp_pemilik = ?, npwp_pemilik = ?, tlp_pemilik = ?, tempat_lahir_pemilik = ?, tgl_lahir_pemilik = ?, filepdf = ?, filepdf2 = ?, filegambar = ?, filegambar2 = ?, filegambar3 = ?, filegambar4 = ?, scan_npwp = ?, scan_npwp_perusahaan = ?, scan_ktp = ?, scan_akta_perusahaan = ?, scan_akta_perubahan = ?, scan_tdp = ?, scan_siup = ?, scan_skdp = ?, scan_stnk = ?, scan_foto_lokasi = ?, scan_surat_pernyataan = ?, pic2 = ?, ktp_pic1 = ?, tlp_pic1 = ?, ktp_pic2 = ?, tlp_pic2 = ?, lat_perusahaan = ?, long_perusahaan = ?, kode_kel_pemilik = ?, kel_pemilik = ?, kode_kec_pemilik = ?, kec_pemilik = ?, kode_kota_pemilik = ?, kota_pemilik = ?, kode_propinsi_pemilik = ?, propinsi_pemilik = ?, negara_pemilik = ?, kode_pos_pemilik = ?, kode_kel_perusahaan = ?, kel_perusahaan = ?, kode_kec_perusahaan = ?, kec_perusahaan = ?, kode_kota_perusahaan = ?, kota_perusahaan = ?, kode_propinsi_perusahaan = ?, propinsi_perusahaan = ?, negara_perusahaan = ?, kode_pos_perusahaan = ?, jabatan_pemilik = ?, jabatan_pic_1 = ?, jabatan_pic_2 = ?, kode_kel_armada = ?, kel_armada = ?, kode_kec_armada = ?, kec_armada = ?, kode_kota_armada = ?, kota_armada = ?, kode_propinsi_armada = ?, propinsi_armada = ?, negara_armada = ?, kode_pos_armada = ?, lat_armada = ?, long_armada = ?, alamat_armada = ?, jabatan_lain1 = ?, jabatan_lain2 = ?, jabatan_lain3 = ? WHERE ekspedisi = ? `;
    const quHarga = `INSERT INTO tb_m_harga_eks (ekspedisi, jenis_mobil, nama_jarak, jenis_kirim, harga, harga_tambahan, userid, tgl_update, max_tonase, min_tonase) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) `;
    await dbEnt.query(quArmadaDelete, {
      replacements: [body.old_ekspedisi],
      transaction: t,
    });
    await dbEnt.query(quHargaDelete, {
      replacements: [body.old_ekspedisi],
      transaction: t,
    });
    const valuesLegalitas = [
      body.ekspedisi,
      body.tonase,
      body.pic,
      body.hp,
      body.npwp,
      body.kode_pajak,
      body.bank,
      body.norek,
      body.nama_rek,
      body.bank_ppn,
      body.norek_ppn,
      body.nama_rek_ppn,
      body.aktif,
      body.userid,
      body.tgl_update,
      body.jenis_badan_usaha,
      body.nama_perusahaan,
      body.domisili_perusahaan,
      body.telp_perusahaan,
      body.email_perusahaan,
      body.akta_pendirian,
      body.akta_perubahan,
      body.no_tdp_nib,
      body.masa_berlaku_tdp_nib,
      body.no_siup,
      body.masa_berlaku_siup,
      body.no_skdp,
      body.masa_berlaku_skdp,
      body.jumlah_armada,
      body.nama_pemilik,
      body.alamat_pemilik,
      body.ktp_pemilik,
      body.npwp_pemilik,
      body.tlp_pemilik,
      body.tempat_lahir_pemilik,
      body.tgl_lahir_pemilik,
      body.filepdf,
      body.filepdf2,
      body.filegambar,
      body.filegambar2,
      body.filegambar3,
      body.filegambar4,
      body.scan_npwp,
      body.scan_npwp_perusahaan,
      body.scan_ktp,
      body.scan_akta_perusahaan,
      body.scan_akta_perubahan,
      body.scan_tdp,
      body.scan_siup,
      body.scan_skdp,
      body.scan_stnk,
      body.scan_foto_lokasi,
      body.scan_surat_pernyataan,
      body.pic2,
      body.ktp_pic1,
      body.tlp_pic1,
      body.ktp_pic2,
      body.tlp_pic2,
      body.lat_perusahaan,
      body.long_perusahaan,
      body.kode_kel_pemilik,
      body.kel_pemilik,
      body.kode_kec_pemilik,
      body.kec_pemilik,
      body.kode_kota_pemilik,
      body.kota_pemilik,
      body.kode_propinsi_pemilik,
      body.propinsi_pemilik,
      body.negara_pemilik,
      body.kode_pos_pemilik,
      body.kode_kel_perusahaan,
      body.kel_perusahaan,
      body.kode_kec_perusahaan,
      body.kec_perusahaan,
      body.kode_kota_perusahaan,
      body.kota_perusahaan,
      body.kode_propinsi_perusahaan,
      body.propinsi_perusahaan,
      body.negara_perusahaan,
      body.kode_pos_perusahaan,
      body.jabatan_pemilik,
      body.jabatan_pic_1,
      body.jabatan_pic_2,
      body.kode_kel_armada,
      body.kel_armada,
      body.kode_kec_armada,
      body.kec_armada,
      body.kode_kota_armada,
      body.kota_armada,
      body.kode_propinsi_armada,
      body.propinsi_armada,
      body.negara_armada,
      body.kode_pos_armada,
      body.lat_armada,
      body.long_armada,
      body.alamat_armada,
      body.jabatan_lain1,
      body.jabatan_lain2,
      body.jabatan_lain3,
      body.old_ekspedisi,
    ];
    await dbEnt.query(quLegalitas, {
      replacements: valuesLegalitas,
      transaction: t,
    });
    for (const armada of body.armada) {
      const values = [body.ekspedisi, armada.jenis_mobil, armada.nopol, armada.max_tonase, armada.min_tonase];
      await dbEnt.query(quArmada, {
        replacements: values,
        transaction: t,
      });
    }
    for (const harga of body.harga) {
      const values = [
        body.ekspedisi,
        harga.jenis_mobil,
        harga.nama_jarak,
        harga.jenis_kirim,
        harga.harga,
        harga.harga_tambahan,
        harga.userid,
        harga.tgl_update,
        harga.max_tonase,
        harga.min_tonase,
      ];
      await dbEnt.query(quHarga, {
        replacements: values,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  ListLegalitasEkspedisi,
  quArmada,
  quLegalEkspedisi,
  quDataHargaEks,
  SimpanLegalitasEkspedisi,
  UpdateLegalitasEkspedisi,
};
