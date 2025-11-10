// src/pages/ServiceUsersPage.tsx
import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase-care";
import { Search, Save, UserPlus, AlertCircle, CheckCircle2 } from "lucide-react";

type ServiceUserRow = {
  id: string;
  full_name: string;
  preferred_name?: string | null;
  date_of_birth?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  is_active: boolean;
  created_at: string;
  notes?: string | null; // we’ll store extra fields (priority/source/branch/area/status/type/title) as JSON string
};

type TabKey = "General" | "Contact" | "Access" | "Equality" | "EMS" | "Run" | "Other";

const TABS: TabKey[] = ["General", "Contact", "Access", "Equality", "EMS", "Run", "Other"];

export default function ServiceUsersPage() {
  const [activeTab, setActiveTab] = useState<TabKey>("General");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // List/search state
  const [rows, setRows] = useState<ServiceUserRow[]>([]);
  const [q, setQ] = useState("");

  // Form state (mirrors your screenshots)
  const [type, setType] = useState<"Private" | "Local Authority" | "NHS" | "Self-Funded" | "Other" | "">("");
  const [title, setTitle] = useState<"Mr" | "Mrs" | "Ms" | "Miss" | "Mx" | "Dr" | "Prof" | "">("Mr");
  const [firstName, setFirstName] = useState("");
  const [middleInitial, setMiddleInitial] = useState("");
  const [lastName, setLastName] = useState("");
  const [preferredName, setPreferredName] = useState("");
  const [address, setAddress] = useState("");
  const [cityTown, setCityTown] = useState("");
  const [county, setCounty] = useState("");
  const [postcode, setPostcode] = useState("");
  const [servicePriority, setServicePriority] = useState<"High" | "Medium" | "Low" | "">("");
  const [source, setSource] = useState<"Hospital Discharge" | "Social Worker" | "Self" | "Family" | "Other" | "">("");
  const [branch, setBranch] = useState<"Clarity Homecare Bristol" | "Avon Homecare" | "Together Services" | "Other" | "">("Clarity Homecare Bristol");
  const [area, setArea] = useState("");
  const [status, setStatus] = useState<"Active" | "Inactive">("Active");
  const [startDate, setStartDate] = useState<string>(() => new Date().toISOString().slice(0,10));
  const [dob, setDob] = useState<string>("");
  const [lastDutyDate, setLastDutyDate] = useState<string>("");

  // Contact tab
  const [phone, setPhone] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");

  const composedAddress = useMemo(() => {
    const parts = [address, cityTown, county, postcode].map(s => (s||"").trim()).filter(Boolean);
    return parts.join(", ");
  }, [address, cityTown, county, postcode]);

  const fullName = useMemo(() => {
    return [title || "", firstName || "", middleInitial || "", lastName || ""]
      .map(s => (s||"").trim())
      .filter(Boolean)
      .join(" ");
  }, [title, firstName, middleInitial, lastName]);

  // Load recent service users
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("service_users")
        .select("id, full_name, preferred_name, date_of_birth, address, phone, email, is_active, created_at, notes")
        .order("created_at", { ascending: false })
        .limit(50);
      if (!error && data) setRows(data as ServiceUserRow[]);
    })();
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(r =>
      (r.full_name || "").toLowerCase().includes(needle) ||
      (r.email || "").toLowerCase().includes(needle) ||
      (r.phone || "").toLowerCase().includes(needle) ||
      (r.address || "").toLowerCase().includes(needle)
    );
  }, [rows, q]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Basic validation similar to your legacy required fields
    if (!type) return setError("Please select a Type.");
    if (!firstName || !lastName) return setError("First name and Last name are required.");
    if (!composedAddress) return setError("Address is required.");
    if (!dob) return setError("Date of birth is required.");

    setSubmitting(true);
    try {
      const extra = {
        type,
        service_priority: servicePriority || null,
        source: source || null,
        branch: branch || null,
        area: area || null,
        status,
        start_date: startDate || null,
        last_duty_date: lastDutyDate || null
      };

      const payload = {
        full_name: fullName,
        preferred_name: preferredName || null,
        date_of_birth: dob || null,
        address: composedAddress || null,
        phone: mobile || phone || null,
        email: email || null,
        is_active: status === "Active",
        notes: JSON.stringify(extra)
      };

      const { data, error } = await supabase.from("service_users").insert(payload).select("id, created_at").single();
      if (error) throw error;

      setSuccess("Service user created successfully.");
      // push into list quickly
      setRows(prev => [{ id: data.id, created_at: data.created_at, ...payload } as any, ...prev]);

      // reset minimal fields
      setFirstName(""); setMiddleInitial(""); setLastName(""); setPreferredName("");
      setAddress(""); setCityTown(""); setCounty(""); setPostcode("");
      setPhone(""); setMobile(""); setEmail("");
      setArea(""); setServicePriority(""); setSource("");
    } catch (err: any) {
      setError(err.message || "Failed to create service user.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Service Users</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search name, phone, address…"
              className="pl-10 pr-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow border border-teal-100">
        <div className="flex flex-wrap gap-2 px-4 pt-4">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium ${activeTab===t ? "bg-teal-600 text-white" : "bg-teal-50 text-teal-700 hover:bg-teal-100"}`}
            >
              {t}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
              <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-xl p-4">
              <CheckCircle2 className="w-5 h-5 text-green-700 mt-0.5" />
              <p className="text-sm text-green-800">{success}</p>
            </div>
          )}

          {activeTab === "General" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <LabeledSelect label="Type *" value={type} onChange={setType} options={["Private","Local Authority","NHS","Self-Funded","Other"]} required />
                <LabeledSelect label="Title *" value={title} onChange={v=>setTitle(v as any)} options={["Mr","Mrs","Ms","Miss","Mx","Dr","Prof"]} required />
                <LabeledInput label="First name *" value={firstName} onChange={setFirstName} required />
                <LabeledInput label="Middle initial" value={middleInitial} onChange={setMiddleInitial} />
                <LabeledInput label="Last name *" value={lastName} onChange={setLastName} required />
                <LabeledInput label="Preferred name" value={preferredName} onChange={setPreferredName} />
              </div>

              <div className="space-y-4">
                <LabeledInput label="Address *" value={address} onChange={setAddress} required />
                <LabeledInput label="City / Town" value={cityTown} onChange={setCityTown} />
                <LabeledInput label="County" value={county} onChange={setCounty} />
                <LabeledInput label="Post code" value={postcode} onChange={setPostcode} />
                <LabeledSelect label="Service Priority *" value={servicePriority} onChange={v=>setServicePriority(v as any)} options={["High","Medium","Low"]} required />
              </div>

              <div className="space-y-4">
                <LabeledInput label="Start date *" type="date" value={startDate} onChange={setStartDate} required />
                <LabeledInput label="Date of birth *" type="date" value={dob} onChange={setDob} required />
                <LabeledInput label="Last duty date" type="date" value={lastDutyDate} onChange={setLastDutyDate} />
                <LabeledSelect label="Source *" value={source} onChange={v=>setSource(v as any)} options={["Hospital Discharge","Social Worker","Self","Family","Other"]} required />
                <LabeledSelect label="Branch *" value={branch} onChange={v=>setBranch(v as any)} options={["Clarity Homecare Bristol","Avon Homecare","Together Services","Other"]} required />
                <LabeledInput label="Area *" value={area} onChange={setArea} required />
                <LabeledSelect label="Status" value={status} onChange={v=>setStatus(v as any)} options={["Active","Inactive"]} />
              </div>
            </div>
          )}

          {activeTab === "Contact" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <LabeledInput label="Phone" value={phone} onChange={setPhone} />
                <LabeledInput label="Mobile *" value={mobile} onChange={setMobile} required />
                <LabeledInput label="Email" type="email" value={email} onChange={setEmail} />
                <p className="text-xs text-gray-500">Tip: use mobile as primary contact for rota updates/ETA notifications.</p>
              </div>
              <div className="rounded-xl border border-gray-200 p-4 bg-gray-50">
                <p className="text-sm font-semibold text-gray-700 mb-2">Contact notes</p>
                <p className="text-sm text-gray-600">Use general tab “Notes JSON” pattern for extra fields until we add a rich notes editor.</p>
              </div>
            </div>
          )}

          {activeTab !== "General" && activeTab !== "Contact" && (
            <div className="rounded-xl border border-teal-100 bg-teal-50 p-4 text-teal-800">
              The <span className="font-semibold">{activeTab}</span> tab will be enabled next. For now, please complete the <span className="font-semibold">General</span> and <span className="font-semibold">Contact</span> tabs and click <span className="font-semibold">Save</span>.
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-teal-500 to-teal-600 text-white font-semibold shadow hover:from-teal-600 hover:to-teal-700 disabled:opacity-60"
            >
              <Save className="w-5 h-5" />
              {submitting ? "Saving..." : "Save Service User"}
            </button>
          </div>
        </form>
      </div>

      {/* Recent list */}
      <div className="bg-white rounded-2xl shadow border border-gray-200">
        <div className="px-6 py-4 border-b">
          <h2 className="text-lg font-semibold">Recently added</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <Th>Name</Th>
                <Th>Preferred</Th>
                <Th>DOB</Th>
                <Th>Phone</Th>
                <Th>Email</Th>
                <Th>Status</Th>
                <Th>Created</Th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="border-t">
                  <Td>{r.full_name}</Td>
                  <Td>{r.preferred_name || "—"}</Td>
                  <Td>{r.date_of_birth || "—"}</Td>
                  <Td>{r.phone || "—"}</Td>
                  <Td>{r.email || "—"}</Td>
                  <Td>
                    <span className={`px-2 py-1 rounded-full text-xs ${r.is_active ? "bg-green-100 text-green-700" : "bg-gray-200 text-gray-700"}`}>
                      {r.is_active ? "Active" : "Inactive"}
                    </span>
                  </Td>
                  <Td>{new Date(r.created_at).toLocaleString()}</Td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-gray-500 py-8">
                    No service users yet. Add your first one above.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/** Small UI helpers (keep everything self-contained) */
function LabeledInput(props: { label: string; value: string; onChange: (v:string)=>void; type?: string; required?: boolean; }) {
  const { label, value, onChange, type="text", required } = props;
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      <input
        value={value}
        onChange={(e)=>onChange(e.target.value)}
        type={type}
        required={required}
        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
      />
    </div>
  );
}
function LabeledSelect(props: { label: string; value: string; onChange: (v:string)=>void; options: string[]; required?: boolean; }) {
  const { label, value, onChange, options, required } = props;
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-1">{label}</label>
      <select
        value={value}
        onChange={(e)=>onChange(e.target.value)}
        required={required}
        className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
      >
        <option value="">Select…</option>
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}
function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left font-semibold px-4 py-3">{children}</th>;
}
function Td({ children }: { children: React.ReactNode }) {
  return <td className="px-4 py-3 text-gray-800">{children}</td>;
}
