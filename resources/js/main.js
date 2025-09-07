const extensionId = "js.neutralino.sample.backend";

function showOutput(msg) {
    document.getElementById("output").value = msg;
}

function showQueryOutput(data) {
    document.getElementById("queryOutput").value = data;
}

async function connectDB() {
    const dbName = document.getElementById("dbName").value;
    const dbPassword = document.getElementById("dbPassword").value;

    if(!dbName || !dbPassword) {
        showOutput("Please enter both DB name and password.");
        return;
    }

    try {
        await Neutralino.extensions.dispatch(extensionId, "dbConnect", { dbName, dbPassword });
        showOutput("Sent DB credentials to backend...");
    } catch {
        showOutput("Error: Extension isn't loaded!");
    }
}

async function executeQuery() {
    const query = document.getElementById("queryInput").value;
    if(!query) {
        showQueryOutput("Please enter a query.");
        return;
    }

    try {
        await Neutralino.extensions.dispatch(extensionId, "query", { query });
        showQueryOutput("Sent query to the backend...");
    } catch {
        showQueryOutput("Error: Extension isn't loaded!");
    }
}


function openDocs() {
    Neutralino.os.open("https://neutralino.js.org/docs");
}

function openTutorial() {
    Neutralino.os.open("https://www.youtube.com/watch?v=txDlNNsgSh8&list=PLvTbqpiPhQRb2xNQlwMs0uVV0IN8N-pKj");
}

function onWindowClose() {
    Neutralino.app.exit();
}

function onDBResponse(evt) {
    showOutput(evt.detail);
}

function onQueryResponse(evt) {
    showQueryOutput(evt.detail);
}

Neutralino.init();

// Listeners
Neutralino.events.on("windowClose", onWindowClose);
Neutralino.events.on("dbResponse", onDBResponse);
Neutralino.events.on("queryResponse", onQueryResponse);