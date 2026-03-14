const sqlite3 = require("sqlite3").verbose();
const DB_PATH = "./db.sqlite";

const db = new sqlite3.Database(DB_PATH);

db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        firstname TEXT,
        lastname TEXT,
        age INTEGER,
        password TEXT,
        email TEXT
    )
`);

class User {
    constructor(data) {
        this.id = data.id;
        this.firstname = data.firstname;
        this.lastname = data.lastname;
        this.age = data.age;
        this.password = data.password;
        this.email = data.email;
    }

    static create(data) { 
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO users (firstname, lastname, age, password, email) VALUES (?, ?, ?, ?, ?)`;
            db.run(sql, [data.firstname, data.lastname, data.age, data.password, data.email],
                function (err) {
                    if (err) {
                        return reject(err);
                    }
                    db.get("SELECT * FROM users WHERE id = ?", [this.lastID],
                        (err, row) => {
                            if (err) {
                                return reject(err);
                            }
                            resolve(new User(row));
                        }
                    );
                }
            );
        });
    }

    static find(id) {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM users WHERE id = ?", [id],
                (err, row) => {
                    if (err) {
                        return reject(err);
                    }
                    resolve(row ? new User(row) : null);
                }
            );
        });
    }

    static all() {
        return new Promise((resolve, reject) => {
            db.all("SELECT * FROM users", [], (err, rows) => {
                if (err) {
                    return reject(err);
                }
                const users = rows.map(row => {
                    return new User(row);
                });
                resolve(users);
            });
        });
    }

    static filterPassword(email, password) {
        return new Promise((resolve, reject) => {
            db.get("SELECT * FROM users WHERE email = ? AND password = ? LIMIT 1", [email, password],
                (err, row) => {
                    if (err) {
                        return reject(err)
                    };
                    resolve(row ? new User(row) : null);
                }
            );
        });
    }

    static update(id, field, value) {
        return new Promise((resolve, reject) => {
            const sql = `UPDATE users SET ${field} = ? WHERE id = ?`;

            db.run(sql, [value, id], function (err) {
                if (err) {
                    return reject(err);
                }

                User.find(id).then(user => resolve(user)).catch(err => reject(err));
            });
        });
    }

    static destroy(id) {
        return new Promise((resolve, reject) => {
            db.run("DELETE FROM users WHERE id = ?", [id], function (err) {
                    if (err) {
                        return reject(err)
                    };
                    resolve();
                }
            );
        });
    }

    toJSON() {
        const data = {
            id: this.id,
            firstname: this.firstname,
            lastname: this.lastname,
            age: this.age,
            email: this.email
        };
        return data;
    }
}

module.exports = User;
