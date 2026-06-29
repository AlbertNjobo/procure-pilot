CREATE TABLE IF NOT EXISTS negotiations (
  id BIGSERIAL PRIMARY KEY,
  request_id TEXT REFERENCES requests(id),
  vendor_id TEXT REFERENCES vendors(id),
  status TEXT DEFAULT 'pending',
  current_bid REAL,
  initial_bid REAL,
  round INTEGER DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS negotiation_messages (
  id BIGSERIAL PRIMARY KEY,
  negotiation_id BIGINT REFERENCES negotiations(id),
  sender TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE negotiations ENABLE ROW LEVEL SECURITY;
ALTER TABLE negotiation_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow authenticated read" ON negotiations FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON negotiations FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON negotiations FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated read" ON negotiation_messages FOR SELECT USING (true);
CREATE POLICY "Allow authenticated insert" ON negotiation_messages FOR INSERT WITH CHECK (true);
