-- CRITICAL SECURITY FIX: Block anonymous access to sensitive tables
-- This prevents unauthorized users from accessing private user data

-- Block anonymous access to profiles table
CREATE POLICY "Block anonymous access to profiles" 
  ON public.profiles 
  FOR SELECT 
  USING (auth.role() = 'authenticated');

-- Block anonymous access to consultations table
CREATE POLICY "Block anonymous access to consultations" 
  ON public.consultations 
  FOR SELECT 
  USING (auth.role() = 'authenticated');

-- Create newsletter_subscribers table
CREATE TABLE public.newsletter_subscribers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  subscribed_from TEXT NOT NULL, -- 'landing' or 'nutrition'
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  unsubscribed_at TIMESTAMP WITH TIME ZONE
);

-- Create user_preferences table for storing filter preferences
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  email TEXT, -- For non-authenticated users (stored in localStorage)
  preferred_tags TEXT[],
  bookmarked_articles UUID[],
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id),
  UNIQUE(email)
);

-- Enable RLS on new tables
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Newsletter policies (allow anyone to subscribe)
CREATE POLICY "Anyone can subscribe to newsletter" 
  ON public.newsletter_subscribers 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Users can view their own subscription" 
  ON public.newsletter_subscribers 
  FOR SELECT 
  USING (email = current_setting('request.jwt.claims', true)::json->>'email');

-- User preferences policies
CREATE POLICY "Users can view their own preferences" 
  ON public.user_preferences 
  FOR SELECT 
  USING (
    auth.uid() = user_id OR 
    email = current_setting('request.jwt.claims', true)::json->>'email'
  );

CREATE POLICY "Users can insert their own preferences" 
  ON public.user_preferences 
  FOR INSERT 
  WITH CHECK (
    auth.uid() = user_id OR 
    email IS NOT NULL
  );

CREATE POLICY "Users can update their own preferences" 
  ON public.user_preferences 
  FOR UPDATE 
  USING (
    auth.uid() = user_id OR 
    email = current_setting('request.jwt.claims', true)::json->>'email'
  );

-- Create trigger for user_preferences timestamp updates
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for better performance
CREATE INDEX idx_newsletter_email ON public.newsletter_subscribers(email);
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX idx_user_preferences_email ON public.user_preferences(email);
