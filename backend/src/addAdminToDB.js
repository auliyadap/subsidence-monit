const bcrypt = require("bcryptjs");
const { Pool } = require("pg");

const pool = new Pool({
    user:"postgres",
    password:"admin",
    host:"localhost",
    database:"db_landsub",
    port:5432
});

(async ()=>{
    const newPassword = "admin";  // <<< password baru di sini
    const hash = await bcrypt.hash(newPassword, 10);

    await pool.query(
        "INSERT INTO users(username,password) VALUES ($1,$2)",
        ["admin", hash]
    );

    console.log(`=== Admin berhasil dibuat ===`);
    console.log(`Username: admin`);
    console.log(`Password: ${newPassword}`);
    process.exit();
})();
