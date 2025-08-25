const Proses = async (body, dbEnt, t) => {
  try {
    const query = `UPDATE tb_perusahaan SET nama_prsh = ?, nama_divisi = ?, alamat1 = ?, alamat2 = ?, alamat3 = ?, kodepos = ?, negara = ?, telp = ?, fax = ?, periode = ?, no_seri = ?, npwp = ?, no_pkp = ?, tgl_pkp = ?, jenis_usaha = ?, klu_spt = ?, nama_pejabat = ?, jabatan = ?, kode_mu = ?, website = ?, email = ?, kode_entitas = ?, latitude = ?, longitude = ? WHERE kode = ?`;
    const values = [
      body.nama_prsh,
      body.nama_divisi,
      body.alamat1,
      body.alamat2,
      body.alamat3,
      body.kodepos,
      body.negara,
      body.telp,
      body.fax,
      body.periode,
      body.no_seri,
      body.npwp,
      body.no_pkp,
      body.tgl_pkp,
      body.jenis_usaha,
      body.klu_spt,
      body.nama_pejabat,
      body.jabatan,
      body.kode_mu,
      body.website,
      body.email,
      body.kode_entitas,
      body.latitude,
      body.longitude,
      body.kode,
    ];
    await dbEnt.query(query, {
      replacements: values,
      transaction: t,
    });
  } catch (error) {
    console.error(error);
    throw new Error(error.original ?? error);
  }
};

module.exports = { Proses };
