const { initializeBranchConnections } = require('../../../../../config/orm');
const { addLineNumbersByField } = require('../../../../../lib');

const quItem = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  selectSql = `select tipe,grp,kustom10,kustom4,no_item,nama_item,satuan, berat,status from tb_m_item order by tipe, grp, kustom10, kustom4, no_item, nama_item`;
  return dbEnt.query(selectSql);
};
const generateWhereQuery = async (params) => {
  let conditions = [];
  let conditionOR = [];
  let where;
  const paramSA = params.param5.split(',');
  const paramMT = params.param6.split(',');
  const paramSAkhir = params.param7.split(',');
  const paramNilaiAkhir = params.param8.split(',');
  const kategoriField = params.param9.split(',');
  const kelompokField = params.param11.split(',');
  const namaItemField = params.param13.split(',');
  const noItemField = params.param15.split(',');

  if (params.param5 !== 'all') {
    if (paramSA[0] == 0) {
      if (paramSA[1] == 1) {
        conditionOR.push('a.awal =0 and a.awal_rp =0');
      } else if (paramSA[1] == 2) {
        conditionOR.push('a.awal >0 and a.awal_rp >0');
      } else if (paramSA[1] == 3) {
        conditionOR.push('a.awal <>0 and a.awal_rp <>0');
      } else if (paramSA[1] == 4) {
        conditionOR.push('a.awal <0 and a.awal_rp <0');
      }
    } else {
      if (paramSA[1] == 1) {
        conditionOR.push('a.awal =0 or a.awal_rp =0 ');
      } else if (paramSA[1] == 2) {
        conditionOR.push('a.awal >0 or a.awal_rp >0 ');
      } else if (paramSA[1] == 3) {
        conditionOR.push('a.awal <>0 or a.awal_rp <>0 ');
      } else if (paramSA[1] == 4) {
        conditionOR.push('a.awal <0 or a.awal_rp <0 ');
      }
    }
  }
  if (params.param6 !== 'all') {
    if (paramMT[0] == 0) {
      if (paramMT[1] == 1) {
        conditionOR.push('(a.keluar <> 0 or a.masuk <> 0) and (a.keluar_rp <> 0 or a.masuk_rp <> 0)');
      } else if (paramMT[1] == 2) {
        conditionOR.push('(a.keluar = 0 and a.masuk = 0)  and (a.keluar_rp = 0 and a.masuk_rp = 0)');
      }
    } else {
      if (paramMT[1] == 1) {
        conditionOR.push('(a.keluar <> 0 or a.masuk <> 0) or (a.keluar_rp <> 0 or a.masuk_rp <> 0)');
      } else if (paramMT[1] == 2) {
        conditionOR.push('(a.keluar = 0 and a.masuk = 0)  or (a.keluar_rp = 0 and a.masuk_rp = 0)');
      }
    }
  }
  if (params.param7 !== 'all') {
    if (paramSAkhir[0] == 0) {
      if (paramSAkhir[1] == 1) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)=0');
      } else if (paramSAkhir[1] == 2) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)>0');
      } else if (paramSAkhir[1] == 3) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)<>0');
      } else if (paramSAkhir[1] == 4) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)<0');
      }
    } else {
      if (paramSAkhir[1] == 1) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)=0 ');
      } else if (paramSAkhir[1] == 2) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)>0 ');
      } else if (paramSAkhir[1] == 3) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)<>0 ');
      } else if (paramSAkhir[1] == 4) {
        conditionOR.push('(a.awal + a.masuk - a.keluar)<0 ');
      }
    }
  }
  if (params.param8 !== 'all') {
    if (paramNilaiAkhir[0] == 0) {
      if (paramNilaiAkhir[1] == 1) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)=0');
      } else if (paramNilaiAkhir[1] == 2) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)>0');
      } else if (paramNilaiAkhir[1] == 3) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)<>0');
      } else if (paramNilaiAkhir[1] == 4) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)<0');
      }
    } else {
      if (paramNilaiAkhir[1] == 1) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)=0 ');
      } else if (paramNilaiAkhir[1] == 2) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)>0 ');
      } else if (paramNilaiAkhir[1] == 3) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)<>0 ');
      } else if (paramNilaiAkhir[1] == 4) {
        conditionOR.push('(a.awal_rp + a.masuk_rp - a.keluar_rp)<0 ');
      }
    }
  }
  if (params.param9 !== 'all') {
    if (kategoriField[0] === '1') {
      conditions.push(`a.grp like "%${kategoriField[1]}%"`);
    }
    if (kategoriField[0] === '2') {
      conditions.push(`a.grp not like "%${kategoriField[1]}%"`);
    }
    if (kategoriField[0] === '3') {
      conditions.push(`a.grp = "${kategoriField[1]}"`);
    }
    if (kategoriField[0] === '4') {
      conditions.push(`a.grp <> "${kategoriField[1]}"`);
    }
    if (kategoriField[0] === '5') {
      conditions.push(`a.grp like "${kategoriField[1]}%"`);
    }
    if (kategoriField[0] === '6') {
      conditions.push(`a.grp not like "${kategoriField[1]}%"`);
    }
    if (kategoriField[0] === '7') {
      conditions.push(`a.grp like "%${kategoriField[1]}"`);
    }
    if (kategoriField[0] === '8') {
      conditions.push(`a.grp not like "%${kategoriField[1]}"`);
    }
  }
  if (params.param11 !== 'all') {
    if (kelompokField[0] === '1') {
      conditions.push(`a.kustom10 like "%${kelompokField[1]}%"`);
    }
    if (kelompokField[0] === '2') {
      conditions.push(`a.kustom10 not like "%${kelompokField[1]}%"`);
    }
    if (kelompokField[0] === '3') {
      conditions.push(`a.kustom10 = "${kelompokField[1]}"`);
    }
    if (kelompokField[0] === '4') {
      conditions.push(`a.kustom10 <> "${kelompokField[1]}"`);
    }
    if (kelompokField[0] === '5') {
      conditions.push(`a.kustom10 like "${kelompokField[1]}%"`);
    }
    if (kelompokField[0] === '6') {
      conditions.push(`a.kustom10 not like "${kelompokField[1]}%"`);
    }
    if (kelompokField[0] === '7') {
      conditions.push(`a.kustom10 like "%${kelompokField[1]}"`);
    }
    if (kelompokField[0] === '8') {
      conditions.push(`a.kustom10 not like "%${kelompokField[1]}"`);
    }
  }
  if (params.param13 !== 'all') {
    if (namaItemField[0] === '1') {
      conditions.push(`a.nama_item like "%${namaItemField[1]}%"`);
    }
    if (namaItemField[0] === '2') {
      conditions.push(`a.nama_item not like "%${namaItemField[1]}%"`);
    }
    if (namaItemField[0] === '3') {
      conditions.push(`a.nama_item = "${namaItemField[1]}"`);
    }
    if (namaItemField[0] === '4') {
      conditions.push(`a.nama_item <> "${namaItemField[1]}"`);
    }
    if (namaItemField[0] === '5') {
      conditions.push(`a.nama_item like "${namaItemField[1]}%"`);
    }
    if (namaItemField[0] === '6') {
      conditions.push(`a.nama_item not like "${namaItemField[1]}%"`);
    }
    if (namaItemField[0] === '7') {
      conditions.push(`a.nama_item like "%${namaItemField[1]}"`);
    }
    if (namaItemField[0] === '8') {
      conditions.push(`a.nama_item not like "%${namaItemField[1]}"`);
    }
  }
  if (params.param15 !== 'all') {
    if (noItemField[0] === '1') {
      conditions.push(`a.no_item like "%${noItemField[1]}%"`);
    }
    if (noItemField[0] === '2') {
      conditions.push(`a.no_item not like "%${noItemField[1]}%"`);
    }
    if (noItemField[0] === '3') {
      conditions.push(`a.no_item = "${noItemField[1]}"`);
    }
    if (noItemField[0] === '4') {
      conditions.push(`a.no_item <> "${noItemField[1]}"`);
    }
    if (noItemField[0] === '5') {
      conditions.push(`a.no_item like "${noItemField[1]}%"`);
    }
    if (noItemField[0] === '6') {
      conditions.push(`a.no_item not like "${noItemField[1]}%"`);
    }
    if (noItemField[0] === '7') {
      conditions.push(`a.no_item like "%${noItemField[1]}"`);
    }
    if (noItemField[0] === '8') {
      conditions.push(`a.no_item not like "%${noItemField[1]}"`);
    }
  }
  if (params.param10 !== 'all') {
    const grpField = params.param10.split(',');
    const grp = grpField.map((code) => `a.grp = "${code}"`).join(' OR ');
    conditions.push(`(${grp})`);
  }
  if (params.param12 !== 'all') {
    const Field = params.param12.split(',');
    const value = Field.map((code) => `a.kustom10 = "${code}"`).join(' OR ');
    conditions.push(`(${value})`);
  }
  if (params.param14 !== 'all') {
    const Field = params.param14.split(',');
    const value = Field.map((code) => `a.nama_item = "${code}"`).join(' OR ');
    conditions.push(`(${value})`);
  }
  if (params.param16 !== 'all') {
    const Field = params.param16.split(',');
    const value = Field.map((code) => `a.no_item = "${code}"`).join(' OR ');
    conditions.push(`(${value})`);
  }
  if (conditionOR.length > 0) {
    if (conditions.length > 0) {
      conditions.push(`(${conditionOR.join(' OR ')})`);
    } else {
      conditions.push(`${conditionOR.join(' OR ')}`);
    }
  }
  if (conditions.length > 0) {
    where = conditions.join(' AND ');
  }
  return where;
};

const rpMutasiPersediaan = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const whereQuery = await generateWhereQuery(params);
  const aw = `SET @aw=:awal;`;
  const ak = `SET @ak=:akhir;`;
  const period = `SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`;
  const awal = `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`;
  const akhir = `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`;
  const awalmutasi = `SET @awalmutasi = @aw;`;
  const akhirmutasi = `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  selectSql = `SELECT a.*,
       (a.awal + a.masuk - a.keluar) AS akhir,
       (a.awal_rp + a.masuk_rp - a.keluar_rp) AS akhir_rp

FROM (
      SELECT i.grp,
             i.no_item,
             i.nama_item,
             i.satuan,
             i.kustom10,

             IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
             - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

             IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

             IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             AS masuk,

             IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) AS masuk_rp,

             IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

             IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp                   
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item

    WHERE i.tipe="Persediaan"
/*========================================================================================================================*/

     ) a`;
  selectSql += ' WHERE ' + whereQuery + ' order by a.grp,a.no_item;';
  const [data] = await dbEnt
    .query(aw, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(ak, {
        replacements: {
          akhir: params.param3 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(period))
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(awalmutasi))
    .then(() => dbEnt.query(akhirmutasi))
    .then(() => dbEnt.query(selectSql));
  return [data];
};
const rpMutasiKlp = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const whereQuery = await generateWhereQuery(params);
  const aw = `SET @aw=:awal;`;
  const ak = `SET @ak=:akhir;`;
  const period = `SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`;
  const awal = `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`;
  const akhir = `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`;
  const awalmutasi = `SET @awalmutasi = @aw;`;
  const akhirmutasi = `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  selectSql = `SELECT a.*
FROM
(
SELECT a.grp,a.kustom10,SUM(a.awal) AS awal,
       SUM(a.awal_rp) AS awal_rp,
       SUM(a.masuk) AS masuk,
       SUM(a.masuk_rp) AS masuk_rp,
       SUM(a.keluar) AS keluar,
       SUM(a.keluar_rp) AS keluar_rp,
       SUM((a.awal + a.masuk - a.keluar)) AS akhir,
       SUM((a.awal_rp + a.masuk_rp - a.keluar_rp)) AS akhir_rp,
       a.no_item,
       a.nama_item


FROM (
      SELECT i.grp,
             i.no_item,
             i.nama_item,
             i.satuan,
             i.kustom10,

             IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) /*- ifnull(mb.mb,0)*/
             - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

             IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

             IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             AS masuk,

             IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) AS masuk_rp,

             IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) /*+ ifnull(mb2.mb,0)*/
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

             IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) /*+ ifnull(mb2.mbrp,0)*/
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item
    
    WHERE i.tipe="Persediaan"
/*========================================================================================================================*/

     ) a
GROUP BY a.grp,a.kustom10
)a`;
  selectSql += ' WHERE ' + whereQuery + ' order by a.grp,a.no_item;';
  const [data] = await dbEnt
    .query(aw, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(ak, {
        replacements: {
          akhir: params.param3 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(period))
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(awalmutasi))
    .then(() => dbEnt.query(akhirmutasi))
    .then(() => dbEnt.query(selectSql));
  return [data];
};
const rpMPperGudang = async (ent, params) => {
  const dbPools = await initializeBranchConnections();
  const dbEnt = dbPools.pools[ent];
  if (!dbEnt) {
    throw new Error("Invalid 'ent' Value");
  }
  const whereQuery = await generateWhereQuery(params);
  const aw = `SET @aw=:awal;`;
  const ak = `SET @ak=:akhir;`;
  const period = `SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`;
  const awal = `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`;
  const akhir = `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`;
  const awalmutasi = `SET @awalmutasi = @aw;`;
  const akhirmutasi = `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
  selectSql = `SELECT a.*,
       (a.awal + a.masuk - a.keluar) AS akhir,
       (a.awal_rp + a.masuk_rp - a.keluar_rp) AS akhir_rp
FROM (
      SELECT i.grp,
             i.no_item,
             i.nama_item,
             i.satuan,
             i.kustom10,
             (SELECT nama_gudang FROM tb_m_gudang WHERE kode_gudang=:gudang)
             AS gudang, 
             CAST(IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
             IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) - IFNULL(mb.mb,0)
             + IFNULL(mbt.mb,0) - IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS DECIMAL (18, 4)) AS awal,

             CAST(IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0)
             + IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0)
             - IFNULL(mb.mbrp,0) + IFNULL(mbt.mbrp,0)
             - IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS DECIMAL (18, 4)) AS awal_rp,

             CAST(IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + IFNULL(psplus2.ps, 0)
             + IFNULL(mb2t.mb,0) AS DECIMAL (18, 4)) AS masuk,

             CAST(IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + IFNULL(
             psplus2.psrp, 0) + IFNULL(mb2t.mbrp,0) AS DECIMAL (18, 4)) AS masuk_rp,

             CAST(IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) + IFNULL(mb2.mb,0)
             + IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS DECIMAL (18, 4)) AS keluar,

             CAST(IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) + IFNULL(mb2.mbrp,0)
             + IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0)) AS DECIMAL (18, 4)) AS keluar_rp

      FROM tb_m_item i 
           
/*========================================================================================================================*/

           /* Hitung saldo awal sesuai periode terakhir */

           LEFT OUTER JOIN
           (
            SELECT s.kode_item,
                   SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                   IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(
                   s.ps, 0)) AS awal,
                   SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(
                   s.kb_rp, 0) + IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) +
                   IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp
            FROM tb_stok s
            WHERE periode = @period
            AND s.kode_gudang=:gudang 
            GROUP BY s.kode_item
           ) s ON s.kode_item = i.kode_item

/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.status <> "Terbuka"
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) pb ON pb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir)
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psb ON psb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awal AND @akhir
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) kb ON kb.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) tbca ON tbca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) tbcu ON tbcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) sjca ON sjca.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) sjcu ON sjcu.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awal AND @akhir
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) mpb ON mpb.kode_item = i.kode_item


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                   SUM(IFNULL(d.jumlah_rp, 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) ps ON ps.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awal AND @akhir
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psmin ON psmin.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awal AND @akhir)
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psplus ON psplus.kode_item = i.kode_item

	    LEFT OUTER JOIN
	    (
            SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb,
		     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
	     FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
	     WHERE (m.tgl_mb BETWEEN @awal AND @akhir)
	     AND m.kode_gudang=:gudang 
	     GROUP BY d.kode_item) mb ON mb.kode_item=i.kode_item
	     LEFT OUTER JOIN
	     (
            SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb,
                   SUM(IFNULL(d.jumlah_rp,0))AS mbrp
	     FROM tb_d_mb d
            LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
            WHERE (m.tgl_mb BETWEEN @awal AND @akhir)
            AND m.kode_tujuan=:gudang 
            GROUP BY d.kode_item) mbt ON mbt.kode_item=i.kode_item
/*========================================================================================================================*/

           /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) pbrp
            FROM tb_d_lpb d
                 LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
            WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.status <> "Terbuka"
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) pb2 ON pb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
            FROM tb_d_lpsb d
                 LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
            WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi)
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psb2 ON psb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                   IF(IFNULL(d.kode_lpb,'')<>'',
                      SUM(IFNULL(d.jumlah_rp, 0)),
                      SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
            FROM tb_d_lkb d
                 LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
            WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) kb2 ON kb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) tbca2 ON tbca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
            FROM tb_d_ttb d
                 LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) tbcu2 ON tbcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) sjca2 ON sjca2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                   SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
            FROM tb_d_sj d
                 LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                 LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
            WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang'
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) sjcu2 ON sjcu2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                   SUM(IFNULL(IF(d.include='I',d.jumlah_rp-(d.pajak_mu*kurs_pajak),d.jumlah_rp),0)) mpbrp
            FROM tb_d_mpb d
                 LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
            WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) mpb2 ON mpb2.kode_item = i.kode_item

           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psmin2 ON psmin2.kode_item = i.kode_item 


           LEFT OUTER JOIN
           (
            SELECT d.kode_item,
                   SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                   SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
            FROM tb_d_ps d
                 LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
            WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi)
	     AND m.kode_gudang=:gudang 
            GROUP BY d.kode_item
           ) psplus2 ON psplus2.kode_item = i.kode_item

	    LEFT OUTER JOIN
	    (
            SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb,
		     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
	     FROM tb_d_mb d
		LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
	     WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi)
	     AND m.kode_gudang=:gudang 
	     GROUP BY d.kode_item) mb2 ON mb2.kode_item=i.kode_item
	     LEFT OUTER JOIN
	     (
            SELECT d.kode_item,SUM(IFNULL(d.qty_std,0))AS mb,
                   SUM(IFNULL(d.jumlah_rp,0))AS mbrp
	     FROM tb_d_mb d
            LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
            WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi)
            AND m.kode_tujuan=:gudang 
            GROUP BY d.kode_item) mb2t ON mb2t.kode_item=i.kode_item

    WHERE i.tipe="Persediaan"
/*========================================================================================================================*/

     ) a`;
  selectSql += ' WHERE ' + whereQuery + ' order by a.grp,a.no_item;';
  const [data] = await dbEnt
    .query(aw, {
      replacements: {
        awal: params.param2,
      },
    })
    .then(() =>
      dbEnt.query(ak, {
        replacements: {
          akhir: params.param3 + ' 23:59:59',
        },
      }),
    )
    .then(() => dbEnt.query(period))
    .then(() => dbEnt.query(awal))
    .then(() => dbEnt.query(akhir))
    .then(() => dbEnt.query(awalmutasi))
    .then(() => dbEnt.query(akhirmutasi))
    .then(() =>
      dbEnt.query(selectSql, {
        replacements: {
          gudang: params.param4,
        },
      }),
    );
  return [data];
};
module.exports = {
  quItem,
  rpMutasiPersediaan,
  rpMutasiKlp,
  rpMPperGudang,
};
