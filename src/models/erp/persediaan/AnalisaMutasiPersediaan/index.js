const { initializeBranchConnections } = require("../../../../config/orm");


const ListAnalisaMutasiPersediaan = async (ent, params) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let filters = `AND i.tipe="Persediaan" and i.status like "%${(params.param11) === 'all' ? '' : params.param11}%"`;
    let diakuiFilter = `AND m.STATUS <> "Terbuka"`;
    let selectSql = ``;
    let conditions = [];
    const quFaktur = `SELECT 
        (SELECT nama_divisi FROM tb_perusahaan LIMIT 1) cabang, a.nama_gudang,
        a.no_item, a.nama_item, a.satuan, a.grp, a.kustom10, a.kustom4,
        TRIM(a.kustom9) pilihan1, 
        TRIM(a.kustom8) pilihan2, 
        TRIM(a.kustom7) pilihan3, 
        TRIM(a.kustom6) pilihan4, 
        TRIM(a.kustom5) pilihan5,
        a.awal, 
        CASE 
            WHEN a.grp='CAT' OR a.grp='KAYU' THEN 
                    CAST(a.awal*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1)) 
                    AS DECIMAL(18,4))             
            WHEN a.grp='ASBES' THEN 
                    CAST(a.awal*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1)) 
                    AS DECIMAL(18,4))     
            ELSE a.awal
        END AS awal_qu,    
        a.awal_rp,
        a.masuk,
        CASE 
            WHEN a.grp='CAT' OR a.grp='KAYU' THEN 
                    CAST(a.masuk*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1)) 
                    AS DECIMAL(18,4))             
            WHEN a.grp='ASBES' THEN 
                    CAST(a.masuk*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1)) 
                    AS DECIMAL(18,4))     
            ELSE a.masuk
        END AS masuk_qu,
        a.masuk_rp,
        a.keluar,
        CASE 
            WHEN a.grp='CAT' OR a.grp='KAYU' THEN 
                    CAST(a.keluar*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1)) 
                    AS DECIMAL(18,4))              
            WHEN a.grp='ASBES' THEN 
                    CAST(a.keluar*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1)) 
                    AS DECIMAL(18,4))     
            ELSE a.keluar
        END AS keluar_qu,
        a.keluar_rp,
        (a.awal + a.masuk - a.keluar) AS akhir,
        CASE 
            WHEN a.grp='CAT' OR a.grp='KAYU' THEN 
                    CAST((a.awal + a.masuk - a.keluar)*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1)) 
                    AS DECIMAL(18,4))                          
            WHEN a.grp='ASBES' THEN 
                    CAST((a.awal + a.masuk - a.keluar)*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1)) 
                    AS DECIMAL(18,4))     
            ELSE (a.awal + a.masuk - a.keluar)
        END AS akhir_qu,
        (a.awal_rp + a.masuk_rp - a.keluar_rp) AS akhir_rp

        FROM 
        (
        SELECT i.no_item, i.nama_item, i.satuan, i.grp, i.kustom10, i.kustom4, 
                i.kustom9, i.kustom8, i.kustom7, i.kustom6, i.kustom5,
                i.liter, udf_berat_item(i.kode_item,0) AS berat, g.nama_gudang,       
            
                    IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
                    IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) - IFNULL(mb.mb,0) + IFNULL(mbt.mb,0) -
                    IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

                    IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0) +
                    IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0) - IFNULL(mb.mbrp,0) + IFNULL(mbt.mbrp,0) -
                    IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

                    IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) + 
                    IFNULL(psplus2.ps, 0) + IFNULL(mbt2.mb,0) AS masuk,

                    IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) + 
                    IFNULL(psplus2.psrp, 0) + IFNULL(mbt2.mbrp,0) AS masuk_rp,

                    IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) + IFNULL(mb2.mb,0) +
                    IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) + ABS(IFNULL(psmin2.ps, 0)) AS keluar,

                    IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) + IFNULL(mb2.mbrp,0) +
                    IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) + ABS(IFNULL(psmin2.psrp, 0))AS keluar_rp

            FROM tb_m_item i 
            LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang IS NOT NULL     
        /*========================================================================================================================*/

                /* Hitung saldo awal sesuai periode terakhir */

                LEFT OUTER JOIN
                (
                    SELECT s.kode_item, s.kode_gudang,
                        SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                        IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(s.ps, 0)) AS awal,
                        SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(s.kb_rp, 0) + 
                        IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) + IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp                   
                    FROM tb_stok s
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = s.kode_item                
                    WHERE s.periode = @period #P1#
                    GROUP BY s.kode_item, s.kode_gudang
                ) s ON s.kode_item = i.kode_item AND s.kode_gudang=g.kode_gudang

        /*========================================================================================================================*/

                /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                        SUM(IFNULL(d.jumlah_rp, 0)) pbrp
                    FROM tb_d_lpb d
                        LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) ${diakuiFilter} #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) pb ON pb.kode_item = i.kode_item AND pb.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                    FROM tb_d_lpsb d
                        LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psb ON psb.kode_item = i.kode_item AND psb.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                        IF(IFNULL(d.kode_lpb,'')<>'',
                            SUM(IFNULL(d.jumlah_rp, 0)),
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                    FROM tb_d_lkb d
                        LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_lkb BETWEEN @awal AND @akhir #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) kb ON kb.kode_item = i.kode_item AND kb.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                        SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                    FROM tb_d_ttb d
                        LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) tbca ON tbca.kode_item = i.kode_item AND tbca.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                    FROM tb_d_ttb d
                        LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) tbcu ON tbcu.kode_item = i.kode_item AND tbcu.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                        SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                    FROM tb_d_sj d
                        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) sjca ON sjca.kode_item = i.kode_item AND sjca.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                    FROM tb_d_sj d
                        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) sjcu ON sjcu.kode_item = i.kode_item AND sjcu.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                        SUM(IFNULL(d.jumlah_rp, 0)) mpbrp
                    FROM tb_d_mpb d
                        LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_mpb BETWEEN @awal AND @akhir #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) mpb ON mpb.kode_item = i.kode_item AND mpb.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                        SUM(IFNULL(d.jumlah_rp, 0)) psrp
                    FROM tb_d_ps d
                        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ps BETWEEN @awal AND @akhir #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) ps ON ps.kode_item = i.kode_item AND ps.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                        SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                    FROM tb_d_ps d
                        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ps BETWEEN @awal AND @akhir #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psmin ON psmin.kode_item = i.kode_item AND psmin.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                        SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                    FROM tb_d_ps d
                        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_ps BETWEEN @awal AND @akhir) #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psplus ON psplus.kode_item = i.kode_item AND psplus.kode_gudang = g.kode_gudang

            LEFT OUTER JOIN
            (
                    SELECT d.kode_item, m.kode_gudang, 
                        SUM(IFNULL(d.qty_std,0))AS mb,
                SUM(IFNULL(d.jumlah_rp,0))AS mbrp
                FROM tb_d_mb d
                LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
                WHERE (m.tgl_mb BETWEEN @awal AND @akhir) #P1#
                GROUP BY d.kode_item, m.kode_gudang
            ) mb ON mb.kode_item=i.kode_item  AND mb.kode_gudang = g.kode_gudang

            LEFT OUTER JOIN
            (
                    SELECT d.kode_item, m.kode_tujuan kode_gudang, 
                        SUM(IFNULL(d.qty_std,0))AS mb,
                SUM(IFNULL(d.jumlah_rp,0))AS mbrp
                FROM tb_d_mb d
                LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
                WHERE (m.tgl_mb BETWEEN @awal AND @akhir) #P1#
                GROUP BY d.kode_item, m.kode_tujuan
            ) mbt ON mbt.kode_item=i.kode_item  AND mbt.kode_gudang = g.kode_gudang
                    
        /*========================================================================================================================*/

                /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                        SUM(IFNULL(d.jumlah_rp, 0)) pbrp
                    FROM tb_d_lpb d
                        LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) ${diakuiFilter} #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) pb2 ON pb2.kode_item = i.kode_item AND pb2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
                    FROM tb_d_lpsb d
                        LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi) #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psb2 ON psb2.kode_item = i.kode_item AND psb2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                        IF(IFNULL(d.kode_lpb,'')<>'',
                            SUM(IFNULL(d.jumlah_rp, 0)),
                            SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
                    FROM tb_d_lkb d
                        LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) kb2 ON kb2.kode_item = i.kode_item AND kb2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                        SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
                    FROM tb_d_ttb d
                        LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) tbca2 ON tbca2.kode_item = i.kode_item AND tbca2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
                    FROM tb_d_ttb d
                        LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) tbcu2 ON tbcu2.kode_item = i.kode_item AND tbcu2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                        SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
                    FROM tb_d_sj d
                        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) sjca2 ON sjca2.kode_item = i.kode_item AND sjca2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                        SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
                    FROM tb_d_sj d
                        LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                        LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang' #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) sjcu2 ON sjcu2.kode_item = i.kode_item AND sjcu2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                        SUM(IFNULL(d.jumlah_rp, 0)) mpbrp
                    FROM tb_d_mpb d
                        LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) mpb2 ON mpb2.kode_item = i.kode_item AND mpb2.kode_gudang = g.kode_gudang

                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                        SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
                    FROM tb_d_ps d
                        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psmin2 ON psmin2.kode_item = i.kode_item AND psmin2.kode_gudang = g.kode_gudang


                LEFT OUTER JOIN
                (
                    SELECT d.kode_item, m.kode_gudang,
                        SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                        SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
                    FROM tb_d_ps d
                        LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                        LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item                
                    WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi) #P1#
                    GROUP BY d.kode_item, m.kode_gudang
                ) psplus2 ON psplus2.kode_item = i.kode_item AND psplus2.kode_gudang = g.kode_gudang

            LEFT OUTER JOIN
            (
                    SELECT d.kode_item, m.kode_gudang, 
                        SUM(IFNULL(d.qty_std,0))AS mb,
                SUM(IFNULL(d.jumlah_rp,0))AS mbrp
                FROM tb_d_mb d
                LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
                WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi) #P1#
                GROUP BY d.kode_item, m.kode_gudang
            ) mb2 ON mb2.kode_item=i.kode_item  AND mb2.kode_gudang = g.kode_gudang

            LEFT OUTER JOIN
            (
                    SELECT d.kode_item, m.kode_tujuan kode_gudang, 
                        SUM(IFNULL(d.qty_std,0))AS mb,
                SUM(IFNULL(d.jumlah_rp,0))AS mbrp
                FROM tb_d_mb d
                LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item 
                WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi) ${filters}
                GROUP BY d.kode_item, m.kode_tujuan
            ) mbt2 ON mbt2.kode_item=i.kode_item  AND mbt2.kode_gudang = g.kode_gudang

        WHERE i.kode_item IS NOT NULL ${filters}
            
        /*========================================================================================================================*/

            ) a `;
    const quMurni = `SELECT 
   (SELECT nama_divisi FROM tb_perusahaan LIMIT 1) cabang, a.nama_gudang,
   a.no_item, a.nama_item, a.satuan, a.grp, a.kustom10, a.kustom4,
   TRIM(a.kustom9) pilihan1,
   TRIM(a.kustom8) pilihan2,
   TRIM(a.kustom7) pilihan3,
   TRIM(a.kustom6) pilihan4,
   TRIM(a.kustom5) pilihan5,
   a.awal,
   CASE
     WHEN a.grp='CAT' OR a.grp='KAYU' THEN
            CAST(a.awal*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1))
            AS DECIMAL(18,4))
     WHEN a.grp='ASBES' THEN
            CAST(a.awal*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1))
            AS DECIMAL(18,4))
     ELSE a.awal
   END AS awal_qu,
   a.awal_rp,
   a.masuk,
   CASE
     WHEN a.grp='CAT' OR a.grp='KAYU' THEN
            CAST(a.masuk*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1))
            AS DECIMAL(18,4))
     WHEN a.grp='ASBES' THEN
            CAST(a.masuk*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1))
            AS DECIMAL(18,4))
     ELSE a.masuk
   END AS masuk_qu,
   a.masuk_rp,
   a.keluar,
   CASE
     WHEN a.grp='CAT' OR a.grp='KAYU' THEN
            CAST(a.keluar*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1))
            AS DECIMAL(18,4))
     WHEN a.grp='ASBES' THEN
            CAST(a.keluar*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1))
            AS DECIMAL(18,4))
     ELSE a.keluar
   END AS keluar_qu,
   a.keluar_rp,
   (a.awal + a.masuk - a.keluar) AS akhir,
   CASE
     WHEN a.grp='CAT' OR a.grp='KAYU' THEN
            CAST((a.awal + a.masuk - a.keluar)*IF(IFNULL(a.liter,1)=0,1,IFNULL(a.liter,1))
            AS DECIMAL(18,4))
     WHEN a.grp='ASBES' THEN
            CAST((a.awal + a.masuk - a.keluar)*IF(IFNULL(a.berat,1)=0,1,IFNULL(a.berat,1))
            AS DECIMAL(18,4))
     ELSE (a.awal + a.masuk - a.keluar)
   END AS akhir_qu,
   (a.awal_rp + a.masuk_rp - a.keluar_rp) AS akhir_rp

FROM
(
       SELECT i.no_item, i.nama_item, i.satuan, i.grp, i.kustom10, i.kustom4,
          i.kustom9, i.kustom8, i.kustom7, i.kustom6, i.kustom5,
          i.liter,  udf_berat_item(i.kode_item,0) AS berat, i.nama_gudang,

            IFNULL(s.awal, 0) + IFNULL(pb.pb, 0) + IFNULL(psb.psb, 0) + IFNULL(tbca.tb, 0) + IFNULL(tbcu.tb, 0) +
            IFNULL(ps.ps, 0) - IFNULL(kb.kb, 0) - IFNULL(mpb.mpb, 0) - IFNULL(mb.mb,0) + IFNULL(mbt.mb,0) -
            IFNULL(sjcu.sj, 0) - IFNULL(sjca.sj, 0) AS awal,

            IFNULL(s.awal_rp, 0) + IFNULL(pb.pbrp, 0) + IFNULL(psb.psbrp, 0) + IFNULL(tbca.tbrp, 0) + IFNULL(tbcu.tbrp, 0) +
            IFNULL(ps.psrp, 0) - IFNULL(kb.kbrp, 0) - IFNULL(mpb.mpbrp, 0) - IFNULL(mb.mbrp,0) + IFNULL(mbt.mbrp,0) -
            IFNULL(sjcu.sjrp, 0) - IFNULL(sjca.sjrp, 0) AS awal_rp,

            IFNULL(pb2.pb, 0) + IFNULL(psb2.psb, 0) + IFNULL(tbca2.tb, 0) + IFNULL(tbcu2.tb, 0) /*+*/
            /*IFNULL(psplus2.ps, 0) + IFNULL(mbt2.mb,0)*/ AS masuk,

            IFNULL(pb2.pbrp, 0) + IFNULL(psb2.psbrp, 0) + IFNULL(tbca2.tbrp, 0) + IFNULL(tbcu2.tbrp, 0) /*+*/
            /*IFNULL(psplus2.psrp, 0) + IFNULL(mbt2.mbrp,0)*/ AS masuk_rp,

            IFNULL(kb2.kb, 0) + IFNULL(mpb2.mpb, 0) + /*IFNULL(mb2.mb,0) +*/
            IFNULL(sjcu2.sj, 0) + IFNULL(sjca2.sj, 0) /*+ ABS(IFNULL(psmin2.ps, 0))*/ AS keluar,

            IFNULL(kb2.kbrp, 0) + IFNULL(mpb2.mpbrp, 0) + /*IFNULL(mb2.mbrp,0) +*/
            IFNULL(sjcu2.sjrp, 0) + IFNULL(sjca2.sjrp, 0) /*+ ABS(IFNULL(psmin2.psrp, 0))*/ AS keluar_rp
        FROM
       (
       SELECT 
              i.kode_item,i.no_item, i.nama_item, i.satuan, i.grp, i.kustom10, i.kustom4,
              i.kustom9, i.kustom8, i.kustom7, i.kustom6, i.kustom5,
              i.liter, g.nama_gudang, g.kode_gudang
              
       FROM tb_m_item i
       LEFT OUTER JOIN tb_m_gudang g ON g.kode_gudang IS NOT NULL
       /*========================================================================================================================*/
       /* Hitung saldo awal sesuai periode terakhir */

       WHERE i.kode_item IS NOT NULL ${filters}

       /*========================================================================================================================*/
       )i
       /*========================================================================================================================*/

       /* Hitung saldo awal sesuai periode terakhir */

       LEFT OUTER JOIN
       (
              SELECT s.kode_item, s.kode_gudang,
                     SUM(IFNULL(s.awal, 0) + IFNULL(s.pb, 0) + IFNULL(s.psb, 0) + IFNULL(s.kb, 0) +
                     IFNULL(s.mb, 0) + IFNULL(s.tb, 0) + IFNULL(s.sj, 0) + IFNULL(s.rbb, 0) + IFNULL(s.ps, 0)) AS awal,
                     SUM(IFNULL(s.awal_rp, 0) + IFNULL(s.pb_rp, 0) + IFNULL(s.psb_rp, 0) + IFNULL(s.kb_rp, 0) +
                     IFNULL(s.mb_rp, 0) + IFNULL(s.tb_rp, 0) + IFNULL(s.sj_rp, 0) + IFNULL(s.rbb_rp, 0) + IFNULL(s.ps_rp, 0)) AS awal_rp      

              FROM tb_stok s
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = s.kode_item
              WHERE s.periode = @period #P1#
              GROUP BY s.kode_item, s.kode_gudang
       ) s ON s.kode_item = i.kode_item AND s.kode_gudang=i.kode_gudang

       /*========================================================================================================================*/

       /* Hitung total mutasi persediaan dari tgl. akhir periode + 1 s/d tgl.awal sesuai parameter - 1 */

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                     SUM(IFNULL(d.jumlah_rp, 0)) pbrp
              FROM tb_d_lpb d
                     LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_lpb BETWEEN @awal AND @akhir) AND m.STATUS <> "Terbuka" #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) pb ON pb.kode_item = i.kode_item AND pb.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
              FROM tb_d_lpsb d
                     LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_lpsb BETWEEN @awal AND @akhir) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psb ON psb.kode_item = i.kode_item AND psb.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                     IF(IFNULL(d.kode_lpb,'')<>'',
                     SUM(IFNULL(d.jumlah_rp, 0)),
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
              FROM tb_d_lkb d
                     LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_lkb BETWEEN @awal AND @akhir #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) kb ON kb.kode_item = i.kode_item AND kb.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                     SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
              FROM tb_d_ttb d
                     LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) tbca ON tbca.kode_item = i.kode_item AND tbca.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
              FROM tb_d_ttb d
                     LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ttb BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) tbcu ON tbcu.kode_item = i.kode_item AND tbcu.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                     SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
              FROM tb_d_sj d
                     LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)='cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) sjca ON sjca.kode_item = i.kode_item AND sjca.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
              FROM tb_d_sj d
                     LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_sj BETWEEN @awal AND @akhir AND LOWER(c.tipe)<>'cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) sjcu ON sjcu.kode_item = i.kode_item AND sjcu.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                     SUM(IFNULL(d.jumlah_rp, 0)) mpbrp
              FROM tb_d_mpb d
                     LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_mpb BETWEEN @awal AND @akhir #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) mpb ON mpb.kode_item = i.kode_item AND mpb.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) ps,
                     SUM(IFNULL(d.jumlah_rp, 0)) psrp
              FROM tb_d_ps d
                     LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ps BETWEEN @awal AND @akhir #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) ps ON ps.kode_item = i.kode_item AND ps.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                     SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
              FROM tb_d_ps d
                     LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ps BETWEEN @awal AND @akhir #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psmin ON psmin.kode_item = i.kode_item AND psmin.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                     SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
              FROM tb_d_ps d
                     LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_ps BETWEEN @awal AND @akhir) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psplus ON psplus.kode_item = i.kode_item AND psplus.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(d.qty_std,0))AS mb,
                     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
              FROM tb_d_mb d
                     LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_mb BETWEEN @awal AND @akhir) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) mb ON mb.kode_item=i.kode_item  AND mb.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_tujuan kode_gudang,
                     SUM(IFNULL(d.qty_std,0))AS mb,
                     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
              FROM tb_d_mb d
                     LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_mb BETWEEN @awal AND @akhir) #P1#
              GROUP BY d.kode_item, m.kode_tujuan
       ) mbt ON mbt.kode_item=i.kode_item  AND mbt.kode_gudang = i.kode_gudang

       /*========================================================================================================================*/

       /* Hitung total mutasi persediaan dari tgl awal s/d akhir sesuai parameter */

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) pb,
                     SUM(IFNULL(d.jumlah_rp, 0)) pbrp
              FROM tb_d_lpb d
                     LEFT OUTER JOIN tb_m_lpb m ON m.kode_lpb = d.kode_lpb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_lpb BETWEEN @awalmutasi AND @akhirmutasi) AND m.STATUS <> "Terbuka" #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) pb2 ON pb2.kode_item = i.kode_item AND pb2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) psb,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) psbrp
              FROM tb_d_lpsb d
                     LEFT OUTER JOIN tb_m_lpsb m ON m.kode_lpsb = d.kode_lpsb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_lpsb BETWEEN @awalmutasi AND @akhirmutasi) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psb2 ON psb2.kode_item = i.kode_item AND psb2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) kb,
                     IF(IFNULL(d.kode_lpb,'')<>'',
                     SUM(IFNULL(d.jumlah_rp, 0)),
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4)))) kbrp
              FROM tb_d_lkb d
                     LEFT OUTER JOIN tb_m_lkb m ON m.kode_lkb = d.kode_lkb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_lkb BETWEEN @awalmutasi AND @akhirmutasi #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) kb2 ON kb2.kode_item = i.kode_item AND kb2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                     SUM(IFNULL(d.jumlah_rp,0)) AS tbrp
              FROM tb_d_ttb d
                     LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) tbca2 ON tbca2.kode_item = i.kode_item AND tbca2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS tb,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS tbrp
              FROM tb_d_ttb d
                     LEFT OUTER JOIN tb_m_ttb m ON m.kode_ttb = d.kode_ttb
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ttb BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) tbcu2 ON tbcu2.kode_item = i.kode_item AND tbcu2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                     SUM(IFNULL(d.jumlah_rp, 0)) AS sjrp
              FROM tb_d_sj d
                     LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)='cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) sjca2 ON sjca2.kode_item = i.kode_item AND sjca2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) AS sj,
                     SUM(CONVERT(IFNULL(d.hpp, 0) *CONVERT( IFNULL(d.qty_std, 0),DECIMAL(18,4)),DECIMAL(18,4))) AS sjrp
              FROM tb_d_sj d
                     LEFT OUTER JOIN tb_m_sj m ON m.kode_sj = d.kode_sj
                     LEFT OUTER JOIN tb_m_cust c ON c.kode_cust = m.kode_cust
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_sj BETWEEN @awalmutasi AND @akhirmutasi AND LOWER(c.tipe)<>'cabang' #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) sjcu2 ON sjcu2.kode_item = i.kode_item AND sjcu2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(CONVERT(IFNULL(d.qty_std, 0),DECIMAL(18,4))) mpb,
                     SUM(IFNULL(d.jumlah_rp, 0)) mpbrp
              FROM tb_d_mpb d
                     LEFT OUTER JOIN tb_m_mpb m ON m.kode_mpb = d.kode_mpb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_mpb BETWEEN @awalmutasi AND @akhirmutasi #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) mpb2 ON mpb2.kode_item = i.kode_item AND mpb2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(IF (d.qty_std < 0, ABS(d.qty_std), 0), 0)) ps,
                     SUM(IFNULL(IF (d.jumlah_rp < 0, ABS(d.jumlah_rp), 0), 0)) psrp
              FROM tb_d_ps d
                     LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psmin2 ON psmin2.kode_item = i.kode_item AND psmin2.kode_gudang = i.kode_gudang


       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(IF (d.qty_std > 0, d.qty_std, 0), 0)) ps,
                     SUM(IFNULL(IF (d.jumlah_rp > 0, d.jumlah_rp, 0), 0)) psrp
              FROM tb_d_ps d
                     LEFT OUTER JOIN tb_m_ps m ON m.kode_ps = d.kode_ps
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_ps BETWEEN @awalmutasi AND @akhirmutasi) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) psplus2 ON psplus2.kode_item = i.kode_item AND psplus2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_gudang,
                     SUM(IFNULL(d.qty_std,0))AS mb,
                     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
              FROM tb_d_mb d
                     LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi) #P1#
              GROUP BY d.kode_item, m.kode_gudang
       ) mb2 ON mb2.kode_item=i.kode_item  AND mb2.kode_gudang = i.kode_gudang

       LEFT OUTER JOIN
       (
              SELECT d.kode_item, m.kode_tujuan kode_gudang,
                     SUM(IFNULL(d.qty_std,0))AS mb,
                     SUM(IFNULL(d.jumlah_rp,0))AS mbrp
              FROM tb_d_mb d
                     LEFT OUTER JOIN tb_m_mb m ON m.kode_mb = d.kode_mb
                     LEFT OUTER JOIN tb_m_item i ON i.kode_item = d.kode_item
              WHERE (m.tgl_mb BETWEEN @awalmutasi AND @akhirmutasi) ${filters}
              GROUP BY d.kode_item, m.kode_tujuan
       ) mbt2 ON mbt2.kode_item=i.kode_item  AND mbt2.kode_gudang = i.kode_gudang
) a `;
    selectSql = quFaktur;
    if (params.param17 === 'intern') {
        selectSql = quMurni;
    }
    
    if (params.param18 === 'diakui') {
        diakuiFilter = '';
    }
    const setAw = `SET @aw=:aw;`;
    const setAk = `SET @ak=:ak;`;
    const setPeriode = `SET @period=(SELECT periode FROM tb_periode WHERE akhir<@aw ORDER BY akhir DESC LIMIT 1);`;
    const setAwal = `SET @awal  =(SELECT DATE(ADDDATE(akhir, INTERVAL 1 DAY)) FROM tb_periode WHERE periode=@period);`;
    const setAkhir = `SET @akhir =(SELECT(ADDDATE(ADDDATE(ADDDATE(ADDDATE(DATE(@aw), INTERVAL -1 DAY), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND)));`;
    const awalMutasi = `SET @awalmutasi = @aw;`;
    const akhirMutasi = `SET @akhirmutasi= (SELECT ADDDATE(ADDDATE(ADDDATE(DATE(@ak), INTERVAL 23 HOUR), INTERVAL 59 MINUTE), INTERVAL 59 SECOND));`;
    //stok awal
    if (params.param4 !== 'all') {
        conditions.push(` a.awal ${params.param4} 0 ${params.param3} a.awal_rp ${params.param4} 0 `);
    }
    //mutasi
    if (params.param6 !== 'all') {
        conditions.push(` ${params.param5} (a.keluar ${params.param6} 0 ${params.param5} a.masuk ${params.param6} 0)`);
    }
    //stok akhir
    if (params.param8 !== 'all') {
        conditions.push(` ${params.param7} (a.awal + a.masuk - a.keluar) ${params.param8} 0`);
    }
    // Nilai Persediaan Akhir
    if (params.param10 !== 'all') {
        conditions.push(` ${params.param9} (a.awal_rp + a.masuk_rp - a.keluar_rp) ${params.param10} 0`);
    }
    if (conditions.length > 0) {
        selectSql = selectSql + ' WHERE (' + conditions.join('') + ') ';
    }
    let filter_data = [];
    if (params.param12 !== 'all') {
        filter_data.push(`i.grp LIKE "%${params.param12}%"`);
    }
    if (params.param13 !== 'all') {
        filter_data.push(`i.kustom10 LIKE "%${params.param13}%"`);
    }
    if (params.param14 !== 'all') {
        filter_data.push(`i.kustom4 LIKE "%${params.param14}%"`);
    }
    if (params.param15 !== 'all') {
        filter_data.push(`(i.no_item LIKE "%${params.param15.split(',').map((no_item) => `'${no_item}'`).join(', ')}%")`);
    }
    if (params.param16 !== 'all') {
        filter_data.push(`(i.nama_item IN (${params.param16.split(',').map((nama_item) => `'${nama_item}'`).join(', ')}))`);
    }
    
    if (filter_data.length > 0) {
        filters += ' AND' + filter_data.join(' OR');
    }

    // selectSql = selectSql.replace(':filter_data', filters);
    selectSql += ` ORDER BY a.grp,a.no_item;`;
    await dbEnt.query(setAw, {replacements: { aw: params.param1}});
    await dbEnt.query(setAk, {replacements: { ak: `${params.param2} 23:59:59`}});
    await dbEnt.query(setPeriode);
    await dbEnt.query(setAwal);
    await dbEnt.query(setAkhir);
    await dbEnt.query(awalMutasi);
    await dbEnt.query(akhirMutasi);
    return await dbEnt.query(selectSql);
}

module.exports = {
    ListAnalisaMutasiPersediaan,
};