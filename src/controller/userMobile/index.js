const userMobileModels = require("../../models/userMobile/index");
const axios = require("axios");
const {
    dbPool,
    dbPool999,
    xdbPool911,
    dbPoolSales,
    dbPoolFasdbs,
    dbPool100,
    dbPool114,
    dbPool102,
    dbPool103,
    dbPool104,
    dbPool105,
    dbPool106,
    dbPool107,
    dbPool109,
    dbPool110,
    dbPool111,
    dbPool112,
    dbPool113,
    dbPool116,
    dbPool118,
    dbPool119,
    dbPool120,
    dbPool121,
    dbPool122,
    dbPool300,
    dbPool302,
    dbPool303,
    dbPool800,
    dbPool898,
    dbPool201,
} = require("../../config/database");

const getListUser = async (req, res) => {
    // console.log(req.query.entitas);
    const ent = req.query.entitas;
    const is_active = req.query.is_active;
    try {
        const [data] = await userMobileModels.getListUser(ent, is_active);

        res.json({
            status: true,
            message: "Get List User Success",
            data: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListEntitas = async (req, res) => {
    // console.log(req.query.entitas);
    try {
        const [data] = await userMobileModels.getListEntitas();

        res.json({
            status: true,
            message: "Get List Entitas Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListRole = async (req, res) => {
    // console.log(req.query.entitas);
    try {
        const [data] = await userMobileModels.getListRole();

        res.json({
            status: true,
            message: "Get List Role Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListSales = async (req, res) => {
    // console.log(req.query.entitas);
    const ent = req.query.entitas;
    const role = req.query.role;
    try {
        const [data] = await userMobileModels.getListSales(ent, role);

        res.json({
            status: true,
            message: "Get List Sales Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListSalesSpv = async (req, res) => {
    // console.log(req.query.entitas);
    const ent = req.query.entitas;
    try {
        const [data] = await userMobileModels.getListSalesSpv(ent);

        res.json({
            status: true,
            message: "Get List Sales Spv Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getListNipHris = async (req, res) => {
    // console.log(req.query.entitas);
    const role = req.query.role;
    const url = process.env.API_URL_HRIS;
    try {
        const response = await axios.get(`${url}/nip_hris`, {
            params: {
                role: role,
            },
        });
        const nipHris = response.data.data;

        res.json({
            status: true,
            message: "Get List Nip HRIS Success",
            entitas: nipHris,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const postSimpanRegister = async (req, res) => {
    let connection; // Variabel untuk koneksi MySQL2

    const { body } = req;
    try {
        connection = await dbPoolSales.getConnection();

        // Begin a transaction by executing a SQL statement
        await connection.query("START TRANSACTION");

        let headerResult;
        try {
            // Simpan data header
            headerResult = await userMobileModels.postSimpanRegister(body, dbPoolSales);

            // Commit the transaction if everything is successful
            await connection.query("COMMIT");
        } catch (error) {
            console.error(error);

            // Rollback the transaction if there's an error in header or detail
            await connection.query("ROLLBACK");

            return res.status(500).json({
                status: false,
                message: "Server Error POST",
                serverMessage: error.message,
            });
        }

        return res.status(201).json({
            status: true,
            message: "Simpan Registrasi Akun Mobile Success",
            data: body,
        });
    } catch (error) {
        console.error(error);

        return res.status(500).json({
            status: false,
            message: "Server Error POST",
            serverMessage: error.message,
        });
    } finally {
        // Always ensure to release the connection back to the pool after usage
        if (connection) {
            connection.release();
        }
    }
};

const getListRoleOm = async (req, res) => {
    // console.log(req.query.entitas);
    try {
        const [data] = await userMobileModels.getListRoleOm();

        res.json({
            status: true,
            message: "Get List Role OM Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const getUserId = async (req, res) => {
    const ent = req.query.entitas;
    const nip = req.query.nip;
    const nama_user = req.query.nama_user;
    try {
        const [data] = await userMobileModels.getUserId(ent, nip, nama_user);

        res.json({
            status: true,
            message: "Get List User Id Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchHapusUser = async (req, res) => {
    const { body } = req;
    try {
        await userMobileModels.patchHapusUser(body);
        res.status(200).json({
            status: true,
            message: "Patch Hapus User Succsess",
            data: body,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error POST",
            serverMessage: error.message,
        });
    }
};

const getListUserById = async (req, res) => {
    const ent = req.query.entitas;
    const id = req.query.id;
    try {
        const [data] = await userMobileModels.getListUserById(ent, id);

        res.json({
            status: true,
            message: "Get List User By Id Success",
            entitas: data,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error",
            serverMessage: error.message,
        });
    }
};

const patchEditUser = async (req, res) => {
    const { body } = req;
    try {
        await userMobileModels.patchEditUser(body);
        res.status(200).json({
            status: true,
            message: "Patch Edit User Succsess",
            data: body,
        });
    } catch (error) {
        res.status(500).json({
            message: "Server Error POST",
            serverMessage: error.message,
        });
    }
};

module.exports = {
    getListUser,
    getListEntitas,
    getListRole,
    getListSales,
    getListSalesSpv,
    getListNipHris,
    postSimpanRegister,
    getListRoleOm,
    getUserId,
    patchHapusUser,
    getListUserById,
    patchEditUser,
};
