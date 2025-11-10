/*
  # Add CarePlanner+ Tables to Existing Schema
  
  Extends the current database with additional tables for:
  - Enhanced service user profiles
  - Staff scheduling and training
  - Medication administration (MAR charts)
  - Daily care notes and incidents
  - Document management and compliance
*/

-- Extend existing residents table with service user fields
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'preferred_name') THEN
    ALTER TABLE residents ADD COLUMN preferred_name text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'nhs_number') THEN
    ALTER TABLE residents ADD COLUMN nhs_number text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'address') THEN
    ALTER TABLE residents ADD COLUMN address text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'phone') THEN
    ALTER TABLE residents ADD COLUMN phone text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'email') THEN
    ALTER TABLE residents ADD COLUMN email text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'next_of_kin') THEN
    ALTER TABLE residents ADD COLUMN next_of_kin text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'gp_details') THEN
    ALTER TABLE residents ADD COLUMN gp_details text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'funding_type') THEN
    ALTER TABLE residents ADD COLUMN funding_type text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'service_type') THEN
    ALTER TABLE residents ADD COLUMN service_type text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'photo_url') THEN
    ALTER TABLE residents ADD COLUMN photo_url text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'admission_date') THEN
    ALTER TABLE residents ADD COLUMN admission_date date;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'notes') THEN
    ALTER TABLE residents ADD COLUMN notes text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'residents' AND column_name = 'updated_at') THEN
    ALTER TABLE residents ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Extend staff table with additional fields
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'phone') THEN
    ALTER TABLE staff ADD COLUMN phone text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'employment_type') THEN
    ALTER TABLE staff ADD COLUMN employment_type text DEFAULT 'full_time';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'start_date') THEN
    ALTER TABLE staff ADD COLUMN start_date date;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'dbs_number') THEN
    ALTER TABLE staff ADD COLUMN dbs_number text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'dbs_expiry') THEN
    ALTER TABLE staff ADD COLUMN dbs_expiry date;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'ni_number') THEN
    ALTER TABLE staff ADD COLUMN ni_number text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'emergency_contact') THEN
    ALTER TABLE staff ADD COLUMN emergency_contact text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'address') THEN
    ALTER TABLE staff ADD COLUMN address text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'profile_photo_url') THEN
    ALTER TABLE staff ADD COLUMN profile_photo_url text;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'staff' AND column_name = 'updated_at') THEN
    ALTER TABLE staff ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Staff Training Records
CREATE TABLE IF NOT EXISTS staff_training (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  training_name text NOT NULL,
  training_type text NOT NULL,
  completion_date date,
  expiry_date date,
  certificate_url text,
  status text DEFAULT 'valid',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Staff Documents
CREATE TABLE IF NOT EXISTS staff_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  document_type text NOT NULL,
  document_name text NOT NULL,
  document_url text NOT NULL,
  expiry_date date,
  uploaded_by uuid REFERENCES staff(id),
  uploaded_at timestamptz DEFAULT now()
);

-- Daily Care Notes
CREATE TABLE IF NOT EXISTS daily_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id uuid NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  shift_id uuid,
  note_date date NOT NULL DEFAULT CURRENT_DATE,
  note_time time NOT NULL DEFAULT CURRENT_TIME,
  note_type text NOT NULL,
  content text NOT NULL,
  mood text,
  activities text,
  concerns text,
  recorded_by uuid REFERENCES staff(id),
  signature_url text,
  created_at timestamptz DEFAULT now()
);

-- Incident Reports
CREATE TABLE IF NOT EXISTS incidents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id uuid REFERENCES residents(id) ON DELETE SET NULL,
  incident_date date NOT NULL,
  incident_time time NOT NULL,
  incident_type text NOT NULL,
  severity text NOT NULL,
  location text,
  description text NOT NULL,
  immediate_action text,
  injuries boolean DEFAULT false,
  injury_details text,
  witnesses text,
  police_notified boolean DEFAULT false,
  family_notified boolean DEFAULT false,
  cqc_notified boolean DEFAULT false,
  safeguarding_concern boolean DEFAULT false,
  reported_by uuid REFERENCES staff(id),
  reviewed_by uuid REFERENCES staff(id),
  status text DEFAULT 'open',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Medications Catalog
CREATE TABLE IF NOT EXISTS medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  medication_name text NOT NULL,
  generic_name text,
  form text,
  strength text,
  instructions text,
  side_effects text,
  created_at timestamptz DEFAULT now()
);

-- Resident Medications Assignment
CREATE TABLE IF NOT EXISTS resident_medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id uuid NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  medication_id uuid NOT NULL REFERENCES medications(id),
  dosage text NOT NULL,
  frequency text NOT NULL,
  route text NOT NULL,
  start_date date NOT NULL,
  end_date date,
  prescriber text,
  special_instructions text,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- MAR (Medication Administration Records)
CREATE TABLE IF NOT EXISTS mar_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_medication_id uuid NOT NULL REFERENCES resident_medications(id) ON DELETE CASCADE,
  resident_id uuid NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  scheduled_time timestamptz NOT NULL,
  administered_time timestamptz,
  administered_by uuid REFERENCES staff(id),
  status text NOT NULL DEFAULT 'scheduled',
  dosage_given text,
  notes text,
  reason_not_given text,
  signature_url text,
  created_at timestamptz DEFAULT now()
);

-- Shifts/Rota
CREATE TABLE IF NOT EXISTS shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  resident_id uuid REFERENCES residents(id) ON DELETE SET NULL,
  assigned_staff_id uuid REFERENCES staff(id) ON DELETE SET NULL,
  shift_date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  shift_type text NOT NULL,
  location text,
  tasks_description text,
  special_notes text,
  status text DEFAULT 'scheduled',
  created_by uuid REFERENCES staff(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Shift Check-ins/Attendance
CREATE TABLE IF NOT EXISTS shift_checkins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  staff_id uuid NOT NULL REFERENCES staff(id),
  checkin_time timestamptz,
  checkin_location text,
  checkin_lat decimal,
  checkin_lng decimal,
  checkout_time timestamptz,
  checkout_location text,
  checkout_lat decimal,
  checkout_lng decimal,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Timesheets
CREATE TABLE IF NOT EXISTS timesheets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  shift_id uuid REFERENCES shifts(id),
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  break_duration interval DEFAULT '0 minutes',
  total_hours decimal NOT NULL,
  hourly_rate decimal,
  total_pay decimal,
  status text DEFAULT 'pending',
  approved_by uuid REFERENCES staff(id),
  approved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Documents/Policies
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  description text,
  file_url text NOT NULL,
  file_type text,
  file_size bigint,
  is_policy boolean DEFAULT false,
  version text DEFAULT '1.0',
  uploaded_by uuid REFERENCES staff(id),
  uploaded_at timestamptz DEFAULT now()
);

-- Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id uuid NOT NULL REFERENCES staff(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL,
  priority text DEFAULT 'normal',
  related_entity_type text,
  related_entity_id uuid,
  is_read boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Compliance Alerts
CREATE TABLE IF NOT EXISTS compliance_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_type text NOT NULL,
  severity text NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  related_entity_type text,
  related_entity_id uuid,
  due_date date,
  status text DEFAULT 'open',
  assigned_to uuid REFERENCES staff(id),
  resolved_by uuid REFERENCES staff(id),
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_staff_dbs_expiry ON staff(dbs_expiry);
CREATE INDEX IF NOT EXISTS idx_staff_training_staff ON staff_training(staff_id);
CREATE INDEX IF NOT EXISTS idx_staff_training_expiry ON staff_training(expiry_date);
CREATE INDEX IF NOT EXISTS idx_daily_notes_resident ON daily_notes(resident_id);
CREATE INDEX IF NOT EXISTS idx_daily_notes_date ON daily_notes(note_date);
CREATE INDEX IF NOT EXISTS idx_incidents_resident ON incidents(resident_id);
CREATE INDEX IF NOT EXISTS idx_incidents_date ON incidents(incident_date);
CREATE INDEX IF NOT EXISTS idx_mar_records_resident ON mar_records(resident_id);
CREATE INDEX IF NOT EXISTS idx_mar_records_scheduled ON mar_records(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_shifts_staff ON shifts(assigned_staff_id);
CREATE INDEX IF NOT EXISTS idx_shifts_date ON shifts(shift_date);
CREATE INDEX IF NOT EXISTS idx_shifts_resident ON shifts(resident_id);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(is_read);

-- Enable RLS on new tables
ALTER TABLE staff_training ENABLE ROW LEVEL SECURITY;
ALTER TABLE staff_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE resident_medications ENABLE ROW LEVEL SECURITY;
ALTER TABLE mar_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE shift_checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE timesheets ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "All staff can view training" ON staff_training FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage training" ON staff_training FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view staff docs" ON staff_documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage staff docs" ON staff_documents FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view daily notes" ON daily_notes FOR SELECT TO authenticated USING (true);
CREATE POLICY "All staff can create daily notes" ON daily_notes FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "All staff can view incidents" ON incidents FOR SELECT TO authenticated USING (true);
CREATE POLICY "All staff can create incidents" ON incidents FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Managers can manage incidents" ON incidents FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view medications" ON medications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage medications" ON medications FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view resident meds" ON resident_medications FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage resident meds" ON resident_medications FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view MAR" ON mar_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "All staff can manage MAR" ON mar_records FOR ALL TO authenticated WITH CHECK (true);

CREATE POLICY "All staff can view shifts" ON shifts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage shifts" ON shifts FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can manage checkins" ON shift_checkins FOR ALL TO authenticated WITH CHECK (true);

CREATE POLICY "All staff can view timesheets" ON timesheets FOR SELECT TO authenticated USING (true);
CREATE POLICY "All staff can create timesheets" ON timesheets FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Managers can approve timesheets" ON timesheets FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "All staff can view documents" ON documents FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage documents" ON documents FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);

CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.id = recipient_id)
);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.id = recipient_id)
);

CREATE POLICY "All staff can view compliance" ON compliance_alerts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Managers can manage compliance" ON compliance_alerts FOR ALL TO authenticated USING (
  EXISTS (SELECT 1 FROM staff WHERE staff.email = auth.jwt()->>'email' AND staff.role IN ('admin', 'manager'))
);
