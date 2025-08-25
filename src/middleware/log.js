// const logRequest = (req, res, next) => {
//   const currentDateTime = new Date();

//   const year = currentDateTime.getFullYear();
//   const month = String(currentDateTime.getMonth() + 1).padStart(2, "0");
//   const day = String(currentDateTime.getDate()).padStart(2, "0");
//   const hours = String(currentDateTime.getHours()).padStart(2, "0");
//   const minutes = String(currentDateTime.getMinutes()).padStart(2, "0");
//   const seconds = String(currentDateTime.getSeconds()).padStart(2, "0");

//   const formattedDateTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

//   console.log("log req ke PATH", req.path, formattedDateTime);
//   next();
// };

// module.exports = logRequest;

const fs = require("fs");
const path = require("path");
const moment = require("moment");
const raw = require("raw-body");

const logRequest = (req, res, next) => {
    const formattedDateTime = moment().format("DD-MM-YYYY HH:mm:ss");
    const formattedDate = moment().format("DD-MM-YYYY");

    if (
        (req.method === "POST" &&
            req.path !== "/erp/detail_reimbursement" &&
            req.path !== "/erp/master_user" &&
            req.path !== "/erp/send_image_wa" &&
            req.path !== "/upload") ||
            req.path === "/erp/send_text" ||
            req.path === "/erp/send_text_otp"
    ) {
        raw(
            req,
            {
                length: req.headers["content-length"],
                limit: "1mb",
                encoding: true,
            },
            (err, body) => {
                if (err) {
                    console.error("Error reading raw body:", err);
                    return next(err);
                }

                let logMessage;
                if (req.method === "GET" && (req.path === "/send_text" || req.path === "/send_text_otp")) {
                    logMessage = `${formattedDateTime} ${req.path} ${JSON.stringify(req.query)}\n\n`;
                } else {
                    logMessage = `${formattedDateTime}${req.path} ${body}\n\n`;
                }

                const logFilePath = path.join(__dirname, "logs", `${formattedDate}.log`);

                fs.appendFile(logFilePath, logMessage, (err) => {
                    if (err) {
                        console.error("Error writing to log file:", err);
                    }
                });

                console.log("log req ke PATH", req.path, formattedDateTime, req.ip);
            }
        );
    } else {
        console.log("log req ke PATH", req.path, formattedDateTime, req.ip);
    }

    next();
};

module.exports = logRequest;
