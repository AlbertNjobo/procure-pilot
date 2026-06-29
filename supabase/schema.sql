-- Enable pgvector for RAG
CREATE EXTENSION IF NOT EXISTS vector;

-- Requests table
CREATE TABLE IF NOT EXISTS requests (
  id TEXT PRIMARY KEY,
  item TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  specifications TEXT,
  department TEXT NOT NULL,
  requested_by TEXT NOT NULL,
  deadline TEXT NOT NULL,
  justification TEXT,
  line_items TEXT DEFAULT '[]',
  status TEXT DEFAULT 'Draft',
  estimated_total REAL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vendors table
CREATE TABLE IF NOT EXISTS vendors (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  rating REAL DEFAULT 0,
  fulfilled INTEGER DEFAULT 0,
  email TEXT
);

-- Quotes table
CREATE TABLE IF NOT EXISTS quotes (
  id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES requests(id),
  vendor_id TEXT REFERENCES vendors(id),
  unit_price REAL NOT NULL,
  delivery_days INTEGER NOT NULL,
  warranty TEXT,
  notes TEXT,
  score REAL DEFAULT 0,
  recommended INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Approvals table (audit trail)
CREATE TABLE IF NOT EXISTS approvals (
  id BIGSERIAL PRIMARY KEY,
  request_id TEXT REFERENCES requests(id),
  action TEXT NOT NULL,
  actor TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Policy documents for RAG
CREATE TABLE IF NOT EXISTS policy_documents (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT,
  embedding vector(1536)
);

-- Vendor tokens for portal links
CREATE TABLE IF NOT EXISTS vendor_tokens (
  id TEXT PRIMARY KEY,
  request_id TEXT REFERENCES requests(id),
  vendor_id TEXT REFERENCES vendors(id),
  token TEXT UNIQUE NOT NULL,
  used INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Vendor uploads
CREATE TABLE IF NOT EXISTS vendor_uploads (
  id BIGSERIAL PRIMARY KEY,
  request_id TEXT REFERENCES requests(id),
  vendor_id TEXT REFERENCES vendors(id),
  file_name TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  file_path TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users profile table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  full_name TEXT,
  department TEXT,
  role TEXT DEFAULT 'requester',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_requests_status ON requests(status);
CREATE INDEX IF NOT EXISTS idx_requests_department ON requests(department);
CREATE INDEX IF NOT EXISTS idx_quotes_request_id ON quotes(request_id);
CREATE INDEX IF NOT EXISTS idx_approvals_request_id ON approvals(request_id);
CREATE INDEX IF NOT EXISTS idx_vendor_tokens_token ON vendor_tokens(token);
CREATE INDEX IF NOT EXISTS idx_policy_documents_embedding ON policy_documents USING ivfflat (embedding vector_cosine_ops) WITH (lists = 10);

-- Seed vendors
INSERT INTO vendors (id, name, category, rating, fulfilled, email) VALUES
  ('v1', 'TechSupply Co', 'Electronics & Hardware', 4.8, 142, 'quotes@techsupply.co'),
  ('v2', 'OfficeGear Direct', 'Office Furniture', 4.5, 98, 'rfq@officegear.com'),
  ('v3', 'Prime Hardware', 'Electronics & Hardware', 4.1, 76, 'sales@primehw.com'),
  ('v4', 'ErgoWorks Inc', 'Office Furniture', 4.7, 64, 'orders@ergoworks.com'),
  ('v5', 'PixelSoft Licensing', 'Software & Licenses', 4.6, 51, 'enterprise@pixelsoft.io'),
  ('v6', 'SafetyFirst Supply', 'Industrial & Safety', 4.3, 88, 'bids@safetyfirst.com')
ON CONFLICT (id) DO NOTHING;

-- Seed policy documents
INSERT INTO policy_documents (title, content, category) VALUES
  ('Spending Limits', 'Engineering: single purchase up to $10,000 requires manager approval. Over $10,000 requires VP approval. Marketing: single purchase up to $5,000 requires manager approval. Over $5,000 requires director approval. All departments: purchases over $25,000 require CFO approval.', 'spending'),
  ('Vendor Requirements', 'All vendors must be on the approved vendor list. New vendors require a 30-day evaluation period. Vendor must have minimum 4.0 rating and at least 20 fulfilled orders. Exceptions require written justification and VP approval.', 'vendors'),
  ('Warranty Policy', 'All hardware purchases must include a minimum 1-year warranty. Preferred warranty is 3+ years. Software licenses must include active support subscription. Extended warranty required for purchases over $5,000.', 'warranty'),
  ('Delivery Requirements', 'Standard delivery: within 30 business days. Urgent requests: within 7 business days with justification. International vendors: additional 15 business days allowed. All deliveries must include tracking information.', 'delivery'),
  ('Procurement Process', 'Step 1: Employee submits requisition. Step 2: Department manager reviews and approves. Step 3: Procurement team matches vendors and sends RFQ. Step 4: Vendors submit quotes within 5 business days. Step 5: AI agent evaluates quotes. Step 6: Finance approves. Step 7: Purchase order generated.', 'process')
ON CONFLICT DO NOTHING;

-- RLS policies (enable per table as needed)
ALTER TABLE requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendor_uploads ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all data
CREATE POLICY "Allow authenticated read" ON requests FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read" ON vendors FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read" ON quotes FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read" ON approvals FOR SELECT USING (true);
CREATE POLICY "Allow authenticated read" ON notifications FOR SELECT USING (true);

-- Allow authenticated users to insert/update
CREATE POLICY "Allow authenticated insert" ON requests FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON requests FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated insert" ON quotes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON quotes FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated insert" ON approvals FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated insert" ON vendor_tokens FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON vendor_tokens FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated insert" ON vendor_uploads FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated insert" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON notifications FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated insert" ON user_profiles FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow authenticated update" ON user_profiles FOR UPDATE USING (true);
CREATE POLICY "Allow authenticated read" ON user_profiles FOR SELECT USING (true);
