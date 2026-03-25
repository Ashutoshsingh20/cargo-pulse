import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database(path.join(__dirname, 'cargo.db'), { verbose: console.log });

// Schema initialization
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    company_name TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS shipments (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    tracking_number TEXT UNIQUE NOT NULL,
    carrier TEXT NOT NULL,
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    status TEXT NOT NULL,
    current_location TEXT,
    estimated_delivery INTEGER,
    actual_delivery INTEGER,
    cargo_type TEXT NOT NULL,
    weight_kg REAL NOT NULL,
    dimensions_json TEXT,
    temperature_sensitive INTEGER DEFAULT 0,
    priority_level TEXT DEFAULT 'standard',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tracking_events (
    id TEXT PRIMARY KEY,
    shipment_id TEXT NOT NULL,
    timestamp INTEGER NOT NULL,
    location TEXT NOT NULL,
    status_code TEXT NOT NULL,
    description TEXT NOT NULL,
    latitude REAL,
    longitude REAL,
    FOREIGN KEY (shipment_id) REFERENCES shipments(id)
  );

  CREATE TABLE IF NOT EXISTS analytics_snapshots (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    snapshot_date INTEGER NOT NULL,
    total_shipments INTEGER NOT NULL,
    in_transit INTEGER NOT NULL,
    delivered INTEGER NOT NULL,
    delayed INTEGER NOT NULL,
    avg_delivery_time_hours REAL,
    on_time_percentage REAL,
    cost_estimate_usd REAL,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS carrier_performance (
    id TEXT PRIMARY KEY,
    carrier TEXT NOT NULL,
    period_start INTEGER NOT NULL,
    period_end INTEGER NOT NULL,
    total_shipments INTEGER NOT NULL,
    on_time_deliveries INTEGER NOT NULL,
    avg_delay_hours REAL,
    reliability_score REAL
  );

  CREATE INDEX IF NOT EXISTS idx_shipments_user ON shipments(user_id);
  CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
  CREATE INDEX IF NOT EXISTS idx_tracking_events_shipment ON tracking_events(shipment_id);
  CREATE INDEX IF NOT EXISTS idx_analytics_user_date ON analytics_snapshots(user_id, snapshot_date);
`);

console.log('✅ Database initialized with schema');

export default db;
