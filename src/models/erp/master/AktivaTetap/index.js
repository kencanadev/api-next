const moment = require('moment');
const { initializeBranchConnections } = require('../../../../config/orm');
const { getSp_GenerateUcode } = require('../../global');
const DataAktivaTetap = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        SELECT a.*,
  CONCAT(ak.no_akun,' - ',ak.nama_akun) AS akun, 
  ak.no_akun AS no_akun_aktiva,
  ak.nama_akun AS nama_akun_aktiva,
  ak.tipe AS tipe_akun_aktiva,
  ad.no_akun AS no_akun_penyusutan,
  ad.nama_akun AS nama_akun_penyusutan, 
  ad.tipe AS tipe_akun_penyusutan, 
  ab.no_akun AS no_akun_beban,
  ab.nama_akun AS nama_akun_beban,
  ab.tipe AS tipe_akun_beban,
  CONCAT(sk.no_subledger,'-',sk.nama_subledger) AS sub_aktiva,
  CONCAT(sd.no_subledger,'-',sd.nama_subledger) AS sub_penyusutan,
  CONCAT(sb.no_subledger,'-',sb.nama_subledger) AS sub_beban,
  dv.nama_jual, dp.nama_dept,
  b.tanggal,
  c.nip,c.nama,c.pic,c.lokasi,c.kondisi_barang,c.kelengkapan,c.file_opname,
  IF((b.kode_aktiva IS NULL OR TIMESTAMPDIFF(MONTH,b.tanggal,NOW())>=IFNULL(d.bulan_opname_asset,5)) AND a.aktif='Y','Y','N') AS opname 
FROM tb_m_aktiva a
LEFT JOIN tb_m_akun ak ON ak.kode_akun=a.kode_akun_aktiva
LEFT JOIN tb_m_akun ad ON ad.kode_akun=a.kode_akun_penyusutan
LEFT JOIN tb_m_akun ab ON ab.kode_akun=a.kode_akun_beban
LEFT JOIN tb_m_subledger sk on sk.kode_subledger=a.kode_sub_aktiva
LEFT JOIN tb_m_subledger sd on sd.kode_subledger=a.kode_sub_penyusutan
LEFT JOIN tb_m_subledger sb on sb.kode_subledger=a.kode_sub_beban
LEFT JOIN tb_m_areajual dv ON dv.kode_jual=a.kode_jual
LEFT JOIN tb_m_dept dp ON dp.kode_dept=a.kode_dept
LEFT JOIN (
SELECT kode_aktiva,MAX(tanggal) AS tanggal
FROM tb_m_aktiva_opname
GROUP BY kode_aktiva
) b ON b.kode_aktiva=a.kode_aktiva
LEFT JOIN tb_m_aktiva_opname c ON c.kode_aktiva=b.kode_aktiva AND c.tanggal=b.tanggal
LEFT JOIN tb_preferensi d ON d.kode IS NOT NULL
   `;
  if (params.param1 !== 'all') conditions.push(`a.no_aktiva like '${params.param1}%'`);
  if (params.param2 !== 'all') conditions.push(`a.nama_aktiva like '${params.param2}%'`);
  if (params.param3 !== 'all') {
    const tipeParams = params.param3.split(';');
    const tipe = tipeParams.map((code) => `(a.tipe = "${code}")`).join(' OR ');
    conditions.push(`(${tipe})`);
  }
  if (params.param4 !== 'all') conditions.push(`a.subtipe like '${params.param4}%'`);
  if (params.param5 !== 'all') {
    conditions.push(`a.tgl_beli between '${params.param5}'`);
    if (params.param6 !== 'all') {
      conditions.push(`'${params.param6} 23:59:59'`);
    }
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.tgl_perolehan between '${params.param7}'`);
    if (params.param8 !== 'all') {
      conditions.push(`'${params.param8} 23:59:59'`);
    }
  }
  if (params.param9 !== 'all') {
    conditions.push(`a.tgl_beban between '${params.param9}'`);
    if (params.param10 !== 'all') {
      conditions.push(`'${params.param10} 23:59:59'`);
    }
  }
  if (params.param11 !== 'all') conditions.push(`a.kode_jual = '${params.param11}'`);
  if (params.param12 !== 'all') conditions.push(`dp.nama_dept = '${params.param12}'`);
  if (params.param13 !== 'all') conditions.push(`c.nama like '${params.param13}%'`);
  if (conditions.length > 0) {
    selectSql += ' WHERE ';
    selectSql += conditions.join(' AND ');
  }
  selectSql += ` order by a.no_aktiva`;
  return dbEnt.query(selectSql);
};
const TipeChecklist = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select DISTINCT tipe_aktiva from tb_m_aktiva_tipe order by tipe_aktiva`;
  return dbEnt.query(selectSql);
};

const JenisAktiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select DISTINCT tipe_aktiva from tb_m_aktiva_tipe order by tipe_aktiva`;
  return dbEnt.query(selectSql);
};

const SubTipeAktiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select DISTINCT subtipe_aktiva from tb_m_aktiva_tipe where tipe_aktiva=:tipe_aktiva order by subtipe_aktiva`;
  return dbEnt.query(selectSql, { replacements: { tipe_aktiva: params.param1 } });
};

const quAdjustAktivaTetap = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
  
    let selectSql = `SELECT * FROM tb_d_aktiva_adjust WHERE kode_aktiva =:kode_aktiva`;
    return dbEnt.query(selectSql, { replacements: { kode_aktiva: params.param1 } });
}

const quOpnameAktivaTetap = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
  
    let selectSql = `SELECT * FROM tb_m_aktiva_opname WHERE kode_aktiva = :kode_aktiva ORDER BY tanggal DESC`;
    return dbEnt.query(selectSql, { replacements: { kode_aktiva: params.param1 } });
}

const quAktiva = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
  
    let selectSql = `SELECT m.*,
        ak.no_akun AS no_akun_aktiva,
        ak.nama_akun AS nama_akun_aktiva,
        udf_issubledger(m.kode_akun_aktiva) as isledger_aktiva, 
        ad.no_akun AS no_akun_penyusutan,
        ad.nama_akun AS nama_akun_penyusutan, 
        udf_issubledger(m.kode_akun_penyusutan) AS isledger_penyusutan, 
        ab.no_akun AS no_akun_beban,
        ab.nama_akun AS nama_akun_beban,
        udf_issubledger(m.kode_akun_beban) AS isledger_beban, 
        CONCAT(sk.no_subledger,'-',sk.nama_subledger) AS sub_aktiva,
        CONCAT(sd.no_subledger,'-',sd.nama_subledger) AS sub_penyusutan,
        CONCAT(sb.no_subledger,'-',sb.nama_subledger) AS sub_beban,
        dv.nama_jual, dp.nama_dept,
        m.akumulasi_bulan AS akumulasi_bulan_lama,
        m.nilai_beban AS nilai_beban_lama 
      FROM tb_m_aktiva m
      LEFT JOIN tb_m_akun ak ON ak.kode_akun=m.kode_akun_aktiva
      LEFT JOIN tb_m_akun ad ON ad.kode_akun=m.kode_akun_penyusutan
      LEFT JOIN tb_m_akun ab ON ab.kode_akun=m.kode_akun_beban
      LEFT JOIN tb_m_subledger sk on sk.kode_subledger=m.kode_sub_aktiva
      LEFT JOIN tb_m_subledger sd on sd.kode_subledger=m.kode_sub_penyusutan
      LEFT JOIN tb_m_subledger sb on sb.kode_subledger=m.kode_sub_beban
      LEFT JOIN tb_m_areajual dv ON dv.kode_jual=m.kode_jual
      LEFT JOIN tb_m_dept dp ON dp.kode_dept=m.kode_dept
      WHERE m.kode_aktiva=:kode_aktiva;`;
    return dbEnt.query(selectSql, { replacements: { kode_aktiva: params.param1 } });
}

const ListDivisiAktiva = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
  
    let selectSql = `select kode_jual,nama_jual from tb_m_areajual where aktif='Y' order by kode_jual`;
    return dbEnt.query(selectSql);
}

const ImageAktiva = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }
  
    let selectSql = `SELECT *, CAST('0' AS CHAR(1)) AS st FROM tb_images WHERE kode_dokumen=:kode_aktiva ORDER BY id_dokumen`;
    return dbEnt.query(selectSql, { replacements: { kode_aktiva: params.param1 } });
}

const SettingAkunAktiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let selectSql = `select kode_akun,no_akun,nama_akun,header,aktif,tipe,normal,  
           k.kurs,k.kurs_pajak,k.kode_mu,  
           if(ifnull(tingkat, 1) = 1, 
              no_akun, 
              if(grp = "Y", 
                 (case tingkat 
                    when 2 then concat(space(2),no_akun) 
                    when 3 then concat(space(4),no_akun) 
                    when 4 then concat(space(6),no_akun) 
                    else concat(space(8),no_akun) 
                  end), 
                (case tingkat 
                    when 2 then concat(space(4),no_akun) 
                    when 3 then concat(space(6),no_akun) 
                    when 4 then concat(space(8),no_akun) 
                   else concat(space(10),no_akun) 
                  end))) as noakun, 
           if(ifnull(tingkat, 1) = 1, 
              nama_akun, 
              if(grp = "Y", 
                 (case tingkat 
                    when 2 then concat(space(2),nama_akun) 
                    when 3 then concat(space(4),nama_akun) 
                    when 4 then concat(space(6),nama_akun) 
                    else concat(space(8),nama_akun) 
                  end), 
                 (case tingkat 
                    when 2 then concat(space(4),nama_akun) 
                    when 3 then concat(space(6),nama_akun) 
                    when 4 then concat(space(8),nama_akun) 
                    else concat(space(10),nama_akun) 
                  end))) as namaakun, 
       udf_issubledger(kode_akun) as isledger,  
          convert(0,decimal(18,4)) as balance 
    from tb_m_akun 
         left outer join tb_m_kurs k on k.kode_mu=tb_m_akun.kode_mu
         WHERE tipe LIKE :tipe AND aktif = "Y" ORDER BY nama_akun;`;
  return dbEnt.query(selectSql, { replacements: { tipe: params.param1 } });
};

const SubledgerAktiva = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let selectSql = `SELECT kode_subledger,no_subledger,nama_subledger,
          CONCAT(no_subledger,'-',nama_subledger) AS subledger, aktif
          FROM tb_m_subledger WHERE aktif="Y" AND kode_akun=:kode_akun ORDER BY nama_subledger;`;
  return dbEnt.query(selectSql, { replacements: { kode_akun: params.param1 } });
};

const getTotAdjust = async(ptgladjust, ent, params) => {
  let totAdjust = 0;
  const firstDay = moment(ptgladjust).startOf('month');

  const [quAdjust] = await quAdjustAktivaTetap(ent, params);

  for (const adj of quAdjust) {
    const tglAdjust = moment(adj.tgl_adjust); // assuming ISO format
    if (tglAdjust.isSameOrAfter(firstDay) && tglAdjust.isSameOrBefore(ptgladjust)) {
      totAdjust += adj.nilai_adjust; // or accumulate if needed
      break; // assuming only need one match
    }
  }

  return totAdjust;
}

const MetodeGarisLurus = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
      throw new Error("Invalid 'ent' Value");
    }

    let kode_aktiva = null;
    if (params.param5) {
      kode_aktiva = params.param5;
    }

    const umur = Number(params.param1);
    let periode = moment(params.param2);
    let vtHitung = [];
    let buku = 0;
    let beban = 0;
    const totAdjust = await getTotAdjust(moment(periode).endOf('month'), ent, { param1: kode_aktiva });
    // if (umur > 0 || (aktiva[0].harga_perolehan + totAdjust - aktiva[0].nilai_residu) > 0) {
    // }
    const safeCeil = (num) => Math.ceil(Number(num.toFixed(10)));
    periode = moment(params.param2).subtract(1, 'month');
    let akumulasi = 0;
    for (let i = 1; i <= umur; i++) {
      periode = moment(periode).add(1, 'month');
      let currentHitung;
      if (i === 1) {
        beban = safeCeil((params.param3 - params.param4 + totAdjust) / umur);
        akumulasi += beban;
        
        currentHitung = {
          periode: moment(periode).format('YYYY-MM'),
          nilai: params.param3,
          beban: beban,
          akumulasi: akumulasi,
          
        }
        currentHitung.buku = currentHitung.nilai - currentHitung.akumulasi + totAdjust
        buku = currentHitung.buku;
      } 
      else {
        // Step 1: Calculate remaining useful life
        let umursisa = umur + 1 - i;
        

        // Step 2: Calculate depreciation expense (beban)
        let beban = safeCeil((((buku) + totAdjust) / umursisa));
        
        // Step 3: Update accumulated depreciation
        akumulasi += beban;

        // console.log('akumulasi', akumulasi, 'buku', buku, 'umursisa', umursisa, 'beban', (buku/umursisa));
        
        // Step 4: Prepare result object (vtHitung)
        currentHitung = {
          periode: periode.format('MM-YYYY'),
          nilai: params.param3,
          beban: safeCeil(beban),
          umursisa: umursisa,
          akumulasi: safeCeil(akumulasi),
          buku: safeCeil(buku - beban + safeCeil(totAdjust))
        };

        // Step 5: Update buku
        buku = currentHitung.buku;
      }
      if (safeCeil(currentHitung.buku) < params.param4) {
        // Step 1: Roll back previous beban from akumulasi
        akumulasi -= beban;

        // Step 2: Recalculate beban
        beban += (currentHitung.nilai - currentHitung.akumulasi);
        beban -= params.param4;
        beban += totAdjust;

        // Step 3: Update akumulasi and currentHitung values
        akumulasi += beban;
        currentHitung.beban = beban;
        currentHitung.akumulasi = akumulasi;
        currentHitung.buku = currentHitung.nilai - currentHitung.akumulasi;
      }
      currentHitung = {
        id: i,
        ...currentHitung
      }
      vtHitung.push(currentHitung);
    }
    return vtHitung;
}

const SimpanAktivaTetap = async (body, dbEnt, t) => {
  const { detail } = body;
  try {
    const [ucode] = await getSp_GenerateUcode(body.entitas, 'AT');
    const kodeAktiva = ucode[0]['@pUcode'];
    
    const quSaveMaster = `INSERT INTO tb_m_aktiva
        (kode_aktiva, no_aktiva, nama_aktiva, tipe, subtipe, kode_jual, kode_dept, tgl_beli, tgl_bayar, tgl_perolehan, harga_perolehan, nilai_residu, tgl_beban, nilai_beban, nilai_buku, tgl_jual, harga_jual, metode_penyusutan, umur_tahun, umur_bulan, tgl_mulai, akumulasi_bulan, rasio, kode_akun_aktiva, kode_akun_penyusutan, kode_akun_beban, kode_sub_aktiva, kode_sub_penyusutan, kode_sub_beban, keterangan, aktif, nopol, noranka, noref, mutasi, tgl_mutasi, harga_mutasi, no_lama, entitas_lama, userid, tgl_update, kelompok, harga_entitas)
      VALUES ( ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

    const valueMaster = [
      kodeAktiva,
      body.no_aktiva,
      body.nama_aktiva,
      body.tipe,
      body.subtipe,
      body.kode_jual,
      body.kode_dept,
      body.tgl_beli,
      body.tgl_bayar,
      body.tgl_perolehan,
      body.harga_perolehan,
      body.nilai_residu,
      body.tgl_beban,
      body.nilai_beban,
      body.nilai_buku,
      body.tgl_jual,
      body.harga_jual,
      body.metode_penyusutan,
      body.umur_tahun,
      body.umur_bulan,
      body.tgl_mulai,
      body.akumulasi_bulan,
      body.rasio,
      body.kode_akun_aktiva,
      body.kode_akun_penyusutan,
      body.kode_akun_beban,
      body.kode_sub_aktiva,
      body.kode_sub_penyusutan,
      body.kode_sub_beban,
      body.keterangan,
      body.aktif,
      body.nopol,
      body.noranka,
      body.noref,
      body.mutasi,
      body.tgl_mutasi,
      body.harga_mutasi,
      body.no_lama,
      body.entitas_lama,
      body.userid,
      body.tgl_update,
      body.kelompok,
      body.harga_entitas,
    ];

    await dbEnt.query(quSaveMaster, {
      replacements: valueMaster,
      transaction: t
    });

    if (detail.length > 0) {

      const fieldDetail = ['kode_aktiva', 'id_adjust', 'tgl_adjust', 'nilai_adjust', 'harga_perolehan', 'nilai_buku'];
      const placeholders = detail.map(() => `(${fieldDetail.map(() => '?').join(', ')})`).join(', ');
      const quSaveDetail = `INSERT INTO tb_d_aktiva_adjust (${fieldDetail.join(', ')}) VALUES ${placeholders}`;

      const valueDetail = detail.flatMap((item) => [
        kodeAktiva,
        item.id_adjust,
        item.tgl_adjust,
        item.nilai_adjust,
        item.harga_perolehan,
        item.nilai_buku
      ]);

      await dbEnt.query(quSaveDetail, {
        replacements: valueDetail,
        transaction: t
      });
    }

    return {
      kode_aktiva: kodeAktiva
    };

  } catch (error) {
      console.error('Error saving data', error);
      throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const UpdateAktivaTetap = async (body, dbEnt, t) => {
  const { detail } = body;
  try {
    const kodeAktiva = body.kode_aktiva
    
    const quUpdateMaster = `UPDATE tb_m_aktiva SET no_aktiva = ?, nama_aktiva = ?, tipe = ?, subtipe = ?, kode_jual = ?, kode_dept = ?, tgl_beli = ?, tgl_bayar = ?, tgl_perolehan = ?, harga_perolehan = ?, nilai_residu = ?, tgl_beban = ?, nilai_beban = ?, nilai_buku = ?, tgl_jual = ?, harga_jual = ?, metode_penyusutan = ?, umur_tahun = ?, umur_bulan = ?, tgl_mulai = ?, akumulasi_bulan = ?, rasio = ?, kode_akun_aktiva = ?, kode_akun_penyusutan = ?, kode_akun_beban = ?, kode_sub_aktiva = ?, kode_sub_penyusutan = ?, kode_sub_beban = ?, keterangan = ?, aktif = ?, nopol = ?, noranka = ?, noref = ?, mutasi = ?, tgl_mutasi = ?, harga_mutasi = ?, no_lama = ?, entitas_lama = ?, userid = ?, tgl_update = ?, kelompok = ?, harga_entitas = ?
      WHERE kode_aktiva = ?`;

    const valueMaster = [
      body.no_aktiva,
      body.nama_aktiva,
      body.tipe,
      body.subtipe,
      body.kode_jual,
      body.kode_dept,
      body.tgl_beli,
      body.tgl_bayar,
      body.tgl_perolehan,
      body.harga_perolehan,
      body.nilai_residu,
      body.tgl_beban,
      body.nilai_beban,
      body.nilai_buku,
      body.tgl_jual,
      body.harga_jual,
      body.metode_penyusutan,
      body.umur_tahun,
      body.umur_bulan,
      body.tgl_mulai,
      body.akumulasi_bulan,
      body.rasio,
      body.kode_akun_aktiva,
      body.kode_akun_penyusutan,
      body.kode_akun_beban,
      body.kode_sub_aktiva,
      body.kode_sub_penyusutan,
      body.kode_sub_beban,
      body.keterangan,
      body.aktif,
      body.nopol,
      body.noranka,
      body.noref,
      body.mutasi,
      body.tgl_mutasi,
      body.harga_mutasi,
      body.no_lama,
      body.entitas_lama,
      body.userid,
      body.tgl_update,
      body.kelompok,
      body.harga_entitas,
      kodeAktiva,
    ];

    await dbEnt.query(quUpdateMaster, {
      replacements: valueMaster,
      transaction: t
    });

    if (detail.length > 0) {
      const deleteDetailQuery = `DELETE FROM tb_d_aktiva_adjust WHERE kode_aktiva = ?`;
      const deleteDetail = await dbEnt.query(deleteDetailQuery, {
        replacements: [kodeAktiva],
        transaction: t
      });

      await Promise.all(deleteDetail);

      const fieldDetail = ['kode_aktiva', 'id_adjust', 'tgl_adjust', 'nilai_adjust', 'harga_perolehan', 'nilai_buku'];
      const placeholders = detail.map(() => `(${fieldDetail.map(() => '?').join(', ')})`).join(', ');
      const quSaveDetail = `INSERT INTO tb_d_aktiva_adjust (${fieldDetail.join(', ')}) VALUES ${placeholders}`;
      const valueDetail = detail.flatMap((item) => [
        kodeAktiva,
        item.id_adjust,
        item.tgl_adjust,
        item.nilai_adjust,
        item.harga_perolehan,
        item.nilai_buku
      ]);

      await dbEnt.query(quSaveDetail, {
        replacements: valueDetail,
        transaction: t
      });
      
    }

    return {
      kode_aktiva: kodeAktiva
    };

  } catch (error) {
      console.error('Error saving data', error);
      throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};
module.exports = {
  DataAktivaTetap,
  TipeChecklist,
  MetodeGarisLurus,
  JenisAktiva,
  SubTipeAktiva,
  ListDivisiAktiva,
  quOpnameAktivaTetap,
  ImageAktiva,
  quAdjustAktivaTetap,
  quAktiva,
  getTotAdjust,
  SettingAkunAktiva,
  SubledgerAktiva,
  SimpanAktivaTetap,
  UpdateAktivaTetap
};
