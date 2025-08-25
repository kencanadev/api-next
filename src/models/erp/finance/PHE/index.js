const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
const { getSp_GenerateUcode, jurnalOtomatisSequlize } = require('../../global');
const ListPHE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  let conditions = [];
  selectSql = `
        SELECT a.*,b.no_dokumen,c.no_dokumen as no_dokumen_rev,
        cast(case a.approval
                    when 'Y' then 'Disetujui'
                    when 'N' then 'Ditolak'
                    when 'C' then 'Koreksi'
                    when 'B' then 'Dibatalkan'
                    else 'Baru'
                    end
                as char(10)) status_app  
        FROM tb_m_phe a 
        left outer join tb_m_keuangan b on b.kode_dokumen=a.kode_dokumen 
        left outer join tb_m_keuangan c on c.kode_dokumen=a.kode_dokumen_rev  WHERE
    `;
  if (params.param1 !== 'all') {
    conditions.push(`no_phe LIKE '${params.param1}%'`);
  }
  if (params.param2 !== 'all') {
    conditions.push(`tgl_phe between '${params.param2}'`);
    if (params.param3 !== 'all') {
      conditions.push(`'${params.param3} 23:59:59'`);
    } else {
      conditions.push(`'${moment().endOf('month').format('YYYY-MM-DD HH:mm:ss')}'`);
    }
  }
  if (params.param4 !== 'all') {
    conditions.push(`via LIKE '${params.param4}%'`);
  }
  if (params.param5 !== 'all') {
    conditions.push(`no_reff LIKE '${params.param5}%'`);
  }
  if (params.param6 !== 'all') {
    conditions.push(`a.pph23 = '${params.param6}'`);
  }
  if (params.param7 !== 'all') {
    conditions.push(`a.status = '${params.param7}'`);
  }
  if (conditions.length > 0) {
    selectSql += conditions.join(' AND ');
  } else {
    selectSql += '1';
  }
  selectSql += ` ORDER BY no_phe`;
  return dbEnt.query(selectSql);
};

const ListAlokasiPembyaranPHE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `
        
SELECT
  a.kode_phe,
  a.id_phe,
  a.pay,
  b.no_reff,
  a.kode_rpe,
  b.no_rpe,
  b.tgl_rpe,
  b.via,
  b.total_mu,#b.netto_mu,
  (
  IF
    (
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 )< b.bayar_mu,
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
      b.bayar_mu 
    ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 ) 
  ) AS netto_mu,
  b.total_berat,
  b.total_berat_ekspedisi,
  b.total_berat_pabrik,
  b.total_klaim_ekspedisi,
  b.total_klaim_pabrik,
  b.pph23,
  CAST(
  "Y" AS CHAR ( 1 )) byr,
  b.total_pph AS nilai_pph,
  ifnull( b.potongan_lain, 0 ) AS potongan_lain,
  ifnull( b.biaya_lain, 0 ) AS biaya_lain,
  a.bayar_mu,#b.netto_mu-b.memo_mu-b.lunas_mu as sisa_hutang,
  (
  IF
    (
      b.sub_total + b.total_tambahan + b.biaya_lain < b.bayar_mu,
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
      b.bayar_mu 
    ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 ))- b.lunas_mu AS sisa_hutang,# b.netto_mu-b.memo_mu-b.lunas_mu as owing,
  (
  IF
    (
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 )< b.bayar_mu,
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
      b.bayar_mu 
    ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 )) - b.memo_mu - b.lunas_mu - ifnull( a.bayar_mu, 0 ) AS owing,
  CONVERT (
    a.bayar_mu,
  DECIMAL ( 18, 4 )) bayar 
FROM
  tb_d_phe a
  LEFT OUTER JOIN tb_m_rpe b ON b.kode_rpe = a.kode_rpe
  LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23 
WHERE
  a.kode_phe = "${params.param1}"
  AND b.pph23 = "${params.param2}" UNION ALL
SELECT
  CAST(
  NULL AS CHAR ( 12 )) kode_phe,
  CAST( NULL AS UNSIGNED ) id_phe,
  'N' AS pay,
  b.no_reff,
  b.kode_rpe,
  b.no_rpe,
  b.tgl_rpe,
  b.via,
  b.total_mu,#b.netto_mu,
IF
  (
    b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 )< b.bayar_mu,
    b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
    b.bayar_mu 
  ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 ) AS netto_mu,
  b.total_berat,
  b.total_berat_ekspedisi,
  b.total_berat_pabrik,
  IFNULL( b.netto_mu, 0 ) AS total_klaim_ekspedisi,
  b.total_klaim_pabrik,
  b.pph23,
  CAST(
  "N" AS CHAR ( 1 )) byr,
  b.total_pph AS nilai_pph,
  ifnull( b.potongan_lain, 0 ) AS potongan_lain,
  ifnull( b.biaya_lain, 0 ) AS biaya_lain,
  CONVERT (
    0,
  DECIMAL ( 18, 4 )) bayar_mu,# b.netto_mu-b.memo_mu-b.lunas_mu as sisa_hutang,
  (
  IF
    (
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 )< b.bayar_mu,
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
      b.bayar_mu 
    ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 ))- b.memo_mu - b.lunas_mu AS sisa_hutang,# b.netto_mu-b.memo_mu-b.lunas_mu as owing,
  (
  IF
    (
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 )< b.bayar_mu,
      b.sub_total + b.total_tambahan + ifnull( b.biaya_lain, 0 ),
      b.bayar_mu 
    ) - b.total_klaim_ekspedisi - b.total_pph - ifnull( b.potongan_lain, 0 ) 
  ) - b.memo_mu - b.lunas_mu AS owing,
  CONVERT (
    0,
  DECIMAL ( 18, 4 )) bayar 
FROM
  tb_m_rpe b
  LEFT OUTER JOIN tb_d_rpe g ON g.kode_rpe = "${params.param3}"
  LEFT OUTER JOIN tb_m_pph l ON l.kode_pajak = b.pph23
  LEFT OUTER JOIN tb_d_phe d ON d.kode_rpe = b.kode_rpe 
  AND d.kode_phe = "${params.param1}"
WHERE
  b.via = "${params.param4}" 
  AND b.approval = 'Y' 
  AND b.STATUS = 'Terbuka' 
  AND pph23 = "${params.param2}" 
  AND NOT ( b.lunas_mu + b.memo_mu >= b.netto_mu ) 
  AND d.kode_phe IS NULL
   `;

  return dbEnt.query(selectSql);
};
const ListEkspedisiPHE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }

  let conditions = [];
  selectSql = `SELECT DISTINCT via AS ekspedisi FROM tb_m_rpe WHERE approval="Y" AND STATUS<>"Lunas" and STATUS<>"Proses" ORDER BY via ASC ; `;

  return dbEnt.query(selectSql);
};
const SimpanPHE = async (body, dbEnt, t) => {
  let kodePHE;
  try {
    const [resultKodeFPP] = await getSp_GenerateUcode(body.entitas, 'PE');

    kodePHE = resultKodeFPP[0]['@pUcode'];
    const quMaster = `INSERT INTO tb_m_phe ( kode_phe, no_phe, tgl_phe, via, kode_termin, kode_mu, kurs, total_berat, total_mu, netto_mu, keterangan, status, userid, tgl_update, approval, tgl_approval, no_reff, bayar_mu, total_berat_ekspedisi, total_berat_pabrik, total_klaim_ekspedisi, total_klaim_pabrik, total_tambahan, total_pph, sub_total, pph23, biaya_lain, ket_biaya, potongan_lain, kode_dokumen, tgl_bayar, kode_dokumen_rev ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? );`;
    const quDetail = `INSERT INTO tb_d_phe ( kode_phe, id_phe, kode_rpe, pay, rpeba, harga_eks, ket_klaim_eks, harga_tambahan, bayar_mu ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;
    const valueMaster = [
      kodePHE,
      body.no_phe,
      body.tgl_phe,
      body.via,
      body.kode_termin,
      body.kode_mu,
      body.kurs,
      body.total_berat,
      body.total_mu,
      body.netto_mu,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.no_reff,
      body.bayar_mu,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.total_tambahan,
      body.total_pph,
      body.sub_total,
      body.pph23,
      body.biaya_lain,
      body.ket_biaya,
      body.potongan_lain,
      body.kode_dokumen,
      body.tgl_bayar,
      body.kode_dokumen_rev,
    ];

    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const valueDetail = [
        kodePHE,
        detail.id_phe,
        detail.kode_rpe,
        detail.pay,
        detail.rpeba,
        detail.harga_eks,
        detail.ket_klaim_eks,
        detail.harga_tambahan,
        detail.bayar_mu,
      ];
      await dbEnt.query(quDetail, {
        replacements: valueDetail,
        transaction: t,
      });
      await dbEnt.query(`update tb_m_rpe set status = "Proses" where kode_rpe= ?`, {
        replacements: [detail.kode_rpe],
        transaction: t,
      });
    }

    return {
      kodePHE: kodePHE,
    };
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data : ${error.message}`);
  }
};

const DetailPHE = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const selectSql = `
        select m.*  
from tb_m_phe m
where m.kode_phe = :kode_phe
   `;
  return dbEnt.query(selectSql, {
    replacements: {
      kode_phe: params.param1,
    },
  });
};

const UpdatePHE = async (body, dbEnt, t) => {
  try {
    const quMaster = `UPDATE tb_m_phe SET no_phe =  ?, tgl_phe =  ?, via =  ?, kode_termin =  ?, kode_mu =  ?, kurs =  ?, total_berat =  ?, total_mu =  ?, netto_mu =  ?, keterangan =  ?, status =  ?, userid =  ?, tgl_update =  ?, approval =  ?, tgl_approval =  ?, no_reff =  ?, bayar_mu =  ?, total_berat_ekspedisi =  ?, total_berat_pabrik =  ?, total_klaim_ekspedisi =  ?, total_klaim_pabrik =  ?, total_tambahan =  ?, total_pph =  ?, sub_total =  ?, pph23 =  ?, biaya_lain =  ?, ket_biaya =  ?, potongan_lain =  ?, kode_dokumen =  ?, tgl_bayar =  ?, kode_dokumen_rev = ? WHERE kode_phe =  ?;`;
    const quDetail = `UPDATE tb_d_phe SET kode_rpe = ?, pay = ?, rpeba = ?, harga_eks = ?, ket_klaim_eks = ?, harga_tambahan = ?, bayar_mu = ? WHERE kode_phe = ? AND id_phe = ?;`;
    const quDetailINSERT = `INSERT INTO tb_d_phe ( kode_phe, id_phe, kode_rpe, pay, rpeba, harga_eks, ket_klaim_eks, harga_tambahan, bayar_mu ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`;

    const valueMaster = [
      body.no_phe,
      body.tgl_phe,
      body.via,
      body.kode_termin,
      body.kode_mu,
      body.kurs,
      body.total_berat,
      body.total_mu,
      body.netto_mu,
      body.keterangan,
      body.status,
      body.userid,
      body.tgl_update,
      body.approval,
      body.tgl_approval,
      body.no_reff,
      body.bayar_mu,
      body.total_berat_ekspedisi,
      body.total_berat_pabrik,
      body.total_klaim_ekspedisi,
      body.total_klaim_pabrik,
      body.total_tambahan,
      body.total_pph,
      body.sub_total,
      body.pph23,
      body.biaya_lain,
      body.ket_biaya,
      body.potongan_lain,
      body.kode_dokumen,
      body.tgl_bayar,
      body.kode_dokumen_rev,
      body.kode_phe,
    ];

    await dbEnt.query(quMaster, {
      replacements: valueMaster,
      transaction: t,
    });

    for (const detail of body.detail) {
      const [detailPHE] = await dbEnt.query(`select * from tb_d_phe where kode_phe = ? and id_phe = ?`, {
        replacements: [body.kode_phe, detail.id_phe],
      });
      if (detailPHE.length) {
        const valueDetail = [
          detail.kode_rpe,
          detail.pay,
          detail.rpeba,
          detail.harga_eks,
          detail.ket_klaim_eks,
          detail.harga_tambahan,
          detail.bayar_mu,
          body.kode_phe,
          detail.id_phe,
        ];
        await dbEnt.query(quDetail, {
          replacements: valueDetail,
          transaction: t,
        });
      } else {
        const valueDetail = [
          body.kode_phe,
          detail.id_phe,
          detail.kode_rpe,
          detail.pay,
          detail.rpeba,
          detail.harga_eks,
          detail.ket_klaim_eks,
          detail.harga_tambahan,
          detail.bayar_mu,
        ];
        await dbEnt.query(quDetailINSERT, {
          replacements: valueDetail,
          transaction: t,
        });
        await dbEnt.query(`update tb_m_rpe set status = "Proses" where kode_rpe= ?`, {
          replacements: [detail.kode_rpe],
          transaction: t,
        });
      }
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data : ${error.message}`);
  }
};
const PembayaranPHE = async (body, dbEnt, t) => {
  try {
    UpdatePHE(body, dbEnt, t);
    const quKeuangan = `INSERT INTO tb_m_keuangan ( kode_dokumen, dokumen, no_dokumen, tgl_dokumen, no_warkat, tgl_valuta, kode_cust, kode_akun_debet, kode_supp, kode_akun_kredit, kode_akun_diskon, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, pajak, kosong, kepada, catatan, status, userid, tgl_update, status_approved, tgl_approved, tgl_pengakuan, no_TTP, tgl_TTP, kode_sales, kode_fk, approval, tgl_setorgiro, faktur, barcode, komplit, validasi1, validasi2, validasi3, validasi_ho2, validasi_ho3, validasi_catatan, tolak_catatan, kode_kry, tgl_trxdokumen, api_id, api_pending, api_catatan, api_norek, kode_aktiva, kode_um, no_kontrak_um ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )`;
    const [uCode] = await getSp_GenerateUcode(body.entitas, 'JU');
    const valueKeuangan = [
      uCode[0]['@pUcode'],
      'JU',
      body.keuangan.no_dokumen,
      body.keuangan.tgl_dokumen,
      body.keuangan.no_warkat,
      body.keuangan.tgl_valuta,
      body.keuangan.kode_cust,
      body.keuangan.kode_akun_debet,
      body.keuangan.kode_supp,
      body.keuangan.kode_akun_kredit,
      body.keuangan.kode_akun_diskon,
      body.keuangan.kurs,
      body.keuangan.debet_rp,
      body.keuangan.kredit_rp,
      body.keuangan.jumlah_rp,
      body.keuangan.jumlah_mu,
      body.keuangan.pajak,
      body.keuangan.kosong,
      body.keuangan.kepada,
      body.keuangan.catatan,
      body.keuangan.status,
      body.keuangan.userid,
      body.keuangan.tgl_update,
      body.keuangan.status_approved,
      body.keuangan.tgl_approved,
      body.keuangan.tgl_pengakuan,
      body.keuangan.no_TTP,
      body.keuangan.tgl_TTP,
      body.keuangan.kode_sales,
      body.keuangan.kode_fk,
      body.keuangan.approval,
      body.keuangan.tgl_setorgiro,
      body.keuangan.faktur,
      body.keuangan.barcode,
      body.keuangan.komplit,
      body.keuangan.validasi1,
      body.keuangan.validasi2,
      body.keuangan.validasi3,
      body.keuangan.validasi_ho2,
      body.keuangan.validasi_ho3,
      body.keuangan.validasi_catatan,
      body.keuangan.tolak_catatan,
      body.keuangan.kode_kry,
      body.keuangan.tgl_trxdokumen,
      body.keuangan.api_id,
      body.keuangan.api_pending,
      body.keuangan.api_catatan,
      body.keuangan.api_norek,
      body.keuangan.kode_aktiva,
      body.keuangan.kode_um,
      body.keuangan.no_kontrak_um,
    ];

    await dbEnt.query(quKeuangan, {
      replacements: valueKeuangan,
      transaction: t,
    });
    await jurnalOtomatisSequlize(body.jurnal, dbEnt, uCode[0]['@pUcode'], t);
    // kode_dokumen diisi kode_ju
    // kode_dokumen di rpe diisi kode
    const kodePHE = [body.kode_phe];
    if (body.proses === 'PEMBAYARAN') {
      const quUpdatePHE = `update tb_m_rpe c 
               left outer join tb_d_phe a on a.kode_rpe=c.kode_rpe 
               set c.lunas_mu=IF((ifnull(c.lunas_mu,0)-ifnull(a.bayar_mu,0))<=0, 
                 0,ifnull(c.lunas_mu,0)-ifnull(a.bayar_mu,0)), kode_dokumen = "${uCode[0]['@pUcode']}", status = "Proses"
               where a.kode_phe = ?`;

      await dbEnt.query(quUpdatePHE, {
        replacements: kodePHE,
        transaction: t,
      });
      await dbEnt.query(`update tb_m_phe set kode_dokumen = "${uCode[0]['@pUcode']}" where kode_phe = ?`, {
        replacements: kodePHE,
        transaction: t,
      });
      for (const detail of body.detail) {
        const valueueDetail = [uCode[0]['@pUcode'], detail.kode_rpe];
        await dbEnt.query(`update tb_m_rpe set kode_dokumen = ? where kode_rpe = ?`, {
          replacements: valueueDetail,
          transaction: t,
        });
      }
    } else if (body.proses === 'BATAL') {
      const quUpdatePHE = `update tb_m_rpe c 
                 left outer join tb_d_phe a on a.kode_rpe=c.kode_rpe 
                 set c.lunas_mu=ifnull(c.lunas_mu,0)+ifnull(a.bayar_mu,0), status = "Terbuka"
                 where a.kode_phe= ?`;
      await dbEnt.query(quUpdatePHE, {
        replacements: kodePHE,
        transaction: t,
      });

      await dbEnt.query(`update tb_m_phe set kode_dokumen_rev = "${uCode[0]['@pUcode']}" where kode_phe = ?`, {
        replacements: kodePHE,
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data: ${error.original ?? error}`);
  }
};

const ReleasePHE = async (body, dbEnt, t) => {
  try {
    const quUpdatePHE = `UPDATE tb_m_phe SET STATUS = "Release", userid = ?, tgl_update = NOW() WHERE kode_phe = ?`;
    await dbEnt.query(quUpdatePHE, {
      replacements: [body.userid, body.kode_phe],
      transaction: t,
    });
    const selectDPHE = `SELECT * FROM tb_d_phe WHERE kode_phe = ?`;
    const [result] = await dbEnt.query(selectDPHE, {
      replacements: [body.kode_phe],
    });
    for (const detail of result) {
      const quUpdateRPE = `UPDATE tb_m_rpe set status = "Terbuka" where kode_rpe = ?`;
      await dbEnt.query(quUpdateRPE, {
        replacements: [detail.kode_rpe],
        transaction: t,
      });
    }
  } catch (error) {
    console.error('Error saving data:', error);
    throw new Error(`Error saving data:  ${error.message}`);
  }
};
module.exports = {
  ListPHE,
  ListAlokasiPembyaranPHE,
  ListEkspedisiPHE,
  SimpanPHE,
  DetailPHE,
  UpdatePHE,
  PembayaranPHE,
  ReleasePHE,
};
