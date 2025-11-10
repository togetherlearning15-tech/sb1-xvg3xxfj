import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Staff = {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'admin' | 'manager' | 'carer' | 'care_worker';
  employment_type?: string;
  start_date?: string;
  dbs_number?: string;
  dbs_expiry?: string;
  ni_number?: string;
  emergency_contact?: string;
  address?: string;
  is_active: boolean;
  profile_photo_url?: string;
  created_at: string;
  updated_at?: string;
};

export type ServiceUser = {
  id: string;
  full_name: string;
  preferred_name?: string;
  date_of_birth?: string;
  nhs_number?: string;
  address?: string;
  phone?: string;
  email?: string;
  next_of_kin?: string;
  emergency_contact?: string;
  gp_details?: string;
  funding_type?: string;
  service_type?: string;
  room_number?: string;
  photo_url?: string;
  is_active: boolean;
  admission_date?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
};

export type CarePlan = {
  id: string;
  resident_id: string;
  title: string;
  description: string;
  goals?: string;
  review_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
};

export type RiskAssessment = {
  id: string;
  resident_id: string;
  risk_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  mitigation_steps?: string;
  review_date?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
};

export type DailyNote = {
  id: string;
  resident_id: string;
  shift_id?: string;
  note_date: string;
  note_time: string;
  note_type: string;
  content: string;
  mood?: string;
  activities?: string;
  concerns?: string;
  recorded_by?: string;
  signature_url?: string;
  created_at: string;
};

export type Incident = {
  id: string;
  resident_id?: string;
  incident_date: string;
  incident_time: string;
  incident_type: string;
  severity: string;
  location?: string;
  description: string;
  immediate_action?: string;
  injuries: boolean;
  injury_details?: string;
  witnesses?: string;
  police_notified: boolean;
  family_notified: boolean;
  cqc_notified: boolean;
  safeguarding_concern: boolean;
  reported_by?: string;
  reviewed_by?: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type Medication = {
  id: string;
  medication_name: string;
  generic_name?: string;
  form?: string;
  strength?: string;
  instructions?: string;
  side_effects?: string;
  created_at: string;
};

export type ResidentMedication = {
  id: string;
  resident_id: string;
  medication_id: string;
  dosage: string;
  frequency: string;
  route: string;
  start_date: string;
  end_date?: string;
  prescriber?: string;
  special_instructions?: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type MARRecord = {
  id: string;
  resident_medication_id: string;
  resident_id: string;
  scheduled_time: string;
  administered_time?: string;
  administered_by?: string;
  status: 'scheduled' | 'given' | 'refused' | 'missed' | 'not_required';
  dosage_given?: string;
  notes?: string;
  reason_not_given?: string;
  signature_url?: string;
  created_at: string;
};

export type Shift = {
  id: string;
  resident_id?: string;
  assigned_staff_id?: string;
  shift_date: string;
  start_time: string;
  end_time: string;
  shift_type: string;
  location?: string;
  tasks_description?: string;
  special_notes?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled';
  created_by?: string;
  created_at: string;
  updated_at: string;
};

export type ShiftCheckin = {
  id: string;
  shift_id: string;
  staff_id: string;
  checkin_time?: string;
  checkin_location?: string;
  checkin_lat?: number;
  checkin_lng?: number;
  checkout_time?: string;
  checkout_location?: string;
  checkout_lat?: number;
  checkout_lng?: number;
  notes?: string;
  created_at: string;
};

export type Timesheet = {
  id: string;
  staff_id: string;
  shift_id?: string;
  date: string;
  start_time: string;
  end_time: string;
  break_duration?: string;
  total_hours: number;
  hourly_rate?: number;
  total_pay?: number;
  status: 'pending' | 'approved' | 'rejected';
  approved_by?: string;
  approved_at?: string;
  created_at: string;
};

export type StaffTraining = {
  id: string;
  staff_id: string;
  training_name: string;
  training_type: string;
  completion_date?: string;
  expiry_date?: string;
  certificate_url?: string;
  status: 'valid' | 'expired' | 'expiring_soon';
  notes?: string;
  created_at: string;
  updated_at: string;
};

export type Document = {
  id: string;
  title: string;
  category: string;
  description?: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  is_policy: boolean;
  version: string;
  uploaded_by?: string;
  uploaded_at: string;
};

export type Notification = {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  related_entity_type?: string;
  related_entity_id?: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;
};

export type ComplianceAlert = {
  id: string;
  alert_type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  related_entity_type?: string;
  related_entity_id?: string;
  due_date?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'dismissed';
  assigned_to?: string;
  resolved_by?: string;
  resolved_at?: string;
  created_at: string;
};
