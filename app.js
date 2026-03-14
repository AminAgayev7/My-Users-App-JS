const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const path = require("path");
const userController = require("./controllers/userController");

const app = express();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

app.use(session({
    secret: "supersecret",
    resave: false,
    saveUninitialized: true
}));

app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");


app.get("/", async (req, res) => {
    const users = await require("./models/user").all();
    res.render("index", { users });
});

app.get("/users", userController.getAllUsers);
app.post("/users", userController.createUser);
app.post("/sign_in", userController.signIn);
app.put("/users", userController.updatePassword);
app.delete("/sign_out", userController.signOut);
app.delete("/users", userController.deleteUser);

app.listen(8080, "0.0.0.0", () => {
    console.log("Server running on http://localhost:8080");
});
