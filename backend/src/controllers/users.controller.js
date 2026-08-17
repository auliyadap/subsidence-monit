const db = require("../db");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const DELETED_COL = "deleted_at";

function randomPassword(len = 10) {
  return crypto.randomBytes(32).toString("base64url").slice(0, len);
}

exports.listUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || "10", 10)));
    const q = (req.query.q || "").trim();
    const status = (req.query.status || "").trim();

    const where = [`${DELETED_COL} IS NULL`];
    const vals = [];
    let i = 1;

    if (q) {
      where.push(`(COALESCE(name,'') ILIKE $${i} OR username ILIKE $${i} OR COALESCE(email,'') ILIKE $${i})`);
      vals.push(`%${q}%`);
      i++;
    }
    if (status) {
      where.push(`status = $${i}`);
      vals.push(status);
      i++;
    }

    const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
    const offset = (page - 1) * limit;

    const totalQ = await db.query(`SELECT COUNT(*)::int AS n FROM users ${whereSql}`, vals);
    const total = totalQ.rows[0]?.n || 0;

    const rowsQ = await db.query(
      `
      SELECT id, name, username, email, status, last_login, created_at
      FROM users
      ${whereSql}
      ORDER BY created_at DESC NULLS LAST, id DESC
      LIMIT $${i} OFFSET $${i + 1}
      `,
      [...vals, limit, offset]
    );

const sumQ = await db.query(`
  SELECT
    COUNT(*)::int AS total,
    COUNT(*) FILTER (WHERE status='active')::int AS active,
    COUNT(*) FILTER (WHERE status='inactive')::int AS inactive
  FROM users
  WHERE ${DELETED_COL} IS NULL
`);


    res.json({ items: rowsQ.rows, total, page, limit, summary: sumQ.rows[0] });
  } catch (e) {
    next(e);
  }
};

exports.createUser = async (req, res, next) => {
  try {
    const { name, username, email, status = "active", password } = req.body || {};
    if (!username) return res.status(400).json({ message: "username wajib" });

    const pw = (password && String(password).trim()) || "";
    if (pw && pw.length < 6) return res.status(400).json({ message: "password minimal 6 karakter" });

    const tempPassword = pw || randomPassword(10);
    const hash = await bcrypt.hash(tempPassword, 10);

    const q = await db.query(
      `
      INSERT INTO users (name, username, email, password, status, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,NOW(),NOW())
      RETURNING id, name, username, email, status, last_login, created_at
      `,
      [name || null, username, email || null, hash, status]
    );

    res.status(201).json({ ...q.rows[0], tempPassword });
  } catch (e) {
    if (String(e.code) === "23505") return res.status(409).json({ message: "username/email sudah dipakai" });
    next(e);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = req.params.id;
    const { name, username, email, status, password } = req.body || {};

    const cur = await db.query(`SELECT * FROM users WHERE id=$1`, [id]);
    if (!cur.rows.length) return res.status(404).json({ message: "User tidak ditemukan" });

    const nextData = {
      name: name ?? cur.rows[0].name,
      username: username ?? cur.rows[0].username,
      email: (email === "" ? null : (email ?? cur.rows[0].email)),
      status: status ?? cur.rows[0].status,
    };

    const vals = [nextData.name, nextData.username, nextData.email, nextData.status];
    let idx = 5;
    let pwSql = "";

    if (password && String(password).trim()) {
      const pw = String(password).trim();
      if (pw.length < 6) return res.status(400).json({ message: "password minimal 6 karakter" });
      const hash = await bcrypt.hash(pw, 10);
      pwSql = `, password=$${idx}`;
      vals.push(hash);
      idx++;
    }

    vals.push(id);

    const q = await db.query(
      `
      UPDATE users
      SET name=$1, username=$2, email=$3, status=$4, updated_at=NOW()
      ${pwSql}
      WHERE id=$${idx}
      RETURNING id, name, username, email, status, last_login, created_at
      `,
      vals
    );

    res.json(q.rows[0]);
  } catch (e) {
    if (String(e.code) === "23505") return res.status(409).json({ message: "username/email sudah dipakai" });
    next(e);
  }
};

exports.softDeleteUser = async (req, res, next) => {
  try {
    const id = req.params.id;

    const q = await db.query(
      `
      UPDATE users
      SET ${DELETED_COL} = NOW(),
          status = 'inactive',
          updated_at = NOW()
      WHERE id = $1 AND ${DELETED_COL} IS NULL
      RETURNING id
      `,
      [id]
    );

    if (!q.rows.length) return res.status(404).json({ message: "User tidak ditemukan / sudah terhapus" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
};


exports.setStatus = async (req, res, next) => {
  try {
    const id = req.params.id;
    let status = req.body?.status;

    if (typeof status === "string") status = status.trim().toLowerCase();

    if (!["active", "inactive"].includes(status)) {
      return res.status(400).json({
        message: "status harus active/inactive",
        received: req.body,
      });
    }

    const q = await db.query(
      `UPDATE users SET status=$1, updated_at=NOW() WHERE id=$2 RETURNING id, status`,
      [status, id]
    );

    if (!q.rows.length) return res.status(404).json({ message: "User tidak ditemukan" });
    res.json(q.rows[0]);
  } catch (e) {
    next(e);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const id = req.params.id;
    const tempPassword = randomPassword(10);
    const hash = await bcrypt.hash(tempPassword, 10);

    const q = await db.query(
      `UPDATE users SET password=$1, updated_at=NOW() WHERE id=$2 RETURNING id`,
      [hash, id]
    );

    if (!q.rows.length) return res.status(404).json({ message: "User tidak ditemukan" });
    res.json({ id, tempPassword });
  } catch (e) {
    next(e);
  }
};

