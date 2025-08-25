const axios = require('axios');
const { ListMasterSalesman, ListAchievmentSalesman, quSales, quSal, quHistory, UpdateBankKry, quRealSalesman, SimpanSalesman, EditSalesman, UpdateSales } = require('../../../../models/erp/master/salesman');
const { getSetting } = require('../../../../models/erp/global');
const { initializeBranchConnections } = require('../../../../config/orm');
const moment = require('moment');
function getFormattedDate(offsetDays) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10); // "yyyy-mm-dd"
}

const getSalesmanBaruHRIS = async (req, res) => {
    const entitas = req.query.entitas;
    const params = req.query;

    const url = `http://10.10.1.109/api/v1/hris/list_employee_dlg_all_hris`;
    try {
        const salesman_baru = await axios.post(url, {
            params: {
                param1: 'all',
                param2: entitas,
                param3: 'all',
                param4: 'all',
                param5: 'all',
                param6: 'Salesman',
                param7: 'all',
                param8: getFormattedDate(-7),
                param9: getFormattedDate(7),
                param10: '1',
                param11: getFormattedDate(-7),
                param12: getFormattedDate(7),
            }
        });
        const salesmanBaru = salesman_baru.data.data;
        const filtered = salesmanBaru.filter(s => {
        return (params.param1 === 'all' || s.nama_sales.toLowerCase().startsWith(params.param1.toLowerCase())) &&
                (params.param2 === 'all' || s.jabatan.toLowerCase().startsWith(params.param2.toLowerCase())) &&
                (params.param3 === 'all' || s.aktif === params.param3) &&
                (params.param4 === 'all' || s.komisi === params.param4) &&
                (params.param5 === 'all' || s.opname === params.param5) &&
                (params.param6 === 'all' || s.internal === params.param6) &&
                (params.param7 === 'all' || s.hitungkpi === params.param7);
        });
        res.json({
            status: true,
            message: 'Get Salesman Baru HRIS Success',
            data: filtered,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getMasterSalesman = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await ListMasterSalesman(ent, params);

        res.json({
          status: true,
          message: 'Get Salesman Succses',
          data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error.message,
        });
    }
}

const getListKaryawanHRIS = async (req, res) => {
    const entitas = req.query.entitas;

    const url = `http://10.10.1.109/api/v1/hris/list_employee_dlg_all?`;
    try {
        const karyawan_hris = await axios.post(url, null, {
            params: {
                param1: 'all',
                param2: entitas,
                param3: 'all',
                param4: 'all',
                param5: 'all',
            }
        });
        const karyawan = karyawan_hris.data.data;
        res.json({
            status: true,
            message: 'Get Karyawan HRIS Success',
            data: karyawan,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getListAchievmentSalesman = async (req, res) => {
    const entitas = req.query.entitas;
    try {
        const [data] = await ListAchievmentSalesman(entitas);
        res.json({
            status: true,
            message: 'Get List Achievment Salesman Success',
            data: data,
        });
        
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getDetailSalesman = async (req, res) => {
    const ent = req.query.entitas;
    const params = req.query;

    try {
        const [data] = await quSales(ent, params);
        const [salesman] = await quSal(ent, params);
        const [history_salesman] = await quHistory(ent, params);
        res.json({
            status: true,
            message: 'Get Detail Salesman Success',
            data: data,
            salesman: salesman,
            history_salesman: history_salesman,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getRekeningHRIS = async (req, res) => {
    const entitas = req.query.entitas;
    const params = req.query;

    const url = `http://10.10.1.109/api/v1/hris/list_employee_dlg?`;
    try {
        const rekening_hris = await axios.post(url, null, {
            params: {
                param1: 'all',
                param2: 'all',
                param3: 'all',
                param4: params.param1,
            }
        });
        const rekening = rekening_hris.data.data.find((item) => item.emp_no === params.param1) || null;
        if (rekening) {
            
            const bank_account = rekening.bank_account;
            const bank_code = (rekening.bank_code) ? rekening.bank_code.replace(/_DEFAULT/g, '') : null;
            const account_name = rekening.account_name;
            const kode_hrm = rekening.emp_no;
            const entKry = rekening.worklocation_code;
            
            const params = {
                bank_account,
                bank_code,
                account_name,
                kode_hrm,
            }
            await UpdateBankKry(entKry, params);
        }
        res.json({
            status: true,
            message: 'Get Rekening HRIS Success',
            data: rekening,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getOMSalesman = async (req, res) => {
    const entitas = req.query.entitas;
    try {
    const [settings] = await getSetting(entitas);
    const data = settings.map((item) => {
        return {
            nama_manager: item.nama_manager,
        };
    }) || [];
        res.json({
            status: true,
            message: 'Get Salesman OM Success',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const getOldSalesman = async (req, res) => {
    const entitas = req.query.entitas;
    const params = req.query;
    try {
        const [data] = await quRealSalesman(entitas, params);
        res.json({
            status: true,
            message: 'Get Old Salesman Success',
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

const postSimpanSalesman = async (req, res) => {
    const { body } = req;
    const entitas = body.entitas;
    
    try {
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[entitas];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }
        const result = await dbEnt.transaction(async (t) => {
            const resPost = await SimpanSalesman(body, dbEnt, t);
            return resPost;
        });

        res.status(200).json({
            status: true,
            message: 'Create Salesman Berhasil',
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Create Salesman Gagal',
            serverMessage: error,
        });
    }
}
const patchEditSalesman = async (req, res) => {
    const { body } = req;
    const entitas = body.entitas;
    
    try {
        const dbPools = await initializeBranchConnections();
        const dbEnt = dbPools.pools[entitas];

        if (!dbEnt) {
            throw new Error("Invalid 'ent' value");
        }
        const result = await dbEnt.transaction(async (t) => {
            const resPost = await EditSalesman(body, dbEnt, t);
            return resPost;
        });

        res.status(200).json({
            status: true,
            message: 'Edit Salesman Berhasil',
            data: result,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Edit Salesman Gagal',
            serverMessage: error,
        });
    }
}

const getUpdateSalesmanHRIS = async (req, res) => {
    const entitas = req.query.entitas;
    const params = req.query;
    const dbPools = await initializeBranchConnections();
    const dbEnt = dbPools.pools[entitas];

    if (!dbEnt) {
        throw new Error("Invalid 'ent' value");
    }

    const url = `http://10.10.1.109/api/v1/hris/masa_kerja?`;
    try {
        const salesman = await axios.post(url, null, {
            params: {
                param1: 'all',
                param2: entitas,
                param3: '',
                param4: '',
            }
        });
        const employees = salesman.data.data;
        const ptable = employees.map((item) => {
            return {
                nip: item.NIP,
                nama_kry: item.Full_Name,
                idtelegram: item.id_telegram,
                tgl_keluar: (!item.tgl_keluar || item.tgl_keluar === '') ? null : moment(item.tgl_keluar).format('YYYY-MM-DD'),
                bank_account: item.bank_account,
                account_name: item.account_name,
                bank_code: (item.bank_code) ? item.bank_code.replace(/_DEFAULT/g, '') : ''
            }
        })
        
        await dbEnt.transaction(async (t) => {
            const resPost = await UpdateSales(ptable, dbEnt, t);
            return resPost;
        })
        res.status(200).json({
            status: true,
            message: 'Update Salesman HRIS Berhasil',
        });
    } catch (error) {
        res.status(500).json({
            message: 'Server Error',
            serverMessage: error,
        });
    }
}

module.exports = { 
    getSalesmanBaruHRIS,
    getMasterSalesman,
    getListKaryawanHRIS,
    getListAchievmentSalesman,
    getDetailSalesman,
    getRekeningHRIS,
    getOMSalesman,
    getOldSalesman,
    postSimpanSalesman,
    patchEditSalesman,
    getUpdateSalesmanHRIS
};