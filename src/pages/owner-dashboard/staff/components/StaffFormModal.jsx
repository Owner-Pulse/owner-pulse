import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, UserPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useGetAllClassrooms } from "@/hooks/classroom/classroom.hook";

const STANDARD_ROLES = ["Teacher", "Assistant Teacher", "Staff"];
const ROLES = ["Teacher", "Assistant Teacher", "Staff", "Other"];

const parseToYYYYMMDD = (dateStr) => {
  if (!dateStr) return "";
  if (typeof dateStr !== "string") return "";
  if (dateStr.includes("-") && dateStr.split("-")[0].length === 4) {
    return dateStr;
  }
  if (dateStr.includes("/")) {
    const parts = dateStr.split("/");
    if (parts.length === 3) {
      const mm = parts[0].padStart(2, "0");
      const dd = parts[1].padStart(2, "0");
      const yyyy = parts[2];
      return `${yyyy}-${mm}-${dd}`;
    }
  }
  return dateStr;
};

const formatDateToMMDDYYYY = (dateStr) => {
  if (!dateStr) return "";
  if (typeof dateStr !== "string") return "";
  if (dateStr.includes("/")) return dateStr;
  if (dateStr.includes("-")) {
    const parts = dateStr.split("-");
    if (parts.length === 3) {
      const yyyy = parts[0];
      const mm = parts[1];
      const dd = parts[2];
      return `${mm}/${dd}/${yyyy}`;
    }
  }
  return dateStr;
};

const StaffFormModal = ({ isOpen, staff, onSave, onClose, isSubmitting = false }) => {
  const { classrooms = [] } = useGetAllClassrooms();

  const classroomKey = (cls) => String(cls.id || cls.procare_classroom_id || cls.classroom_name || cls.name);
  const classroomLabel = (cls) => cls.classroom_name || cls.name || cls.title || `Classroom ${classroomKey(cls)}`;

  const [form, setForm] = useState({
    name: "",
    employee_id: "",
    role: "Teacher",
    customRole: "",
    classroom: "",
    additionalClassrooms: [],
    status: "",
    ptoAllowance: "",
    pto_used: "",
    hireDate: "",
    dob: "",
    phone: "",
    email: ""
  });
  const [error, setError] = useState("");

  useEffect(() => {
    if (staff) {
      const rawRole = staff.role || "Teacher";
      const isStandard = STANDARD_ROLES.includes(rawRole);
      const roleVal = isStandard ? rawRole : "Other";
      const customRoleVal = isStandard ? "" : (rawRole === "Other" ? "" : rawRole);

      const existingClassrooms = Array.isArray(staff.classrooms) ? staff.classrooms : [];
      const primaryFromPivot = existingClassrooms.find((c) => c.is_primary);
      const primaryName =
        primaryFromPivot?.name ||
        primaryFromPivot?.classroom_name ||
        staff.primary_assignment ||
        staff.classroom ||
        staff.work_area ||
        "";
      const primaryMatch = classrooms.find(
        (c) =>
          classroomLabel(c) === primaryName ||
          String(c.id) === String(primaryFromPivot?.id) ||
          String(c.procare_classroom_id) === String(primaryFromPivot?.procare_classroom_id)
      );
      const primaryKey = primaryMatch ? classroomKey(primaryMatch) : primaryName;
      const additional = existingClassrooms
        .filter((c) => !c.is_primary)
        .map((c) => {
          const match = classrooms.find(
            (cls) =>
              String(cls.id) === String(c.id) ||
              String(cls.procare_classroom_id) === String(c.procare_classroom_id) ||
              classroomLabel(cls) === (c.name || c.classroom_name)
          );
          return match ? classroomKey(match) : String(c.id || c.name);
        })
        .filter((k) => k && k !== primaryKey);

      setForm({
        name: staff.full_name || staff.name || "",
        employee_id: staff.procare_employee_id || staff.employee_id || "",
        role: roleVal,
        customRole: customRoleVal,
        classroom: primaryKey,
        additionalClassrooms: additional,
        status: staff.employment_status || staff.status || "Currently Employed",
        ptoAllowance: staff.pto_allowance ?? staff.ptoAllowance ?? staff.total_allowance_days ?? "",
        pto_used: staff.pto_used ?? staff.ptoUsed ?? "",
        hireDate: parseToYYYYMMDD(staff.hire_date || staff.hireDate || ""),
        dob: parseToYYYYMMDD(staff.date_of_birth || staff.dob || staff.birth_date || ""),
        phone: staff.phone_number || staff.phone || "",
        email: staff.email || ""
      });
    } else {
      setForm({
        name: "",
        employee_id: "",
        role: "Teacher",
        customRole: "",
        classroom: "",
        additionalClassrooms: [],
        status: "",
        ptoAllowance: "",
        pto_used: "",
        hireDate: "",
        dob: "",
        phone: "",
        email: ""
      });
    }
    setError("");
  }, [staff, isOpen, classrooms]);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const toggleAdditional = (key) => {
    setForm((prev) => {
      const next = prev.additionalClassrooms.includes(key)
        ? prev.additionalClassrooms.filter((k) => k !== key)
        : [...prev.additionalClassrooms, key];
      return { ...prev, additionalClassrooms: next };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name) {
      setError("Staff Name is required.");
      return;
    }

    if (!form.role) {
      setError("Role is required.");
      return;
    }

    if (form.role === "Other" && !form.customRole.trim()) {
      setError("Please specify the custom role name.");
      return;
    }

    const finalRole = form.role === "Other" ? form.customRole.trim() : form.role;

    const matchByKey = (key) =>
      classrooms.find((c) => classroomKey(c) === String(key) || classroomLabel(c) === key);

    const primary = matchByKey(form.classroom);
    const primaryLabel = primary ? classroomLabel(primary) : form.classroom;
    const classroomIds = [primary, ...form.additionalClassrooms.map(matchByKey)]
      .filter(Boolean)
      .map((c) => c.id || c.procare_classroom_id)
      .filter(Boolean);

    const payload = {
      full_name: form.name,
      ...(form.employee_id ? { employee_id: Number(form.employee_id) || form.employee_id } : {}),
      role: finalRole,
      primary_assignment: primaryLabel || form.classroom,
      classroom_id: primary?.id || undefined,
      primary_classroom_id: primary?.id || undefined,
      classroom_ids: classroomIds.length ? classroomIds : undefined,
      employment_status: form.status,
      date_of_birth: formatDateToMMDDYYYY(form.dob),
      hire_date: formatDateToMMDDYYYY(form.hireDate),
      pto_allowance: Number(form.ptoAllowance) || 0,
      pto_used: Number(form.pto_used) || 0,
      phone_number: form.phone,
      email: form.email
    };

    onSave(payload);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 overflow-y-auto">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{staff ? "Edit Staff Member" : "Add Staff Member"}</h2>
                  <p className="text-sm text-gray-500 mt-0.5">
                    {staff ? "Update details in Procare records" : "Register a new hire matching Procare CSV formatting"}
                  </p>
                </div>
                <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-xl">
                  <X size={20} className="text-gray-400" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      placeholder="e.g. Sarah Jenkins"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Employee ID (Procare)</label>
                    <input
                      type="text"
                      value={form.employee_id}
                      onChange={(e) => update("employee_id", e.target.value)}
                      placeholder="e.g. 102"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] font-mono"
                      disabled={!!staff}
                    />
                    <p className="mt-1.5 text-[11px] text-gray-400 leading-relaxed">
                      Procare IDs come from your Procare export / CSV import (Child ID, Classroom ID, Employee ID columns). If omitted where optional, Owner Pulse can auto-assign an internal ID.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Role *</label>
                    <select
                      value={form.role}
                      onChange={(e) => update("role", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white"
                    >
                      <option value="">Select Role...</option>
                      {ROLES.map((role) => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>
                  {form.role === "Other" && (
                    <div className="col-span-2">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Specify Custom Role Name *</label>
                      <input
                        type="text"
                        value={form.customRole}
                        onChange={(e) => update("customRole", e.target.value)}
                        placeholder="e.g. Assistant Director, Cook, Bus Driver"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                        required
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Primary Classroom</label>
                    <select
                      value={form.classroom}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          classroom: e.target.value,
                          additionalClassrooms: p.additionalClassrooms.filter((k) => k !== e.target.value),
                        }))
                      }
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white"
                    >
                      <option value="">Select Classroom...</option>
                      {classrooms.map((cls) => (
                        <option key={classroomKey(cls)} value={classroomKey(cls)}>
                          {classroomLabel(cls)}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Employment Status</label>
                    <select
                      value={form.status}
                      onChange={(e) => update("status", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white"
                    >
                      <option value="">Select Status...</option>
                      <option value="Currently Employed">Currently Employed</option>
                      <option value="Terminated Positive">Terminated Positive</option>
                      <option value="Terminated Negative">Terminated Negative</option>
                      <option value="Laid Off">Laid Off</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1.5">Additional Classrooms</label>
                  <p className="text-[11px] text-gray-400 mb-2">e.g. Aftercare in addition to VPK Asst</p>
                  <div className="max-h-32 overflow-y-auto rounded-xl border border-gray-200 bg-gray-50 p-2 space-y-1">
                    {classrooms
                      .filter((cls) => classroomKey(cls) !== form.classroom)
                      .map((cls) => {
                        const key = classroomKey(cls);
                        return (
                          <label key={key} className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-white cursor-pointer">
                            <input
                              type="checkbox"
                              checked={form.additionalClassrooms.includes(key)}
                              onChange={() => toggleAdditional(key)}
                              className="rounded border-gray-300 text-[#1E3A5F] focus:ring-[#1E3A5F]"
                            />
                            <span className="text-sm text-gray-700">{classroomLabel(cls)}</span>
                          </label>
                        );
                      })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Date of Birth</label>
                    <input
                      type="date"
                      value={form.dob}
                      onChange={(e) => update("dob", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Hire Date</label>
                    <input
                      type="date"
                      value={form.hireDate}
                      onChange={(e) => update("hireDate", e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">PTO Allowance (Days)</label>
                    <input
                      type="number"
                      value={form.ptoAllowance}
                      onChange={(e) => update("ptoAllowance", Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">PTO Used (Days)</label>
                    <input
                      type="number"
                      value={form.pto_used}
                      onChange={(e) => update("pto_used", Number(e.target.value))}
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Phone Number</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="e.g. 555-0199"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      placeholder="e.g. sarah@school.com"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                    />
                  </div>
                </div>

                {error && <p className="text-xs text-red-500 font-medium">{error}</p>}

                <div className="flex gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting} className="flex-1 rounded-xl">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSubmitting} className="flex-1 bg-[#1E3A5F] hover:bg-[#15294A] text-white rounded-xl">
                    {isSubmitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="animate-spin" size={16} />
                        Saving...
                      </span>
                    ) : staff ? (
                      "Save Changes"
                    ) : (
                      <><UserPlus size={15} className="mr-1.5 inline" /> Add Staff</>
                    )}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StaffFormModal;
