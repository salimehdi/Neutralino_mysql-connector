const fs = require("fs");
const websocket = require("websocket").w3cwebsocket;
const { v4: uuidv4 } = require("uuid");
const mysql = require("mysql2/promise");

// Global variable to hold the database connection
let connection;

// get authentication info
let authInfo = fs.readFileSync(".tmp/auth_info.json");
authInfo = JSON.parse(authInfo);

const NL_PORT = authInfo.nlPort;
const NL_TOKEN = authInfo.nlToken;
const NL_CTOKEN = authInfo.nlConnectToken;
const NL_EXTID = "js.neutralino.sample.backend";

const WS_URL = `ws://localhost:${NL_PORT}?extensionId=${NL_EXTID}&connectToken=${NL_CTOKEN}`

let ws;

function sendToApp(event, data) {
    ws.send(JSON.stringify({
        id: uuidv4(),
        method: "app.broadcast",
        accessToken: NL_TOKEN,
        data: { event, data }
    }));
}

async function handleDBConnect({ dbName, dbPassword }) {
    try {
        // If a connection already exists, close it before creating a new one.
        if (connection) {
            await connection.end();
        }

        connection = await mysql.createConnection({
            host: "localhost",
            user: "root",
            password: dbPassword,
            database: dbName
        });

        sendToApp("dbResponse", `✅ Connected to ${dbName}`);
    } catch (err) {
        sendToApp("dbResponse", `❌ Connection failed: ${err.message}`);
    }
}

async function handleQuery({ query }) {
    if (!connection) {
        sendToApp("queryResponse", "❌ Error: Not connected to a database.");
        return;
    }

    try {
        const [rows] = await connection.execute(query);
        sendToApp("queryResponse", JSON.stringify(rows, null, 2)); // Send back formatted JSON
    } catch (err) {
        sendToApp("queryResponse", `❌ Query failed: ${err.message}`);
    }
}


function onmessage(e) {
    if (typeof e.data === "string") {
        const message = JSON.parse(e.data);
        switch (message.event) {
            case "windowClose":
                if (connection) {
                    connection.end();
                }
                ws.close(0);
                process.exit();
                break;
            case "dbConnect":
                handleDBConnect(message.data);
                break;
            case "query":
                handleQuery(message.data);
                break;
        }
    }
}

ws = new websocket(WS_URL);
ws.onopen = () => console.log("Connected to Neutralino app");
ws.onmessage = onmessage;
ws.onerror = (e) => console.log("There is a connection error!", e);
ws.onclose = () => process.exit();