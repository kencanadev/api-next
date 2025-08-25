const moment = require("moment");
const winston = require("winston");
const path = require("path");
const { createBranchDBPools } = require("../../../config/fasdbs");
const { initializeBranchConnections } = require("../../../config/orm");

const formattedDate = moment().format("DD-MM-YYYY");
const logDirectory = path.join(__dirname, "..", "..", "..", "middleware", "logs");

winston.add(
    new winston.transports.File({
        filename: path.join(logDirectory, `${formattedDate}.log`),
    })
);

const getDetailReimbursement = async (body) => {
    const ent = body.entitas;
    const selectSql = `SELECT * FROM tb_d_jurnal_hris_klaim ${body.param}`;

    const dbPools = await initializeBranchConnections();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(selectSql);
};

const patchDetailReimbursement = async (body) => {
    const ent = body.entitas;

    let SqlQuery;

    if (body.proses === "N") {
        SqlQuery = `UPDATE tb_d_jurnal_hris_klaim SET proses = '${body.proses}', userid_proses = NULL, tgl_proses = NULL WHERE kode_dokumen = '${body.kode_dokumen}' AND id_dokumen = '${body.id_dokumen}'`;
    } else {
        SqlQuery = `UPDATE tb_d_jurnal_hris_klaim SET proses = '${body.proses}', userid_proses = '${body.userid_proses}', tgl_proses = '${body.tgl_proses}' WHERE kode_dokumen = '${body.kode_dokumen}' AND id_dokumen = '${body.id_dokumen}'`;
    }

    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(SqlQuery);
};

const patchExportId = async (body) => {
    const ent = body.entitas;

    let SqlQuery;

    SqlQuery = `UPDATE tb_d_jurnal_hris_klaim SET export_id = '${body.export_id}' WHERE kode_dokumen = '${body.kode_dokumen}' AND id_dokumen = '${body.id_dokumen}'`;

    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(SqlQuery);
};

const patchTglCair = async (body) => {
    const ent = body.entitas;

    let SqlQuery;

    if (body.cair === "N") {
        SqlQuery = `UPDATE tb_d_jurnal_hris_klaim SET cair = '${body.cair}', tgl_cair = NULL, userid_cair = NULL WHERE kode_dokumen = '${body.kode_dokumen}' AND id_dokumen = '${body.id_dokumen}'`;
    } else {
        SqlQuery = `UPDATE tb_d_jurnal_hris_klaim SET cair = '${body.cair}', tgl_cair = '${body.tgl_cair}', userid_cair = '${body.userid_cair}' WHERE kode_dokumen = '${body.kode_dokumen}' AND id_dokumen = '${body.id_dokumen}'`;
    }

    const dbPools = await createBranchDBPools();
    const dbEnt = await dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    return dbEnt.query(SqlQuery);
};

const postSimpanReimbursement = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
      INSERT INTO tb_m_keuangan_hris_klaim (
        kode_dokumen, dokumen, nama_dokumen, tipe_dokumen, tgl_dokumen,
        tgl_valuta, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan,
        userid, tgl_update
        ) VALUES (
          '${body.kode_dokumen}', '${body.dokumen}', '${body.nama_dokumen}', 
          '${body.tipe_dokumen}', '${body.tgl_dokumen}', '${body.tgl_valuta}', 
          '${body.kurs}', '${body.debet_rp}', '${body.kredit_rp}', '${body.jumlah_rp}', 
          '${body.jumlah_mu}', '${body.catatan}', '${body.userid}', '${body.tgl_update}'
          )`;

        const headerResult = await connection.query(SqlQueryHeader);

        const SqlQueryCekDetailReimRequest = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE reimrequest_id = ?`;

        for (const detail of body.detail) {
            const [existingDetail] = await connection.query(SqlQueryCekDetailReimRequest, [detail.reimrequest_id]);

            if (!existingDetail.length) {
                const SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reim_receiptdate, reqcancel_no, requestdate, approval_status, approved_date,
            reim_startdate, reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            reim_code, paid_status, reim_enddate, reim_source, no_urut, requestfor, created_date, email_karyawan
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', 
            '${detail.tgl_update}', '${detail.audit}', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                    "'",
                    "\\'"
                )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_klaim}', '${
                    detail.link_gambar
                }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reim_receiptdate}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', '${
                    detail.reim_startdate
                }', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.reim_code}', '${detail.paid_status}', '${detail.reim_enddate}', 
            '${detail.reim_source}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                    detail.email_karyawan
                }'
          )`;

                const detailResult = await connection.query(SqlQueryDetail);

                if (!detailResult) {
                    throw new Error("Gagal menyimpan detail");
                }
            }
        }

        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const postSimpanReimbursementLoan = async (body, dbEnt) => {
    let connection;
    let SqlQueryDetail;
    let existingDetailReim;
    let existingDetailLoan;

    let SqlQueryCekDetailReimRequest;
    let SqlQueryCekDetailLoanId;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Eksekusi query header di sini menggunakan connection
        const SqlQueryHeader = `
      INSERT INTO tb_m_keuangan_hris_klaim (
        kode_dokumen, dokumen, nama_dokumen, tipe_dokumen, tgl_dokumen,
        tgl_valuta, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan,
        userid, tgl_update
        ) VALUES (
          '${body.kode_dokumen}', '${body.dokumen}', '${body.nama_dokumen}', 
          '${body.tipe_dokumen}', '${body.tgl_dokumen}', '${body.tgl_valuta}', 
          '${body.kurs}', '${body.debet_rp}', '${body.kredit_rp}', '${body.jumlah_rp}', 
          '${body.jumlah_mu}', '${body.catatan}', '${body.userid}', '${body.tgl_update}'
          )`;

        const headerResult = await connection.query(SqlQueryHeader);

        SqlQueryCekDetailReimRequest = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE reimrequest_id = ?`;
        SqlQueryCekDetailLoanId = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE loan_id = ?`;

        for (const detail of body.detail) {
            if (detail.reimrequest_id !== "") {
                [existingDetailReim] = await connection.query(SqlQueryCekDetailReimRequest, [detail.reimrequest_id]);
            } else if (detail.loan_id !== "") {
                [existingDetailLoan] = await connection.query(SqlQueryCekDetailLoanId, [detail.loan_id]);
            }

            if (!existingDetailReim || existingDetailReim.length === 0) {
                if (
                    detail.tipe_loan === "" &&
                    detail.loan_id === "" &&
                    detail.loan_code === "" &&
                    detail.loan_receiptdate === "" &&
                    detail.loan_startdate === "" &&
                    detail.loan_enddate === "" &&
                    detail.loancost === "" &&
                    detail.jenis_loan === ""
                ) {
                    // REIMBURSEMENT
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reim_receiptdate, reqcancel_no, requestdate, approval_status, approved_date,
            reim_startdate, reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            reim_code, paid_status, reim_enddate, reim_source, no_urut, requestfor, created_date, email_karyawan
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', 
            '${detail.tgl_update}', '${detail.audit}', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_klaim}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reim_receiptdate}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', '${
                        detail.reim_startdate
                    }', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.reim_code}', '${detail.paid_status}', '${detail.reim_enddate}', 
            '${detail.reim_source}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }'
          )`;
                } else if (
                    detail.loan_receiptdate !== "" &&
                    detail.loan_startdate !== "" &&
                    detail.loan_enddate !== ""
                ) {
                    // LOAN ada loan_receiptdate, loan_startdate, loan_enddate
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reqcancel_no, requestdate, approval_status, approved_date
            , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            no_urut, requestfor, created_date, email_karyawan, tipe_loan, loan_id, loan_code, loancost, jenis_loan, loan_receiptdate, loan_startdate, loan_enddate
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_loan}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }', '${detail.tipe_loan}', '${detail.loan_id}', '${detail.loan_code}', '${detail.loancost}','${
                        detail.jenis_loan
                    }', '${detail.loan_receiptdate}' , ${detail.loan_startdate}, ${detail.loan_enddate}
          )`;
                } else {
                    // LOAN tanpa loan_receiptdate, loan_startdate, loan_enddate
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reqcancel_no, requestdate, approval_status, approved_date
            , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            no_urut, requestfor, created_date, email_karyawan, tipe_loan, loan_id, loan_code, loancost, jenis_loan
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_loan}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }', '${detail.tipe_loan}', '${detail.loan_id}', '${detail.loan_code}', '${detail.loancost}','${
                        detail.jenis_loan
                    }'
          )`;
                }
            } else if (!existingDetailLoan || existingDetailLoan.length === 0) {
                if (
                    detail.tipe_loan === "" &&
                    detail.loan_id === "" &&
                    detail.loan_code === "" &&
                    detail.loan_receiptdate === "" &&
                    detail.loan_startdate === "" &&
                    detail.loan_enddate === "" &&
                    detail.loancost === "" &&
                    detail.jenis_loan === ""
                ) {
                    // REIMBURSEMENT
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reim_receiptdate, reqcancel_no, requestdate, approval_status, approved_date,
            reim_startdate, reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            reim_code, paid_status, reim_enddate, reim_source, no_urut, requestfor, created_date, email_karyawan
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', 
            '${detail.tgl_update}', '${detail.audit}', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_klaim}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reim_receiptdate}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', '${
                        detail.reim_startdate
                    }', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.reim_code}', '${detail.paid_status}', '${detail.reim_enddate}', 
            '${detail.reim_source}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }'
          )`;
                } else if (
                    detail.loan_receiptdate !== "" &&
                    detail.loan_startdate !== "" &&
                    detail.loan_enddate !== ""
                ) {
                    // LOAN ada loan_receiptdate, loan_startdate, loan_enddate
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reqcancel_no, requestdate, approval_status, approved_date
            , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            no_urut, requestfor, created_date, email_karyawan, tipe_loan, loan_id, loan_code, loancost, jenis_loan, loan_receiptdate, loan_startdate, loan_enddate
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_loan}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }', '${detail.tipe_loan}', '${detail.loan_id}', '${detail.loan_code}', '${detail.loancost}','${
                        detail.jenis_loan
                    }', '${detail.loan_receiptdate}' , ${detail.loan_startdate}, ${detail.loan_enddate}
          )`;
                } else {
                    // LOAN tanpa loan_receiptdate, loan_startdate, loan_enddate
                    SqlQueryDetail = `
          INSERT INTO tb_d_jurnal_hris_klaim (
            kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
            kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
            tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
            tgl_rekonsil, userid, audit, kode_kry, kode_jual,
            proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
            nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
            note_approval, reqcancel_no, requestdate, approval_status, approved_date
            , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts, 
            no_urut, requestfor, created_date, email_karyawan, tipe_loan, loan_id, loan_code, loancost, jenis_loan
          ) VALUES (
            '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}', 
            '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}', 
            '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}', 
            '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}', 
            '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}', 
            '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
            '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}', 
            '${detail.tgl_proses}', '${detail.nama_bank}', '${detail.no_rekening}', '${detail.nama_pemilik_rek.replace(
                        "'",
                        "\\'"
                    )}', 
            '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_loan}', '${
                        detail.link_gambar
                    }', 
            '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}', 
            '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}', 
            '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', 
            '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}', 
            '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }', '${detail.tipe_loan}', '${detail.loan_id}', '${detail.loan_code}', '${detail.loancost}','${
                        detail.jenis_loan
                    }'
          )`;
                }
            }
            const detailResult = await connection.query(SqlQueryDetail);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail");
            }
        }

        await connection.commit();
        return headerResult;
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const postSimpanReimbursementLoanDuty = async (body, dbEnt) => {
    let connection;
    let SqlQueryDetail;

    try {
        // console.log(modifiedBody)
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();
        // console.log(body.detail.length);
        if (body.detail.length !== 0) {
            //HANDLE CEK DUPLICATE DATA
            const uniqueDetails = [];
            const uniqueIds = new Set();
            const duplicateCompositeIds = new Set();

            for (const detailItem of body.detail) {
                const { loan_id, onduty_id, reimrequest_id, approved_date } = detailItem;
                const compositeId = `${loan_id}-${onduty_id}-${reimrequest_id}`;

                if (uniqueIds.has(compositeId)) {
                    console.log(`Data duplikat ditemukan untuk composite ID: ${compositeId}`);
                    duplicateCompositeIds.add(compositeId);
                } else {
                    uniqueIds.add(compositeId);
                    uniqueDetails.push(detailItem);
                }
            }

            // Masukkan informasi tentang data duplikat ke Winston
            if (duplicateCompositeIds.size > 0) {
                const duplicateDataWithDate = Array.from(duplicateCompositeIds).map((compositeId) => {
                    const [loan_id, onduty_id, reimrequest_id] = compositeId.split("-");
                    const detailItem = body.detail.find(
                        (item) =>
                            item.loan_id === loan_id &&
                            item.onduty_id === onduty_id &&
                            item.reimrequest_id === reimrequest_id
                    );
                    return {
                        compositeId,
                        approved_date: detailItem?.approved_date,
                    };
                });

                winston.error(`Data duplikat ditemukan: ${JSON.stringify(duplicateDataWithDate)}`);
            }

            //END
            const modifiedBody = { ...body, detail: uniqueDetails };

            // Eksekusi query header di sini menggunakan connection
            const SqlQueryHeader = `
        INSERT INTO tb_m_keuangan_hris_klaim (
          kode_dokumen, dokumen, nama_dokumen, tipe_dokumen, tgl_dokumen,
          tgl_valuta, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan,
          userid, tgl_update
          ) VALUES (
            '${modifiedBody.kode_dokumen}', '${modifiedBody.dokumen}', '${modifiedBody.nama_dokumen}',
            '${modifiedBody.tipe_dokumen}', '${modifiedBody.tgl_dokumen}', '${modifiedBody.tgl_valuta}',
            '${modifiedBody.kurs}', '${modifiedBody.debet_rp}', '${modifiedBody.kredit_rp}', '${modifiedBody.jumlah_rp}',
            '${modifiedBody.jumlah_mu}', '${modifiedBody.catatan}', '${modifiedBody.userid}', '${modifiedBody.tgl_update}'
            )`;
            const headerResult = await connection.query(SqlQueryHeader);
            SqlQueryCekDetailReimRequest = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE reimrequest_id = ?`;
            SqlQueryCekDetailLoanId = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE loan_id = ?`;
            SqlQueryCekDetailDutyId = `SELECT * FROM tb_d_jurnal_hris_klaim WHERE onduty_id = ?`;
            for (const detail of modifiedBody.detail) {
                // if (detail.reimrequest_id !== "") {
                //   [existingDetailReim] = await connection.query(
                //     SqlQueryCekDetailReimRequest,
                //     [detail.reimrequest_id]
                //   );
                // } else if (detail.loan_id !== "") {
                //   [existingDetailLoan] = await connection.query(
                //     SqlQueryCekDetailLoanId,
                //     [detail.loan_id]
                //   );
                // } else if (detail.onduty_id !== "") {
                //   [existingDetailDuty] = await connection.query(
                //     SqlQueryCekDetailDutyId,
                //     [detail.onduty_id]
                //   );
                // }
                if (detail.reimrequest_id !== "") {
                    [existingDetailReim] = await connection.query(SqlQueryCekDetailReimRequest, [
                        detail.reimrequest_id,
                    ]);
                    // if (existingDetailReim.length === 0) {
                    // REIMBURSEMENT
                    SqlQueryDetail = `
            INSERT INTO tb_d_jurnal_hris_klaim (
              kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
              kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
              tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
              tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual,
              proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
              nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
              note_approval, reim_receiptdate, reqcancel_no, requestdate, approval_status, approved_date,
              reim_startdate, reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts,
              reim_code, paid_status, reim_enddate, reim_source, no_urut, requestfor, created_date, email_karyawan
            ) VALUES (
              '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}',
              '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}',
              '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}',
              '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}',
              '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}',
              '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}',
              '${detail.tgl_update}', '${detail.audit}', '${detail.kode_kry}', '${detail.kode_jual}',
              '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}',
              '${detail.tgl_proses}', '${detail.nama_bank}', '${
                        detail.no_rekening
                    }', '${detail.nama_pemilik_rek.replace("'", "\\'")}',
              '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_klaim}', '${
                        detail.link_gambar
                    }',
              '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}',
              '${detail.entitas}', '${detail.note_approval}', '${detail.reim_receiptdate}', '${detail.reqcancel_no}',
              '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}', '${
                        detail.reim_startdate
                    }',
              '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.reimrequest_id}',
              '${detail.cancelsts}', '${detail.reim_code}', '${detail.paid_status}', '${detail.reim_enddate}',
              '${detail.reim_source}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }'
            )`;
                    // } else {
                    //   null;
                    // }
                } else if (detail.loan_id !== "") {
                    // [existingDetailLoan] = await connection.query(
                    //   SqlQueryCekDetailLoanId,
                    //   [detail.loan_id]
                    // );
                    // if (existingDetailLoan.length === 0) {
                    // LOAN tanpa loan_receiptdate, loan_startdate, loan_enddate
                    SqlQueryDetail = `
            INSERT INTO tb_d_jurnal_hris_klaim (
              kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
              kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
              tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
              tgl_rekonsil, userid, audit, kode_kry, kode_jual,
              proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
              nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
              note_approval, reqcancel_no, requestdate, approval_status, approved_date
              , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts,
              no_urut, requestfor, created_date, email_karyawan, tipe_loan, loan_id, loan_code, loancost, jenis_loan
            ) VALUES (
              '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}',
              '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}',
              '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}',
              '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}',
              '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}',
              '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
              '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}',
              '${detail.tgl_proses}', '${detail.nama_bank}', '${
                        detail.no_rekening
                    }', '${detail.nama_pemilik_rek.replace("'", "\\'")}',
              '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_loan}', '${
                        detail.link_gambar
                    }',
              '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}',
              '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}',
              '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}',
              '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.loan_id}',
              '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }', '${detail.tipe_loan}', '${detail.loan_id}', '${detail.loan_code}', '${detail.loancost}','${
                        detail.jenis_loan
                    }'
            )`;
                    // } else {
                    //   null;
                    // }
                } else if (detail.onduty_id !== "") {
                    // [existingDetailDuty] = await connection.query(
                    //   SqlQueryCekDetailDutyId,
                    //   [detail.onduty_id]
                    // );
                    // if (existingDetailDuty.length === 0) {
                    const mydiff_cost = detail.diff_cost === "" ? 0.0 : detail.diff_cost;
                    // ONDUTY
                    SqlQueryDetail = `
                INSERT INTO tb_d_jurnal_hris_klaim (
                  kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger,
                  kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat,
                  tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi,
                  tgl_rekonsil, userid, audit, kode_kry, kode_jual,
                  proses, nama_dokumen, tipe_dokumen, userid_proses, tgl_proses, nama_bank, no_rekening, nama_pemilik_rek,
                  nip, nama_karyawan, jenis_klaim, link_gambar, tipe_klaim, kode_jabatan, nama_jabatan, pilih, entitas,
                  note_approval, reqcancel_no, requestdate, approval_status, approved_date
                  , reimbalance_id, paid_date, request_no, reimrequest_id, cancelsts,
                  no_urut, requestfor, created_date, email_karyawan,
                  onduty_enddate,
                  ondutycost,
                  jenis_onduty,
                  diff_cost,
                  company_code,
                  onduty_code,
                  tipe_onduty,
                  onduty_startdate,
                  onduty_id
                ) VALUES (
                  '${detail.kode_dokumen}', '${detail.id_dokumen}', '${detail.dokumen}',
                  '${detail.tgl_dokumen}', '${detail.kode_akun}', '${detail.kode_subledger}',
                  '${detail.kurs}', '${detail.debet_rp}', '${detail.kredit_rp}', '${detail.jumlah_rp}',
                  '${detail.jumlah_mu}', '${detail.catatan}', '${detail.no_warkat}', '${detail.tgl_valuta}',
                  '${detail.persen}', '${detail.kode_dept}', '${detail.kode_kerja}', '${detail.approval}',
                  '${detail.posting}', '${detail.rekonsiliasi}', '${detail.tgl_rekonsil}', '${detail.userid}', '${
                        detail.audit
                    }', '${detail.kode_kry}', '${detail.kode_jual}',
                  '${detail.proses}', '${detail.nama_dokumen}', '${detail.tipe_dokumen}', '${detail.userid_proses}',
                  '${detail.tgl_proses}', '${detail.nama_bank}', '${
                        detail.no_rekening
                    }', '${detail.nama_pemilik_rek.replace("'", "\\'")}',
                  '${detail.nip}', '${detail.nama_karyawan.replace("'", "\\'")}', '${detail.jenis_onduty}', '${
                        detail.link_gambar
                    }',
                  '${detail.tipe_klaim}', '${detail.kode_jabatan}', '${detail.nama_jabatan}', '${detail.pilih}',
                  '${detail.entitas}', '${detail.note_approval}', '${detail.reqcancel_no}',
                  '${detail.requestdate}', '${detail.approval_status}', '${detail.approved_date}',
                  '${detail.reimbalance_id}', '${detail.paid_date}', '${detail.request_no}', '${detail.onduty_id}',
                  '${detail.cancelsts}', '${detail.no_urut}', '${detail.requestfor}', '${detail.created_date}', '${
                        detail.email_karyawan
                    }'
    ,
                '${detail.onduty_enddate}',
                '${detail.ondutycost}',
                '${detail.jenis_onduty}',
                '${mydiff_cost}',
                '${detail.company_code}',
                '${detail.onduty_code}',
                '${detail.tipe_onduty}',
                '${detail.onduty_startdate}',
                '${detail.onduty_id}'
                )`;
                    // } else {
                    //   null;
                    // }
                } else {
                    throw new Error("Error reimrequest_id loan_id onduty_id kosong");
                }
                const detailResult = await connection.query(SqlQueryDetail);
                if (!detailResult) {
                    throw new Error("Gagal menyimpan detail");
                }
            }
            await connection.commit();
            return headerResult;
        } else {
            throw new Error("Tidak menyimpan detail kosong");
        }
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};

const getListPHU = async (
    ent,
    param1,
    param2,
    param3,
    param4,
    param5,
    param6,
    param7,
    param8,
    param9,
    param10,
    param11,
    param12,
    param13,
    param14,
    param15
) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];

    if (param1 === "all") {
        var param1Modified = "BB";
    } else {
        var param1Modified = param1;
    }

    if (param2 === "all") {
        var param2Modified = "%";
    } else {
        var param2Modified = param2;
    }

    if (param3 === "all") {
        var param3Modified = "%";
    } else {
        var param3Modified = param3;
    }
    if (param4 === "all") {
        var param4Modified = "%";
    } else {
        var param4Modified = param4;
    }

    if (param5 === "all") {
        var param5Modified = "%";
    } else {
        var param5Modified = param5;
    }

    if (param6 === "all") {
        var param6Modified = "2000-01-01";
    } else {
        var param6Modified = param6;
    }

    if (param7 === "all") {
        var param7Modified = moment().endOf("month").format("YYYY-MM-DD");
    } else {
        var param7Modified = param7;
    }

    if (param8 === "all") {
        var param8Modified = "2000-01-01";
    } else {
        var param8Modified = param8;
    }

    if (param9 === "all") {
        var param9Modified = moment().endOf("month").format("YYYY-MM-DD");
    } else {
        var param9Modified = param9;
    }

    if (param10 === "all") {
        var param10Modified = "2000-01-01";
    } else {
        var param10Modified = param10;
    }

    if (param11 === "all") {
        var param11Modified = moment().endOf("month").format("YYYY-MM-DD");
    } else {
        var param11Modified = param11;
    }

    if (param12 === "all") {
        var param12Modified = "";
    } else {
        var param12Modified = `AND m.kode_dokumen in ( 
			select distinct a.kode_dokumen from tb_d_pembayaran a 
				left join tb_m_fb b on (b.kode_fb=a.kode_fb) 
				left outer join tb_m_lpb p on (p.kode_lpb=b.kode_lpb) 
			where p.no_reff like '${param12}%' 
		)`;
    }

    if (param13 === "all") {
        var param13Modified = "";
    } else {
        var param13Modified = `having pembayaran = "${param13}"`;
    }

    if (param15 === "all") {
        var param15Modified = "%";
    } else {
        var param15Modified = param15;
    }

    selectSql = `
    SELECT
        m.kode_dokumen,
        m.dokumen,
        m.no_dokumen,
        m.tgl_dokumen,
        m.kosong,
        m.no_warkat,
        m.tgl_valuta,
        m.kode_supp,
        ABS( m.jumlah_mu ) jumlah_mu,
        m.catatan,
        m.status,
        m.tgl_pengakuan,
        r.nama_relasi AS nama_supp,
        s.no_supp,
        CAST(
        CASE
                IFNULL( kosong, '' ) 
                WHEN 'P' THEN
                'Tunai' 
                WHEN 'K' THEN
                'Transfer' 
                WHEN 'W' THEN
                'Warkat' 
                WHEN 'C' THEN
                'Cair' 
                WHEN 'T' THEN
                'Tolak' 
            END AS CHAR ( 10 )) pembayaran,
        CAST(
        CASE
                IFNULL( kosong, '' ) 
                WHEN 'P' THEN
                'Pembayaran Tunai' 
                WHEN 'K' THEN
                'Pembayaran Transer' 
                WHEN 'W' THEN
                'Pembayaran dg Warkat' 
                WHEN 'C' THEN
                'Pencairan Warkat' 
                WHEN 'T' THEN
                'Penolakan Warkat' 
            END AS CHAR ( 20 )) ket_byr,
        CAST(
        IFNULL( a.nama_akun, '' ) AS CHAR ( 35 )) akun_byr,
        m.api_id,
        m.tgl_trxdokumen,
        m.no_kontrak_um 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_kredit 
   WHERE m.dokumen="${param1Modified}" 
   		AND m.no_dokumen like '${param2Modified}%' 
		AND IFNULL(m.no_warkat,'') like '${param3Modified}%' 
		AND s.no_supp like '${param4Modified}%' 
		AND r.nama_relasi like '${param5Modified}%' 
		AND m.tgl_dokumen between "${param6Modified}" AND "${param7Modified} 23:59:59" 
		AND IFNULL(m.tgl_valuta,'2000-01-01') between "${param8Modified}" and "${param9Modified} 23:59:59" 
		AND IFNULL(m.tgl_pengakuan,'2000-01-01') between "${param10Modified}" and "${param11Modified} 23:59:59" 
		${param12Modified}
		AND IFNULL(a.nama_akun, '') like '${param15Modified}%'  
   		${param13Modified}
   		order by m.no_dokumen
  		Limit ${param14}
		`;
    const [result] = await dbEnt.query(selectSql);
    return result;
};
const getDetaiDataFaktur = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.*,
        CAST(
        IF
            (
                b.kode_mu = "${param1}",
                FORMAT( b.netto_mu - b.memo_mu, 2 ),
                CONCAT(
                    b.kode_mu,
                    ' ',
                    FORMAT( b.netto_mu - b.memo_mu - b.total_pajak_mu, 2 ),
                IF
                    (
                        b.total_pajak_rp > 0,
                        CONCAT(
                            '; ',
                        '${param1}',
                        ' ',
                    FORMAT( b.total_pajak_rp - b.memo_pajak, 2 )),
                    '' 
                ))) AS CHAR ( 150 )) total_hutang,
    IF
        (
            b.kode_mu = '${param1}',
            b.netto_mu - b.memo_mu - b.lunas_mu,
        IF
            (
                a.pajak = 'Y',
                b.total_pajak_rp - b.memo_pajak - b.lunas_pajak,
                b.netto_mu - b.memo_mu -(
                    b.total_pajak_mu -(
                        b.memo_pajak / b.kurs_pajak 
                    ))- b.lunas_mu 
            ) 
        ) sisa_hutang,
        b.no_fb,
        b.tgl_fb,
        ADDDATE( b.tgl_buku, d.tempo ) tgl_jt,
        DATEDIFF(
            ADDDATE( b.tgl_buku, d.tempo ),
        CURDATE()) hari,
        udf_ambil_nosj ( a.kode_fb ) no_sj 
    FROM
        tb_d_pembayaran a
        LEFT OUTER JOIN tb_m_fb b ON b.kode_fb = a.kode_fb
        LEFT OUTER JOIN tb_m_termin d ON d.kode_termin = b.kode_termin 
    WHERE
        a.kode_dokumen = "${param2}"
    ORDER BY
        a.kode_dokumen
   `;
    return dbEnt.query(selectSql);
};

const getDetaiDataJurnal = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
    IF
        (
            a.tipe = 'Kas',
            a.kode_mu,
        ( SELECT kode_mu FROM tb_perusahaan )) AS kode_mu,
        k.no_kerja,
        l.nama_dept,
        p.nama_kry,
    IF
        (
            a.tipe = 'Hutang',
            sd.no_supp,
        IF
        ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
    IF
        (
            a.tipe = 'Hutang',
            rsd.nama_relasi,
        IF
        ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
    IF
        (
            a.tipe = 'Hutang',
            CONCAT( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                CONCAT( cd.no_cust, '-', rcd.nama_relasi ),
            CONCAT( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
        LEFT OUTER JOIN tb_m_dept l ON l.kode_dept = m.kode_dept
        LEFT OUTER JOIN tb_m_kry p ON p.kode_kry = m.kode_kry 
    WHERE
        m.kode_dokumen = '${param1}'
   `;
    return dbEnt.query(selectSql);
};

const getDaftarAkunPHU = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    if (param1 === "all") {
        modifParam1 = ``;
    } else {
        modifParam1 = `( tipe = "Kas" OR kas = "Y" ) AND `;
    }

    const selectSql = `
    SELECT
        kode_akun,
        no_akun,
        nama_akun,
        header,
        aktif,
        tipe,
        normal,
        k.kurs,
        k.kurs_pajak,
        k.kode_mu,
    IF
        (
            IFNULL( tingkat, 1 )= 1,
            no_akun,
        IF
            (
                grp = "Y",(
                CASE
                        tingkat 
                        WHEN 2 THEN
                        CONCAT( SPACE( 2 ), no_akun ) 
                        WHEN 3 THEN
                        CONCAT( SPACE( 4 ), no_akun ) 
                        WHEN 4 THEN
                        CONCAT( SPACE( 6 ), no_akun ) ELSE CONCAT( SPACE( 8 ), no_akun ) 
                    END 
                    ),
                    (
                    CASE
                            tingkat 
                            WHEN 2 THEN
                            CONCAT( SPACE( 4 ), no_akun ) 
                            WHEN 3 THEN
                            CONCAT( SPACE( 6 ), no_akun ) 
                            WHEN 4 THEN
                            CONCAT( SPACE( 8 ), no_akun ) ELSE CONCAT( SPACE( 10 ), no_akun ) 
                        END 
                        ))) AS noakun,
            IF
                (
                    IFNULL( tingkat, 1 )= 1,
                    nama_akun,
                IF
                    (
                        grp = "Y",(
                        CASE
                                tingkat 
                                WHEN 2 THEN
                                CONCAT( SPACE( 2 ), nama_akun ) 
                                WHEN 3 THEN
                                CONCAT( SPACE( 4 ), nama_akun ) 
                                WHEN 4 THEN
                                CONCAT( SPACE( 6 ), nama_akun ) ELSE CONCAT( SPACE( 8 ), nama_akun ) 
                            END 
                            ),
                            (
                            CASE
                                    tingkat 
                                    WHEN 2 THEN
                                    CONCAT( SPACE( 4 ), nama_akun ) 
                                    WHEN 3 THEN
                                    CONCAT( SPACE( 6 ), nama_akun ) 
                                    WHEN 4 THEN
                                    CONCAT( SPACE( 8 ), nama_akun ) ELSE CONCAT( SPACE( 10 ), nama_akun ) 
                                END 
                                ))) AS namaakun,
                        udf_issubledger ( kode_akun ) AS isledger,
                        udf_saldobalanceglmu (
                            kode_akun,
                        CURDATE()) AS balance 
                    FROM
                        tb_m_akun
                        LEFT OUTER JOIN tb_m_kurs k ON k.kode_mu = tb_m_akun.kode_mu 
                    WHERE ${modifParam1}
                        aktif = "Y" 
                ORDER BY
        no_akun
   `;
    return dbEnt.query(selectSql);
};

const getDaftarSupplierPHU = async (ent) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        a.kelas,
        a.kode_supp,
        a.kode_mu,
        a.no_supp,
        a.kode_termin,
        a.diskon_def,
        a.kode_pajak,
        a.catatan,
        a.aktif,
        a.tipe,
        CONCAT( no_supp, '-', nama_relasi ) AS subledger,
        b.nama_relasi,
        b.alamat,
        b.alamat2,
        b.kota,
        c.nama_termin,
        c.hari,
        c.persen,
        c.tempo,
        c.cod,
        d.kurs,
        d.kurs_pajak,
        e.nilai AS nilai_pajak,
        a.kode_akun_hutang,
        f.no_akun no_hutang,
        f.nama_akun nama_hutang,
        f.tipe tipe_hutang,
        a.kode_akun_beban,
        g.no_akun no_beban,
        g.nama_akun nama_beban,
        g.tipe tipe_beban,
        a.beban_dikirim,
        a.beban_diambil,
        e.kode_akun_pajakbeli,
        h.no_akun no_pajakbeli,
        h.nama_akun nama_pajakbeli,
        h.tipe tipe_pajakbeli 
    FROM
        tb_m_supp a
        LEFT OUTER JOIN tb_m_relasi b ON b.kode_relasi = a.kode_relasi
        LEFT OUTER JOIN tb_m_termin c ON c.kode_termin = a.kode_termin
        LEFT OUTER JOIN tb_m_kurs d ON d.kode_mu = a.kode_mu
        LEFT OUTER JOIN tb_m_pajak e ON e.kode_pajak = a.kode_pajak
        LEFT OUTER JOIN tb_m_akun f ON f.kode_akun = a.kode_akun_hutang
        LEFT OUTER JOIN tb_m_akun g ON g.kode_akun = a.kode_akun_beban
        LEFT OUTER JOIN tb_m_akun h ON h.kode_akun = e.kode_akun_pajakbeli 
    WHERE
        a.kode_supp IN ( SELECT DISTINCT kode_supp FROM tb_m_fb WHERE status <> "Tertutup" ) 
    ORDER BY
        nama_relasi
   `;
    return dbEnt.query(selectSql);
};

const getDaftarUangMukaPHU = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setKodeSUP = `SET @kode_supp = '${param1}';`;
    const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            d.kode_dokumen,
            d.dokumen,
            d.tgl_dokumen,
            ( CASE WHEN m.no_dokumen IS NOT NULL THEN m.no_dokumen ELSE '' END ) AS no_dokumen,
            m.status,
            CAST(
            IF
                (
                    IFNULL( d.catatan, "" )<> "",
                    d.catatan,
                IF
                    (
                        IFNULL( m.catatan, "" )<> "",
                        m.catatan,
                    udf_catatan ( d.dokumen ))) AS CHAR ( 160 )) AS catatan,
            um.kode_um,
            um.tgl_dok,
            um.no_um,
            um.nama_supplier AS nama_relasi,
            um.no_kontrak,
            um.total_rp,
            um.userid,
            um.approval,
            um.no_ju_approve,
            um.no_ju_bayar,
            um.no_ju_phu,
            um.kode_supp,
            um.no_supp,
        IF
            (( IFNULL( um.no_ju_approve, 'N' )= 'N' ), 'N', 'Y' ) AS ju_approve,
        IF
            (( IFNULL( um.no_ju_bayar, 'N' )= 'N' ), 'N', 'Y' ) AS ju_bayar,
        IF
            (( IFNULL( um.no_ju_phu, 'N' )= 'N' ), 'N', 'Y' ) AS ju_phu,
            CAST(
            CASE
                    um.approval 
                    WHEN 'Y' THEN
                    'Disetujui' 
                    WHEN 'N' THEN
                    'Ditolak' 
                    WHEN 'K' THEN
                    'Koreksi' ELSE 'Baru' 
                END AS CHAR ( 10 )) status_app,
        CASE
                
                WHEN um.total_rp = um.sudah_dibayar_rp THEN
                'Lunas' ELSE 'Belum Lunas' 
            END AS status_lunas,
            um.sudah_dibayar_rp,
            ( um.total_rp - um.sudah_dibayar_rp ) AS belum_dibayar_rp,
            SUM( d.kredit_rp ) AS sudah_diambil_rp,
            (
            um.sudah_dibayar_rp - SUM( d.kredit_rp )) AS sisa_rp,
            um.po_pabrik,
            um.status_dok 
        FROM
            tb_d_jurnal d
            LEFT OUTER JOIN tb_m_keuangan m ON m.kode_dokumen = d.kode_dokumen
            LEFT OUTER JOIN tb_m_uang_muka um ON um.kode_um = m.kode_um
            LEFT JOIN tb_m_akun ak ON ak.kode_akun = d.kode_akun 
            
        WHERE
            ak.nama_akun LIKE '%Uang Muka Pembelian%' 
            AND IFNULL( um.no_kontrak, '' )<> ''
            
        GROUP BY
            m.kode_um ## ORDER BY tgl_dokumen
        UNION ALL
        SELECT
            '' AS kode_dokumen,
            '' AS dokumen,
            '' AS tgl_dokumen,
            '' AS no_dokumen,
            '' AS status,
            '' AS catatan,
            um.kode_um,
            um.tgl_dok,
            um.no_um,
            um.nama_supplier AS nama_relasi,
            um.no_kontrak,
            um.total_rp,
            um.userid,
            um.approval,
            um.no_ju_approve,
            um.no_ju_bayar,
            um.no_ju_phu,
            um.kode_supp,
            um.no_supp,
        IF
            (( IFNULL( um.no_ju_approve, 'N' )= 'N' ), 'N', 'Y' ) AS ju_approve,
        IF
            (( IFNULL( um.no_ju_bayar, 'N' )= 'N' ), 'N', 'Y' ) AS ju_bayar,
        IF
            (( IFNULL( um.no_ju_phu, 'N' )= 'N' ), 'N', 'Y' ) AS ju_phu,
            CAST(
            CASE
                    um.approval 
                    WHEN 'Y' THEN
                    'Disetujui' 
                    WHEN 'N' THEN
                    'Ditolak' 
                    WHEN 'K' THEN
                    'Koreksi' ELSE 'Baru' 
                END AS CHAR ( 10 )) status_app,
        CASE
                
                WHEN um.total_rp = um.sudah_dibayar_rp THEN
                'Lunas' ELSE 'Belum Lunas' 
            END AS status_lunas,
            um.sudah_dibayar_rp,
            ( um.total_rp - um.sudah_dibayar_rp ) AS belum_dibayar_rp,
            0 AS sudah_diambil_rp,
            0 AS sisa_rp,
            um.po_pabrik,
            um.status_dok 
        FROM
            tb_m_uang_muka um 
        WHERE
            um.approval NOT IN ( 'Y', 'K' ) 
        ) a 
    WHERE
        a.sisa_rp > 0 
        AND a.kode_supp = @kode_supp
   `;
    return dbEnt.query(setKodeSUP).then(() => dbEnt.query(selectSql));
};

const getDetailNoFakturPHU = async (ent, param1, param2, param3, param4) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setCollaction = `set collation_connection = 'latin1_general_ci'`;
    const selectSql = `
    select * from 
(
select n.jenis, kode_dokumen,id_dokumen,d.kode_fb,bayar_mu,d.pajak,pay,
       convert(d.bayar_mu, decimal(18,4)) bayar,
       cast("Y" as char(1)) byr,
       f.no_fb,IFNULL(f.tgl_trxfb,f.tgl_buku) AS tgl_fb,
       cast(if(f.kode_mu=:mu,                                              
              format(f.netto_mu-f.memo_mu,2),
              concat(f.kode_mu," ",
                     format(f.netto_mu-f.memo_mu-f.total_pajak_mu,2),   
                            if(f.total_pajak_rp>0,                                           
                               concat("; ",:mu," ",format(f.total_pajak_rp-memo_pajak,2)),                                        
                               "")
              )
            ) 
       as char(50)) total_hutang,
       convert(if(f.kode_mu=:mu,
                 f.netto_mu-f.memo_mu-f.lunas_mu,
                 if( :pjk ='Y',
                   f.total_pajak_rp-f.memo_pajak-f.lunas_pajak,
                   f.netto_mu-f.memo_mu-(f.total_pajak_mu-(f.memo_pajak/f.kurs_pajak))-f.lunas_mu)
                 )+ifnull(d.bayar_mu,0), 
       decimal(18,4)) sisa_hutang,
       cast(if(f.kode_mu = :mu, 
               format(f.netto_mu-f.memo_mu-f.lunas_mu, 2),
               concat(f.kode_mu, ' ', format(f.netto_mu-f.memo_mu-f.lunas_mu-f.total_pajak_mu, 2),
                      if(f.total_pajak_rp > 0, 
                      concat('; ',:mu,' ', format(f.total_pajak_rp-f.memo_pajak-f.lunas_pajak, 2)),
                      ''))) 
       as char(150)) owing,
       convert(if(f.kode_mu=:mu,                                              
                  f.netto_mu-f.memo_mu,
                  f.netto_mu-f.memo_mu-f.total_pajak_mu
                 ), 
               decimal(18,4)) faktur,
       f.lunas_mu,
       convert(f.total_pajak_rp-f.memo_pajak, decimal(18,4)) tot_pajak,
       f.lunas_pajak,
       adddate(IFNULL(f.tgl_trxfb,f.tgl_buku),t.tempo) tgl_jt, 
       datediff(adddate(IFNULL(f.tgl_trxfb,f.tgl_buku),t.tempo),curdate()) hari,
       no_reff no_sj,ifnull(n.no_vch,'') as no_vch,ifnull(m.keterangan,'')  AS no_inv
from tb_d_pembayaran d
     left outer join tb_m_fb f on f.kode_fb=d.kode_fb
     left outer join tb_m_termin t on t.kode_termin=f.kode_termin
     left outer join tb_m_lpb p on p.kode_lpb=f.kode_lpb
     LEFT OUTER JOIN tb_d_vch m ON m.kode_fb= f.kode_fb 
     LEFT OUTER JOIN tb_m_vch n ON n.kode_vch=m.kode_vch #AND n.jenis<>'B'
where kode_dokumen = :kode_dokumen
union all 
select n.jenis, cast(null as char(12)) kode_dokumen, cast(null as unsigned) id_dokumen,
       f.kode_fb,convert(0, decimal(18,4)) bayar_mu,
       cast(null as char(1)) pajak,cast('N' as char(1)) pay,
       convert(0, decimal(18,4)) bayar,
       cast("N" as char(1)) byr,
       no_fb,IFNULL(f.tgl_trxfb,f.tgl_buku) AS tgl_fb,
       cast(if(kode_mu=:mu,                                              
              format(netto_mu-memo_mu,2),
              concat(kode_mu," ",
                     format(netto_mu-memo_mu-total_pajak_mu,2),   
                            if(f.total_pajak_rp>0,                                           
                               concat("; ",:mu," ",format(f.total_pajak_rp-memo_pajak,2)),                                        
                               "")
              )
            ) 
       as char(50)) total_hutang,
       convert(if(f.kode_mu=:mu,
                  f.netto_mu-f.memo_mu-f.lunas_mu,
                  if( :pjk ='Y',
                     f.total_pajak_rp-f.memo_pajak-f.lunas_pajak,
                     f.netto_mu-f.memo_mu-(f.total_pajak_mu-(f.memo_pajak/f.kurs_pajak))-f.lunas_mu)
               ), 
       decimal(18,4)) sisa_hutang,
       cast(if(f.kode_mu = :mu, 
               format(f.netto_mu-f.memo_mu-f.lunas_mu, 2),
               concat(f.kode_mu, ' ', format(f.netto_mu-f.memo_mu-f.lunas_mu-f.total_pajak_mu, 2),
                      if(f.total_pajak_rp > 0, 
                      concat('; ',:mu,' ', format(f.total_pajak_rp-f.memo_pajak-f.lunas_pajak, 2)),
                      ''))) 
       as char(150)) owing,
       convert(if(f.kode_mu=:mu,                                              
                  f.netto_mu-f.memo_mu,
                  f.netto_mu-f.memo_mu-f.total_pajak_mu
                 ), 
       decimal(18,4)) faktur,
       f.lunas_mu,
       convert(f.total_pajak_rp-f.memo_pajak, decimal(18,4)) tot_pajak,
       f.lunas_pajak,
       adddate(IFNULL(f.tgl_trxfb,f.tgl_buku),t.tempo) tgl_jt, 
       datediff(adddate(IFNULL(f.tgl_trxfb,f.tgl_buku),t.tempo),curdate()) hari,
       no_reff no_sj,ifnull(n.no_vch,'') as no_vch,ifnull(m.keterangan,'') AS no_inv 
from tb_m_fb f
     left outer join tb_m_termin t on t.kode_termin=f.kode_termin
     left outer join tb_m_lpb p on p.kode_lpb=f.kode_lpb
     left outer join tb_d_pembayaran d on d.kode_fb=f.kode_fb and d.kode_dokumen = :kode_dokumen 
     LEFT OUTER JOIN tb_d_vch m ON m.kode_fb= f.kode_fb 
     LEFT OUTER JOIN tb_m_vch n ON n.kode_vch=m.kode_vch #AND n.jenis<>'B'
WHERE f.kode_supp = :supp AND f.status <> 'Tertutup'
    AND NOT(f.lunas_mu+f.memo_mu>=f.netto_mu)
    AND d.kode_dokumen IS NULL  

   #DIRUBAH TGL. 2024-11-01 DEDEN KARENA VCH YANG BATAL MASIH MUNCUL
    #AND IFNULL(n.jenis,'')<>'B' 
) p
 #WHERE
  #IFNULL(p.jenis,'')<>''
   `;
    return dbEnt.query(setCollaction).then(() => dbEnt.query(selectSql, {
        replacements: {
            supp: param1,
            kode_dokumen: param2,
            pjk: param3,
            mu: param4
        }
    }));
};

const getListAkunKeuangan = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        m.*,
        a.no_akun no_akun,
        a.nama_akun nama_akun,
        a.tipe tipe_akun,
        udf_issubledger ( m.kode_akun_kredit ) AS isledger_akun,
        udf_saldobalanceglmu (
            m.kode_akun_kredit,
        CURDATE()) AS balance,
        s.kode_mu,
        s.no_supp,
        r.nama_relasi AS nama_supp,
        s.kode_akun_hutang,
        a1.no_akun no_hutang,
        a1.nama_akun nama_hutang,
        a1.tipe tipe_hutang,
        s.catatan AS ket_supp 
    FROM
        tb_m_keuangan m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun_kredit
        LEFT OUTER JOIN tb_m_supp s ON s.kode_supp = m.kode_supp
        LEFT OUTER JOIN tb_m_relasi r ON r.kode_relasi = s.kode_relasi
        LEFT OUTER JOIN tb_m_akun a1 ON a1.kode_akun = s.kode_akun_hutang 
    WHERE
        dokumen = '${param1}'
   `;
    return dbEnt.query(selectSql);
};
const postSimpanPHU = async (body, dbEnt, pUcode) => {
    let connection;
    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Query untuk menyimpan header phu
        const SqlQueryHeader = `
        INSERT INTO tb_m_keuangan (
	    kode_dokumen,
        dokumen,
        no_dokumen,
        tgl_dokumen,
        no_warkat,
        tgl_valuta,
        kode_cust,
        kode_akun_debet,
        kode_supp,
        kode_akun_kredit,
        kode_akun_diskon,
        kurs,
        debet_rp,
        kredit_rp,
        jumlah_rp,
        jumlah_mu,
        pajak,
        kosong,
        kepada,
        catatan,
        status,
        userid,
        tgl_update,
        status_approved,
        tgl_approved,
        tgl_pengakuan,
        no_TTP,
        tgl_TTP,
        kode_sales,
        kode_fk,
        approval,
        tgl_setorgiro,
        faktur,
        barcode,
        komplit,
        validasi1,
        validasi2,
        validasi3,
        validasi_ho2,
        validasi_ho3,
        validasi_catatan,
        tolak_catatan,
        kode_kry,
        tgl_trxdokumen,
        api_id,
        api_catatan,
        api_pending,
        kode_um,
        no_kontrak_um 
    )
    VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ? )
        `;

        // Menyiapkan nilai-nilai untuk header phu
        const headerValues = [
            pUcode,
            "dokumen",
            "no_dokumen",
            "tgl_dokumen",
            "no_warkat",
            "tgl_valuta",
            "kode_cust",
            "kode_akun_debet",
            "kode_supp",
            "kode_akun_kredit",
            "kode_akun_diskon",
            "kurs",
            "debet_rp",
            "kredit_rp",
            "jumlah_rp",
            "jumlah_mu",
            "pajak",
            "kosong",
            "kepada",
            "catatan",
            "status",
            "userid",
            "tgl_update",
            "status_approved",
            "tgl_approved",
            "tgl_pengakuan",
            "no_TTP",
            "tgl_TTP",
            "kode_sales",
            "kode_fk",
            "approval",
            "tgl_setorgiro",
            "faktur",
            "barcode",
            "komplit",
            "validasi1",
            "validasi2",
            "validasi3",
            "validasi_ho2",
            "validasi_ho3",
            "validasi_catatan",
            "tolak_catatan",
            "kode_kry",
            "tgl_trxdokumen",
            "api_id",
            "api_catatan",
            "api_pending",
            "kode_um",
            "no_kontrak_um",
        ];

        // Memetakan nilai-nilai untuk header phu
        const headerValuesMapped = headerValues.map((a) => {
            return a === pUcode ? pUcode : body[a] !== undefined ? body[a] : null;
        });
        // Menjalankan query untuk menyimpan header phu
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);

        // Iterasi untuk menyimpan setiap detail phu
        for (const detail of body.detail) {
            // Query untuk menyimpan detail phu
            const SqlQueryDetail = `
            INSERT INTO tb_d_pembayaran ( kode_dokumen, id_dokumen, kode_fb, bayar_mu, pajak, pay )
                VALUES
                    ( ?, ?, ?, ?, ?, ? )
    `;
            // Menyiapkan nilai-nilai untuk setiap detail phu
            const detailValues = [pUcode, "id_dokumen", "kode_fb", "bayar_mu", "pajak", "pay"];

            // Memetakan nilai-nilai untuk setiap detail phu
            const detailValuesMapped = detailValues.map((a) => {
                return a === pUcode ? pUcode : detail[a] !== undefined ? detail[a] : null;
            });

            // Menjalankan query untuk menyimpan detail phu
            const detailResult = await connection.query(SqlQueryDetail, detailValuesMapped);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail phu");
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
                pUcode,
                "id_dokumen",
                "dokumen",
                "tgl_dokumen",
                "kode_akun",
                "kode_subledger",
                "kurs",
                "debet_rp",
                "kredit_rp",
                "jumlah_rp",
                "jumlah_mu",
                "catatan",
                "no_warkat",
                "tgl_valuta",
                "persen",
                "kode_dept",
                "kode_kerja",
                "approval",
                "posting",
                "rekonsiliasi",
                "tgl_rekonsil",
                "userid",
                "tgl_update",
                "audit",
                "kode_kry",
                "kode_jual",
                "no_kontrak_um",
            ];
            // Memetakan nilai-nilai untuk detail jurnal
            const jurnalValuesMapped = jurnalValues.map((a) => {
                return a === pUcode ? pUcode : jurnal[a] !== undefined ? jurnal[a] : null;
            });

            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValuesMapped);

            if (!jurnalResult) {
                throw new Error("Gagal menyimpan detail jurnal");
            }
        }

        // Commit transaksi jika semua query berhasil
        await connection.commit();

        return headerResult;
    } catch (error) {
        // Rollback transaksi jika terjadi kesalahan
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        // Selalu melepas koneksi setelah transaksi selesai
        if (connection) {
            connection.release();
        }
    }
};
const patchUpdatePHU = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();

        await connection.beginTransaction();

        // Delete detail phu berdasarkan kode phu
        const SqlDeleteDetail = `DELETE FROM tb_d_pembayaran WHERE kode_dokumen = "${body.kode_dokumen}"`;
        const deleteResult = await connection.query(SqlDeleteDetail);
        if (!deleteResult) {
            throw new Error("Gagal menghapus detail");
        }
        //     // Delete detail jurnal phu berdasarkan kode phu
        const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = '${body.kode_dokumen}'`;
        const deleteResultJurnal = await connection.query(SqlDeleteDetailJurnal);
        if (!deleteResultJurnal) {
            throw new Error("Gagal menghapus detail jurnal");
        }

        // Update header phu
        const SqlQueryHeader = `
        UPDATE tb_m_keuangan 
        SET 
        dokumen = ?,
        no_dokumen = ?,
        tgl_dokumen = ?,
        no_warkat = ?,
        tgl_valuta = ?,
        kode_cust = ?,
        kode_akun_debet = ?,
        kode_supp = ?,
        kode_akun_kredit = ?,
        kode_akun_diskon = ?,
        kurs = ?,
        debet_rp = ?,
        kredit_rp = ?,
        jumlah_rp = ?,
        jumlah_mu = ?,
        pajak = ?,
        kosong = ?,
        kepada = ?,
        catatan = ?,
        status = ?,
        userid = ?,
        tgl_update = ?,
        status_approved = ?,
        tgl_approved = ?,
        tgl_pengakuan = ?,
        no_TTP = ?,
        tgl_TTP = ?,
        kode_sales = ?,
        kode_fk = ?,
        approval = ?,
        tgl_setorgiro = ?,
        faktur = ?,
        barcode = ?,
        komplit = ?,
        validasi1 = ?,
        validasi2 = ?,
        validasi3 = ?,
        validasi_ho2 = ?,
        validasi_ho3 = ?,
        validasi_catatan = ?,
        tolak_catatan = ?,
        kode_kry = ?,
        tgl_trxdokumen = ?,
        api_id = ?,
        api_catatan = ?,
        api_pending = ?,
        kode_um = ?,
        no_kontrak_um = ? 
        WHERE
            kode_dokumen = ?
    `;

        const headerValues = [
            "dokumen",
            "no_dokumen",
            "tgl_dokumen",
            "no_warkat",
            "tgl_valuta",
            "kode_cust",
            "kode_akun_debet",
            "kode_supp",
            "kode_akun_kredit",
            "kode_akun_diskon",
            "kurs",
            "debet_rp",
            "kredit_rp",
            "jumlah_rp",
            "jumlah_mu",
            "pajak",
            "kosong",
            "kepada",
            "catatan",
            "status",
            "userid",
            "tgl_update",
            "status_approved",
            "tgl_approved",
            "tgl_pengakuan",
            "no_TTP",
            "tgl_TTP",
            "kode_sales",
            "kode_fk",
            "approval",
            "tgl_setorgiro",
            "faktur",
            "barcode",
            "komplit",
            "validasi1",
            "validasi2",
            "validasi3",
            "validasi_ho2",
            "validasi_ho3",
            "validasi_catatan",
            "tolak_catatan",
            "kode_kry",
            "tgl_trxdokumen",
            "api_id",
            "api_catatan",
            "api_pending",
            "kode_um",
            "no_kontrak_um",
            "kode_dokumen",
        ]; // Memetakan nilai-nilai untuk header phu
        const headerValuesMapped = headerValues.map((a) => {
            return body[a] !== undefined ? body[a] : null;
        });
        const headerResult = await connection.query(SqlQueryHeader, headerValuesMapped);
        if (headerResult.affectedRows === 0) {
            throw new Error("Gagal memperbarui header PHU");
        }

        // Iterasi untuk menyimpan setiap detail PHU
        for (const detail of body.detail) {
            // Query untuk menyimpan detail PHU
            const SqlQueryDetail = `
            INSERT INTO tb_d_pembayaran ( kode_dokumen, id_dokumen, kode_fb, bayar_mu, pajak, pay )
                VALUES
                    ( ?, ?, ?, ?, ?, ? )
    `;

            const detailValues = [
                body.kode_dokumen,
                detail.id_dokumen,
                detail.kode_fb,
                detail.bayar_mu,
                detail.pajak,
                detail.pay,
            ];
            // Menjalankan query untuk menyimpan detail PHU
            const detailResult = await connection.query(SqlQueryDetail, detailValues);

            if (!detailResult) {
                throw new Error("Gagal menyimpan detail PHU");
            }
        }

        // Jika ada data jurnal yang perlu disimpan
        for (const jurnal of body.jurnal) {
            // Query untuk menyimpan detail jurnal
            const SqlQueryJurnal = `
            INSERT INTO tb_d_jurnal 
            (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // Menyiapkan nilai-nilai untuk detail jurnal
            const jurnalValues = [
                body.kode_dokumen,
                jurnal.id_dokumen,
                jurnal.dokumen,
                jurnal.tgl_dokumen,
                jurnal.kode_akun,
                jurnal.kode_subledger,
                jurnal.kurs,
                jurnal.debet_rp,
                jurnal.kredit_rp,
                jurnal.jumlah_rp,
                jurnal.jumlah_mu,
                jurnal.catatan,
                jurnal.no_warkat,
                jurnal.tgl_valuta,
                jurnal.persen,
                jurnal.kode_dept,
                jurnal.kode_kerja,
                jurnal.approval,
                jurnal.posting,
                jurnal.rekonsiliasi,
                jurnal.tgl_rekonsil,
                jurnal.userid,
                jurnal.tgl_update,
                jurnal.audit,
                jurnal.kode_kry,
                jurnal.kode_jual,
                jurnal.no_kontrak_um,
            ];

            // Menjalankan query untuk menyimpan detail jurnal
            const jurnalResult = await connection.query(SqlQueryJurnal, jurnalValues);

            if (!jurnalResult) {
                throw new Error("Gagal menyimpan detail jurnal");
            }
        }

        await connection.commit();
        return {
            success: true,
            message: "Data PHU berhasil diperbarui.",
            headerResult,
        };
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};
const getListMasterEdit = async (ent, param1) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    select m.*,
        a.no_akun no_akun,
        a.nama_akun nama_akun,
        a.tipe tipe_akun,
        udf_issubledger(m.kode_akun_kredit) as isledger_akun,
        udf_saldobalanceglmu(m.kode_akun_kredit, curdate()) as balance,
        s.kode_mu,
        s.no_supp,
        r.nama_relasi as nama_supp,
        s.kode_akun_hutang,
        a1.no_akun no_hutang,
        a1.nama_akun nama_hutang,
        a1.tipe tipe_hutang,
        s.catatan as ket_supp
    from tb_m_keuangan m
        left outer join tb_m_akun a on a.kode_akun = m.kode_akun_kredit
        left outer join tb_m_supp s on s.kode_supp = m.kode_supp
        left outer join tb_m_relasi r on r.kode_relasi = s.kode_relasi
        left outer join tb_m_akun a1 on a1.kode_akun = s.kode_akun_hutang
    where m.kode_dokumen = "${param1}"
   `;
    return dbEnt.query(selectSql);
};
const getListDetailEdit = async (ent, param1, param2, param3) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const selectSql = `
    SELECT
        * 
    FROM
        (
        SELECT
            kode_dokumen,
            id_dokumen,
            d.kode_fb,
            bayar_mu,
            d.pajak,
            pay,
            CONVERT (
                d.bayar_mu,
            DECIMAL ( 18, 4 )) bayar,
            cast(
            "Y" AS CHAR ( 1 )) byr,
            f.no_fb,
            IFNULL( f.tgl_trxfb, f.tgl_buku ) AS tgl_fb,
            cast(
            IF
                (
                    f.kode_mu = "${param1}",
                    format( f.netto_mu - f.memo_mu, 2 ),
                    concat(
                        f.kode_mu,
                        " ",
                        format( f.netto_mu - f.memo_mu - f.total_pajak_mu, 2 ),
                    IF
                        ( f.total_pajak_rp > 0, concat( "; ", "${param1}", " ", format( f.total_pajak_rp - memo_pajak, 2 )), "" ) 
                ) 
            ) AS CHAR ( 50 )) total_hutang,
        CONVERT (
            IF
                (
                    f.kode_mu = "${param1}",
                    f.netto_mu - f.memo_mu - f.lunas_mu,
                IF
                    ('N' = 'Y',
                        f.total_pajak_rp - f.memo_pajak - f.lunas_pajak,
                        f.netto_mu - f.memo_mu -(
                            f.total_pajak_mu -(
                                f.memo_pajak / f.kurs_pajak 
                            ))- f.lunas_mu 
                    ) 
                )+ ifnull( d.bayar_mu, 0 ),
            DECIMAL ( 18, 4 )) sisa_hutang,
            cast(
            IF
                (
                    f.kode_mu = "${param1}",
                    format( f.netto_mu - f.memo_mu - f.lunas_mu, 2 ),
                    concat(
                        f.kode_mu,
                        ' ',
                        format( f.netto_mu - f.memo_mu - f.lunas_mu - f.total_pajak_mu, 2 ),
                    IF
                        (
                            f.total_pajak_rp > 0,
                            concat(
                                '; ',
                            "${param1}",
                            ' ',
                        format( f.total_pajak_rp - f.memo_pajak - f.lunas_pajak, 2 )),
                        '' 
                    ))) AS CHAR ( 150 )) owing,
        CONVERT (
            IF
                ( f.kode_mu = "${param1}", f.netto_mu - f.memo_mu, f.netto_mu - f.memo_mu - f.total_pajak_mu ),
            DECIMAL ( 18, 4 )) faktur,
            f.lunas_mu,
            CONVERT (
                f.total_pajak_rp - f.memo_pajak,
            DECIMAL ( 18, 4 )) tot_pajak,
            f.lunas_pajak,
            adddate( IFNULL( f.tgl_trxfb, f.tgl_buku ), t.tempo ) tgl_jt,
            datediff(
                adddate( IFNULL( f.tgl_trxfb, f.tgl_buku ), t.tempo ),
            curdate()) hari,
            no_reff no_sj,
            ifnull( n.no_vch, '' ) AS no_vch,
            ifnull( m.keterangan, '' ) AS no_inv 
        FROM
            tb_d_pembayaran d
            LEFT OUTER JOIN tb_m_fb f ON f.kode_fb = d.kode_fb
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = f.kode_termin
            LEFT OUTER JOIN tb_m_lpb p ON p.kode_lpb = f.kode_lpb
            LEFT OUTER JOIN tb_d_vch m ON m.kode_fb = f.kode_fb
            LEFT OUTER JOIN tb_m_vch n ON n.kode_vch = m.kode_vch 
            AND n.jenis <> 'B' 
        WHERE
            kode_dokumen = "${param2}" UNION ALL
        SELECT
            cast(
            NULL AS CHAR ( 12 )) kode_dokumen,
            cast( NULL AS UNSIGNED ) id_dokumen,
            f.kode_fb,
            CONVERT (
                0,
            DECIMAL ( 18, 4 )) bayar_mu,
            cast(
            NULL AS CHAR ( 1 )) pajak,
            cast(
            'N' AS CHAR ( 1 )) pay,
            CONVERT (
                0,
            DECIMAL ( 18, 4 )) bayar,
            cast(
            "N" AS CHAR ( 1 )) byr,
            no_fb,
            IFNULL( f.tgl_trxfb, f.tgl_buku ) AS tgl_fb,
            cast(
            IF
                (
                    kode_mu = "${param1}",
                    format( netto_mu - memo_mu, 2 ),
                    concat(
                        kode_mu,
                        " ",
                        format( netto_mu - memo_mu - total_pajak_mu, 2 ),
                    IF
                        ( f.total_pajak_rp > 0, concat( "; ", "${param1}", " ", format( f.total_pajak_rp - memo_pajak, 2 )), "" ) 
                ) 
            ) AS CHAR ( 50 )) total_hutang,
        CONVERT (
            IF
                (
                    f.kode_mu = "${param1}",
                    f.netto_mu - f.memo_mu - f.lunas_mu,
                IF
                    ('N' = 'Y',
                        f.total_pajak_rp - f.memo_pajak - f.lunas_pajak,
                        f.netto_mu - f.memo_mu -(
                            f.total_pajak_mu -(
                                f.memo_pajak / f.kurs_pajak 
                            ))- f.lunas_mu 
                    ) 
                ),
            DECIMAL ( 18, 4 )) sisa_hutang,
            cast(
            IF
                (
                    f.kode_mu = "${param1}",
                    format( f.netto_mu - f.memo_mu - f.lunas_mu, 2 ),
                    concat(
                        f.kode_mu,
                        ' ',
                        format( f.netto_mu - f.memo_mu - f.lunas_mu - f.total_pajak_mu, 2 ),
                    IF
                        (
                            f.total_pajak_rp > 0,
                            concat(
                                '; ',
                            "${param1}",
                            ' ',
                        format( f.total_pajak_rp - f.memo_pajak - f.lunas_pajak, 2 )),
                        '' 
                    ))) AS CHAR ( 150 )) owing,
        CONVERT (
            IF
                ( f.kode_mu = "${param1}", f.netto_mu - f.memo_mu, f.netto_mu - f.memo_mu - f.total_pajak_mu ),
            DECIMAL ( 18, 4 )) faktur,
            f.lunas_mu,
            CONVERT (
                f.total_pajak_rp - f.memo_pajak,
            DECIMAL ( 18, 4 )) tot_pajak,
            f.lunas_pajak,
            adddate( IFNULL( f.tgl_trxfb, f.tgl_buku ), t.tempo ) tgl_jt,
            datediff(
                adddate( IFNULL( f.tgl_trxfb, f.tgl_buku ), t.tempo ),
            curdate()) hari,
            no_reff no_sj,
            ifnull( n.no_vch, '' ) AS no_vch,
            ifnull( m.keterangan, '' ) AS no_inv 
        FROM
            tb_m_fb f
            LEFT OUTER JOIN tb_m_termin t ON t.kode_termin = f.kode_termin
            LEFT OUTER JOIN tb_m_lpb p ON p.kode_lpb = f.kode_lpb
            LEFT OUTER JOIN tb_d_pembayaran d ON d.kode_fb = f.kode_fb 
            AND d.kode_dokumen = "${param2}"
            LEFT OUTER JOIN tb_d_vch m ON m.kode_fb = f.kode_fb
            LEFT OUTER JOIN tb_m_vch n ON n.kode_vch = m.kode_vch 
            AND n.jenis <> 'B' 
        WHERE
            f.kode_supp = "${param3}" 
            AND f.STATUS <> 'Tertutup' 
            AND NOT ( f.lunas_mu + f.memo_mu >= f.netto_mu ) 
        AND d.kode_dokumen IS NULL 
        ) p

   `;
    return dbEnt.query(selectSql);
};
const getListJurnalEdit = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    const setID = `SET @i = '${
        param2 === "P" || param2 === "K"
            ? "0001 - 0009"
            : param2 === "W"
            ? "1000 - 1999"
            : param2 === "T"
            ? "2000 - 2999"
            : "3000 - 3999"
    }'`;
    const selectSql = `
    SELECT
        m.*,
        a.no_akun AS no_akun,
        a.nama_akun AS nama_akun,
        a.tipe,
    IF
        (
            a.tipe = 'Kas',
            a.kode_mu,(
            SELECT
                kode_mu 
            FROM
                tb_perusahaan 
            )) AS kode_mu,
        k.no_kerja,
    IF
        (
            a.tipe = 'Hutang',
            sd.no_supp,
        IF
        ( a.tipe = 'Piutang', cd.no_cust, sl.no_subledger )) AS no_subledger,
    IF
        (
            a.tipe = 'Hutang',
            rsd.nama_relasi,
        IF
        ( a.tipe = 'Piutang', rcd.nama_relasi, sl.nama_subledger )) AS nama_subledger,
    IF
        (
            a.tipe = 'Hutang',
            concat( sd.no_supp, '-', rsd.nama_relasi ),
        IF
            (
                a.tipe = 'Piutang',
                concat( cd.no_cust, '-', rcd.nama_relasi ),
            concat( sl.no_subledger, '-', sl.nama_subledger ))) AS subledger,
        udf_issubledger ( m.kode_akun ) AS isledger,
        cc.nama_dept,
        dd.nama_kerja 
    FROM
        tb_d_jurnal m
        LEFT OUTER JOIN tb_m_akun a ON a.kode_akun = m.kode_akun
        LEFT OUTER JOIN tb_m_cust cd ON cd.kode_cust = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rcd ON rcd.kode_relasi = cd.kode_relasi
        LEFT OUTER JOIN tb_m_supp sd ON sd.kode_supp = m.kode_subledger
        LEFT OUTER JOIN tb_m_relasi rsd ON rsd.kode_relasi = sd.kode_relasi
        LEFT OUTER JOIN tb_m_subledger sl ON sl.kode_subledger = m.kode_subledger
        LEFT OUTER JOIN tb_m_kerja k ON k.kode_kerja = m.kode_kerja
        LEFT OUTER JOIN tb_m_dept cc ON cc.kode_dept = m.kode_dept
        LEFT OUTER JOIN tb_m_kerja dd ON dd.kode_kerja = m.kode_kerja 
    WHERE
        m.kode_dokumen = "${param1}" 
        AND m.id_dokumen BETWEEN LEFT ( @i, 4 ) 
        AND RIGHT ( @i, 4 ) 
    ORDER BY
        m.kredit_rp,
        m.debet_rp
   `;
    return dbEnt.query(setID).then(() => dbEnt.query(selectSql));
};

const getNoWarkat = async (ent, param1, param2) => {
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    SELECT
        no_warkat 
    FROM
        tb_m_keuangan 
    WHERE
        no_warkat = '${param1}' 
        AND kode_dokumen <> '${param2 === "all" ? "" : param2}'
   `;
    return dbEnt.query(selectSql);
};

const postStatusWarkatPHU = async (body, dbEnt) => {
    let connection;

    try {
        connection = await dbEnt.getConnection();
        await connection.beginTransaction();

        // Fungsi untuk memperbarui header PHU
        const updateHeaderPHU = async (body, connection) => {
            const SqlQueryHeader = `
                UPDATE tb_m_keuangan 
                SET 
                dokumen = ?,
                no_dokumen = ?,
                tgl_dokumen = ?,
                no_warkat = ?,
                tgl_valuta = ?,
                kode_cust = ?,
                kode_akun_debet = ?,
                kode_supp = ?,
                kode_akun_kredit = ?,
                kode_akun_diskon = ?,
                kurs = ?,
                debet_rp = ?,
                kredit_rp = ?,
                jumlah_rp = ?,
                jumlah_mu = ?,
                pajak = ?,
                kosong = ?,
                kepada = ?,
                catatan = ?,
                status = ?,
                userid = ?,
                tgl_update = ?,
                status_approved = ?,
                tgl_approved = ?,
                tgl_pengakuan = ?,
                no_TTP = ?,
                tgl_TTP = ?,
                kode_sales = ?,
                kode_fk = ?,
                approval = ?,
                tgl_setorgiro = ?,
                faktur = ?,
                barcode = ?,
                komplit = ?,
                validasi1 = ?,
                validasi2 = ?,
                validasi3 = ?,
                validasi_ho2 = ?,
                validasi_ho3 = ?,
                validasi_catatan = ?,
                tolak_catatan = ?,
                kode_kry = ?,
                tgl_trxdokumen = ?,
                api_id = ?,
                api_catatan = ?,
                api_pending = ?,
                kode_um = ?,
                no_kontrak_um = ? 
                WHERE
                    kode_dokumen = ?
            `;

            const headerValues = [
                "dokumen",
                "no_dokumen",
                "tgl_dokumen",
                "no_warkat",
                "tgl_valuta",
                "kode_cust",
                "kode_akun_debet",
                "kode_supp",
                "kode_akun_kredit",
                "kode_akun_diskon",
                "kurs",
                "debet_rp",
                "kredit_rp",
                "jumlah_rp",
                "jumlah_mu",
                "pajak",
                "kosong",
                "kepada",
                "catatan",
                "status",
                "userid",
                "tgl_update",
                "status_approved",
                "tgl_approved",
                "tgl_pengakuan",
                "no_TTP",
                "tgl_TTP",
                "kode_sales",
                "kode_fk",
                "approval",
                "tgl_setorgiro",
                "faktur",
                "barcode",
                "komplit",
                "validasi1",
                "validasi2",
                "validasi3",
                "validasi_ho2",
                "validasi_ho3",
                "validasi_catatan",
                "tolak_catatan",
                "kode_kry",
                "tgl_trxdokumen",
                "api_id",
                "api_catatan",
                "api_pending",
                "kode_um",
                "no_kontrak_um",
                "kode_dokumen",
            ]; // Memetakan nilai-nilai untuk header phu

            const headerValuesMapped = headerValues.map((a) => (body[a] !== undefined ? body[a] : null));
            const [headerResult] = await connection.query(SqlQueryHeader, headerValuesMapped);

            if (headerResult.affectedRows === 0) {
                throw new Error("Gagal memperbarui header PHU");
            }
        };

        // Fungsi untuk menyimpan detail jurnal
        const saveJurnalDetail = async (jurnal, connection, kode_dokumen) => {
            const SqlQueryJurnal = `
                INSERT INTO tb_d_jurnal 
                (kode_dokumen, id_dokumen, dokumen, tgl_dokumen, kode_akun, kode_subledger, kurs, debet_rp, kredit_rp, jumlah_rp, jumlah_mu, catatan, no_warkat, tgl_valuta, persen, kode_dept, kode_kerja, approval, posting, rekonsiliasi, tgl_rekonsil, userid, tgl_update, audit, kode_kry, kode_jual, no_kontrak_um) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const jurnalValues = [
                kode_dokumen,
                jurnal.id_dokumen,
                jurnal.dokumen,
                jurnal.tgl_dokumen,
                jurnal.kode_akun,
                jurnal.kode_subledger,
                jurnal.kurs,
                jurnal.debet_rp,
                jurnal.kredit_rp,
                jurnal.jumlah_rp,
                jurnal.jumlah_mu,
                jurnal.catatan,
                jurnal.no_warkat,
                jurnal.tgl_valuta,
                jurnal.persen,
                jurnal.kode_dept,
                jurnal.kode_kerja,
                jurnal.approval,
                jurnal.posting,
                jurnal.rekonsiliasi,
                jurnal.tgl_rekonsil,
                jurnal.userid,
                jurnal.tgl_update,
                jurnal.audit,
                jurnal.kode_kry,
                jurnal.kode_jual,
                jurnal.no_kontrak_um,
            ];

            const [jurnalResult] = await connection.query(SqlQueryJurnal, jurnalValues);

            if (!jurnalResult) {
                throw new Error("Gagal menyimpan detail jurnal");
            }
        };

        if (body.pelunasan === "Pencairan" || body.pelunasan === "Penolakan") {
            await updateHeaderPHU(body, connection);
            if (body.pelunasan === "Penolakan") {
                const minID = 2000;
                const maxID = 2999;
                const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen BETWEEN ? AND ?`;

                await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, minID, maxID]);
            }
            if (body.pelunasan === "Pencairan") {
                const minID = 3000;
                const maxID = 3999;
                const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen BETWEEN ? AND ?`;

                await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, minID, maxID]);
            }
            if (body.jurnal && Array.isArray(body.jurnal)) {
                for (const jurnal of body.jurnal) {
                    await saveJurnalDetail(jurnal, connection, body.kode_dokumen);
                }
            }

            await connection.commit();
            return {
                success: true,
                message: "Data PHU berhasil diperbarui.",
            };
        } else if (body.pelunasan === "Pembatalan") {
            for (const jurnal of body.jurnal) {
                const SqlDeleteDetailJurnal = `DELETE FROM tb_d_jurnal WHERE kode_dokumen = ? AND id_dokumen = ?`;

                await connection.query(SqlDeleteDetailJurnal, [body.kode_dokumen, jurnal.id_dokumen]);
            }

            await updateHeaderPHU(body, connection);
            await connection.commit();

            return {
                success: true,
                message: "Data PHU berhasil diperbarui.",
            };
        }
    } catch (error) {
        if (connection) {
            await connection.rollback();
        }
        throw error;
    } finally {
        if (connection) {
            connection.release();
        }
    }
};
const updatePelunasanFaktur = async (ent, param1, param2) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }
    let selectSql;
    if (param2 === "batal tolak") {
        selectSql = `
            UPDATE tb_m_fb c
            LEFT OUTER JOIN tb_d_pembayaran a ON a.kode_fb = c.kode_fb 
            SET c.lunas_mu = ifnull( c.lunas_mu, 0 )+ ifnull( a.bayar_mu, 0 ) 
            WHERE
                a.kode_dokumen = "${param1}"
        `;
    } else {
        selectSql = `
            UPDATE tb_m_fb c
            LEFT OUTER JOIN tb_d_pembayaran a ON a.kode_fb = c.kode_fb 
            SET c.lunas_mu =
            IF
                ((
                        ifnull( c.lunas_mu, 0 )- ifnull( a.bayar_mu, 0 ))<= 0,
                    0,
                ifnull( c.lunas_mu, 0 )- ifnull( a.bayar_mu, 0 )) 
            WHERE
                a.kode_dokumen = "${param1}"
        `;
    }
    await dbEnt.query(selectSql);
};
const updateStatusFaktur = async (ent, param1) => {
    const dbPools = await createBranchDBPools();
    const dbEnt = dbPools.pools[ent];
    if (!dbEnt) {
        throw new Error("Invalid 'ent' Value");
    }

    const selectSql = `
    UPDATE tb_m_fb c
    LEFT OUTER JOIN tb_d_pembayaran a ON a.kode_fb = c.kode_fb 
    SET STATUS =
    IF
        (
            c.kode_mu = "IDR",
        IF
            (
                c.lunas_mu = c.netto_mu - c.memo_mu,
                "Tertutup",
            IF
            ( c.lunas_mu = 0, "Terbuka", "Proses" )),
        IF
            ((
                    c.lunas_mu = c.netto_mu - c.memo_mu 
                    ) 
                AND ( c.lunas_pajak = c.total_pajak_rp - c.memo_pajak ),
                "Tertutup",
            IF
            (( c.lunas_mu = 0 ) AND ( c.lunas_pajak = 0 ), "Terbuka", "Proses" ))) 
    WHERE
        a.kode_dokumen = "${param1}"
   `;
    await dbEnt.query(selectSql);
};
module.exports = {
    getDetailReimbursement,
    patchDetailReimbursement,
    patchExportId,
    patchTglCair,
    postSimpanReimbursement,
    postSimpanReimbursementLoan,
    postSimpanReimbursementLoanDuty,
    getListPHU,
    getDetaiDataFaktur,
    getDetaiDataJurnal,
    getDaftarAkunPHU,
    getDaftarSupplierPHU,
    getDaftarUangMukaPHU,
    getDetailNoFakturPHU,
    getListAkunKeuangan,
    postSimpanPHU,
    patchUpdatePHU,
    getListDetailEdit,
    getListJurnalEdit,
    getListMasterEdit,
    getNoWarkat,
    postStatusWarkatPHU,
    updatePelunasanFaktur,
    updateStatusFaktur,
};
