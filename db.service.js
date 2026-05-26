const Database = require('better-sqlite3');
const path = require('path');

class DBService {
    constructor() {
        this.db = new Database(path.join(__dirname, '../../database.sqlite'));
        this.init();
    }

    init() {
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                number TEXT,
                status TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            );
        `);
    }

    logMessage(number, status) {
        const stmt = this.db.prepare('INSERT INTO logs (number, status) VALUES (?, ?)');
        stmt.run(number, status);
    }

    getSentCountToday() {
        const row = this.db.prepare("SELECT COUNT(*) as count FROM logs WHERE date(timestamp) = date('now')").get();
        return row.count;
    }

    getLogs() {
        return this.db.prepare('SELECT * FROM logs ORDER BY timestamp DESC').all();
    }
}

module.exports = DBService;
