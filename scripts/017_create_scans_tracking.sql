-- Create scans tracking table
CREATE TABLE IF NOT EXISTS qr_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  qrcode_id UUID NOT NULL REFERENCES qrcodes(id) ON DELETE CASCADE,
  campaign_id UUID NOT NULL REFERENCES campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  organization_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
  
  -- Scan metadata
  scanned_at TIMESTAMPTZ DEFAULT NOW(),
  
  -- User data captured
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT, -- 'mobile', 'tablet', 'desktop'
  browser TEXT,
  os TEXT,
  
  -- Location data
  country TEXT,
  city TEXT,
  region TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Referrer data
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  
  -- Lead capture (if form filled)
  lead_captured BOOLEAN DEFAULT false,
  lead_name TEXT,
  lead_email TEXT,
  lead_phone TEXT,
  lead_company TEXT,
  lead_notes TEXT,
  
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_qr_scans_qrcode ON qr_scans(qrcode_id);
CREATE INDEX idx_qr_scans_campaign ON qr_scans(campaign_id);
CREATE INDEX idx_qr_scans_user ON qr_scans(user_id);
CREATE INDEX idx_qr_scans_organization ON qr_scans(organization_id);
CREATE INDEX idx_qr_scans_date ON qr_scans(scanned_at);
CREATE INDEX idx_qr_scans_lead_captured ON qr_scans(lead_captured);

-- Enable RLS
ALTER TABLE qr_scans ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view own scans" ON qr_scans FOR SELECT USING (
  auth.uid() = user_id
);

CREATE POLICY "Public can insert scans" ON qr_scans FOR INSERT WITH CHECK (true);

CREATE POLICY "Master can view all scans" ON qr_scans FOR SELECT USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'master')
);

-- Function to increment scan count
CREATE OR REPLACE FUNCTION increment_scan_count()
RETURNS TRIGGER AS $$
BEGIN
  -- Update QR code scan count
  UPDATE qrcodes 
  SET scans = scans + 1 
  WHERE id = NEW.qrcode_id;
  
  -- Update campaign scan count
  UPDATE campaigns 
  SET total_scans = total_scans + 1 
  WHERE id = NEW.campaign_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-increment scan counts
CREATE TRIGGER trigger_increment_scan_count
AFTER INSERT ON qr_scans
FOR EACH ROW
EXECUTE FUNCTION increment_scan_count();

-- Add scans column to qrcodes if not exists
ALTER TABLE qrcodes ADD COLUMN IF NOT EXISTS scans INTEGER DEFAULT 0;

-- Add total_scans column to campaigns if not exists
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS total_scans INTEGER DEFAULT 0;
