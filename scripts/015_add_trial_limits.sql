-- Adicionar limites de trial ao perfil
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS qrcode_limit INTEGER DEFAULT 5,
ADD COLUMN IF NOT EXISTS campaign_limit INTEGER DEFAULT 5,
ADD COLUMN IF NOT EXISTS qrcodes_created INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS campaigns_created INTEGER DEFAULT 0;

-- Atualizar função para configurar limites baseados na assinatura
CREATE OR REPLACE FUNCTION public.get_subscription_limits(sub_type TEXT)
RETURNS TABLE(qrcode_limit INTEGER, campaign_limit INTEGER)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    CASE 
      WHEN sub_type = 'start' THEN 5
      WHEN sub_type = 'avancado' THEN 50
      WHEN sub_type = 'master' THEN 999999
      ELSE 5
    END as qrcode_limit,
    CASE 
      WHEN sub_type = 'start' THEN 5
      WHEN sub_type = 'avancado' THEN 50
      WHEN sub_type = 'master' THEN 999999
      ELSE 5
    END as campaign_limit;
END;
$$;

-- Atualizar trigger para definir limites no cadastro
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (
    id, 
    email, 
    name, 
    subscription, 
    is_trial, 
    trial_started_at, 
    trial_expires_at,
    qrcode_limit,
    campaign_limit,
    qrcodes_created,
    campaigns_created
  )
  VALUES (
    new.id,
    new.email,
    COALESCE(new.raw_user_meta_data->>'name', 'Usuário'),
    'start',
    true,
    NOW(),
    NOW() + INTERVAL '7 days',
    5,  -- limite de QR codes no trial
    5,  -- limite de campanhas no trial
    0,
    0
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

-- Função para verificar se usuário pode criar QR Code
CREATE OR REPLACE FUNCTION public.can_create_qrcode(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  profile_record RECORD;
BEGIN
  SELECT qrcodes_created, qrcode_limit, is_trial, trial_expires_at
  INTO profile_record
  FROM public.profiles
  WHERE id = user_id;
  
  -- Verificar se trial expirou
  IF profile_record.is_trial AND profile_record.trial_expires_at < NOW() THEN
    RETURN false;
  END IF;
  
  -- Verificar limite
  IF profile_record.qrcodes_created >= profile_record.qrcode_limit THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;

-- Função para verificar se usuário pode criar campanha
CREATE OR REPLACE FUNCTION public.can_create_campaign(user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  profile_record RECORD;
BEGIN
  SELECT campaigns_created, campaign_limit, is_trial, trial_expires_at
  INTO profile_record
  FROM public.profiles
  WHERE id = user_id;
  
  -- Verificar se trial expirou
  IF profile_record.is_trial AND profile_record.trial_expires_at < NOW() THEN
    RETURN false;
  END IF;
  
  -- Verificar limite
  IF profile_record.campaigns_created >= profile_record.campaign_limit THEN
    RETURN false;
  END IF;
  
  RETURN true;
END;
$$;

-- Trigger para incrementar contador ao criar QR Code
CREATE OR REPLACE FUNCTION public.increment_qrcode_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET qrcodes_created = qrcodes_created + 1
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_qrcode_created ON public.qrcodes;
CREATE TRIGGER on_qrcode_created
  AFTER INSERT ON public.qrcodes
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_qrcode_counter();

-- Trigger para incrementar contador ao criar campanha
CREATE OR REPLACE FUNCTION public.increment_campaign_counter()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE public.profiles
  SET campaigns_created = campaigns_created + 1
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_campaign_created ON public.campaigns;
CREATE TRIGGER on_campaign_created
  AFTER INSERT ON public.campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.increment_campaign_counter();
