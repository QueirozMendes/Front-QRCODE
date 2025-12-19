-- Índices para melhor performance

-- Profiles
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_subscription ON public.profiles(subscription);

-- Campaigns
CREATE INDEX IF NOT EXISTS idx_campaigns_user_id ON public.campaigns(user_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_status ON public.campaigns(status);

-- QR Codes
CREATE INDEX IF NOT EXISTS idx_qrcodes_user_id ON public.qrcodes(user_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_campaign_id ON public.qrcodes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qrcodes_short_url ON public.qrcodes(short_url);
CREATE INDEX IF NOT EXISTS idx_qrcodes_status ON public.qrcodes(status);

-- Links
CREATE INDEX IF NOT EXISTS idx_links_user_id ON public.links(user_id);
CREATE INDEX IF NOT EXISTS idx_links_qrcode_id ON public.links(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_links_short_code ON public.links(short_code);

-- Leads
CREATE INDEX IF NOT EXISTS idx_leads_user_id ON public.leads(user_id);
CREATE INDEX IF NOT EXISTS idx_leads_qrcode_id ON public.leads(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_leads_form_id ON public.leads(form_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON public.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_email ON public.leads(email);

-- Forms
CREATE INDEX IF NOT EXISTS idx_forms_user_id ON public.forms(user_id);
CREATE INDEX IF NOT EXISTS idx_forms_qrcode_id ON public.forms(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_forms_api_key ON public.forms(api_key);

-- Scans
CREATE INDEX IF NOT EXISTS idx_scans_user_id ON public.scans(user_id);
CREATE INDEX IF NOT EXISTS idx_scans_qrcode_id ON public.scans(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_scans_campaign_id ON public.scans(campaign_id);
CREATE INDEX IF NOT EXISTS idx_scans_scanned_at ON public.scans(scanned_at);

-- Analytics
CREATE INDEX IF NOT EXISTS idx_analytics_user_id ON public.analytics(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_qrcode_id ON public.analytics(qrcode_id);
CREATE INDEX IF NOT EXISTS idx_analytics_campaign_id ON public.analytics(campaign_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON public.analytics(date);

-- Notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON public.notifications(read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON public.notifications(created_at);
