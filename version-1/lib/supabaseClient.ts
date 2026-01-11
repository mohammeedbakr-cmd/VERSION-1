
import { createClient } from '@supabase/supabase-js';

// ملاحظة: في بيئة العمل الحقيقية، يجب وضع هذه المفاتيح في ملف .env
// REACT_APP_SUPABASE_URL
// REACT_APP_SUPABASE_ANON_KEY

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || '';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || '';

// إذا لم تكن المفاتيح موجودة، سنقوم بإنشاء عميل وهمي لمنع توقف التطبيق
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export const isSupabaseConfigured = () => !!supabase;
