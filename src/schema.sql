-- Election Results Database Schema

-- Drop tables if they exist (for development)
DROP TABLE IF EXISTS party_results;
DROP TABLE IF EXISTS constituencies;

-- Constituencies table
CREATE TABLE IF NOT EXISTS constituencies (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Party results table (stores votes per party per constituency)
CREATE TABLE IF NOT EXISTS party_results (
  id SERIAL PRIMARY KEY,
  constituency_id INTEGER NOT NULL REFERENCES constituencies(id) ON DELETE CASCADE,
  party_code VARCHAR(50) NOT NULL,
  votes INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(constituency_id, party_code)
);

-- Indexes for faster queries
CREATE INDEX IF NOT EXISTS idx_party_results_constituency ON party_results(constituency_id);
CREATE INDEX IF NOT EXISTS idx_party_results_party ON party_results(party_code);
CREATE INDEX IF NOT EXISTS idx_constituencies_name ON constituencies(name);

-- Function to update timestamp on modification
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for auto-updating timestamps
DROP TRIGGER IF EXISTS update_constituencies_updated_at ON constituencies;
CREATE TRIGGER update_constituencies_updated_at
    BEFORE UPDATE ON constituencies
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_party_results_updated_at ON party_results;
CREATE TRIGGER update_party_results_updated_at
    BEFORE UPDATE ON party_results
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
