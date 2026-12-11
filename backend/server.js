
const createApp = require("./app");

const app = createApp();

const PORT = process.env.PORT || 8080;

app.listen(PORT, () => {

    console.log("================================");
    console.log("       PAYGUARD BACKEND");
    console.log("================================");

    console.log(
        `Server running at http://localhost:${PORT}`
    );
});
