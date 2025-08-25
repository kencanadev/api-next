const { saveToken, verifyToken } = require("./libs/aksesToken.js");
const {
  getListEmployeeHris,
  getMasterGradeHRIS,
  getMasterLocationsHRIS,
  getMasterPositionsHRIS,
} = require("./libs/endpoint.js");

const filePath = "./src/middleware/encryptedAksesToken.json";
const getAksesToken = async (req, res) => {
  const param1 = req.query.param1;
  // random string

  try {
    // Asal Token = "Token UNTUK API YANG AKAN DIGUNAKAN OLEH ULTIMO" lalu dihash menjadi "f51f003057d258d519e470affbb8f5d3fa67ff941afa8745179979828976d9c7"
    // Encode parameter ke dalam base64 sebagai token
    const token = Buffer.from(param1).toString("base64");

    // Simpan token ke dalam file
    saveToken(token, filePath);

    res.json({
      status: true,
      message: "Get getAksesToken Success",
      data: {
        text: param1,
        token: token,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      serverMessage: error.message,
    });
  }
};

const getHris = async (req, res) => {
  const token = req.headers["x-kcn-akses-token"];
  const endpoint = req.headers["x-kcnendpoint"];

  if (!token) {
    return res.status(401).json({
      status: false,
      message: "Unauthorized: No token provided",
    });
  }

  try {
    const isValid = verifyToken(token, filePath);
    if (!isValid) {
      return res.status(401).json({
        status: false,
        message: "Unauthorized: Invalid token",
      });
    }
    // Jika token valid, lanjutkan dengan logika endpoint
    if (endpoint === "list_employee") {
      await getListEmployeeHris(req, res);
    } else if (endpoint === "master_grade") {
      await getMasterGradeHRIS(req, res);
    } else if (endpoint === "master_locations") {
      await getMasterLocationsHRIS(req, res);
    } else if (endpoint === "master_positions") {
      await getMasterPositionsHRIS(req, res);
    } else {
      res.status(401).json({
        status: false,
        message: "Error: Invalid Endpoint",
      });
    }
  } catch (error) {
    res.status(500).json({
      message: "Server Error",
      serverMessage: error.message,
    });
  }
};

module.exports = {
  getAksesToken,
  getHris,
};
