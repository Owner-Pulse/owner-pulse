/**
 * Payroll form helpers. Server-side drafts (GET/POST /director/payroll/draft)
 * are the source of truth; these helpers only map draft API items ↔ form state.
 */

export const getPayrollHistory = () => [];
export const savePayrollHistory = () => {};
export const getPayrollSchedule = () => [];
export const savePayrollSchedule = () => {};

/**
 * Map a PayrollSubmissionResource (draft) into director payroll form sections.
 */
export const hydrateFormFromDraft = (draft) => {
  if (!draft || !Array.isArray(draft.items)) {
    return null;
  }

  const childCare = [];
  const otherDed = [];
  const pto = [];
  const birthday = [];
  const hoursToAdd = [];
  const holidayExceptions = [];
  const holidayPay = [];
  let uid = Date.now();

  const nextId = () => {
    uid += 1;
    return uid;
  };

  // Group PTO rows by staff so multi-date entries recombine
  const ptoByStaff = new Map();

  draft.items.forEach((item) => {
    const staffId = String(item.staff_id || item.procare_employee_id || "");
    const type = item.item_type;

    if (type === "child_care_deduction") {
      childCare.push({ id: nextId(), staffId, amount: item.amount != null ? String(item.amount) : "" });
    } else if (type === "other_deduction") {
      otherDed.push({ id: nextId(), staffId, amount: item.amount != null ? String(item.amount) : "" });
    } else if (type === "pto") {
      const date = item.date || item.start_date;
      if (!ptoByStaff.has(staffId)) {
        ptoByStaff.set(staffId, { id: nextId(), staffId, dates: [] });
      }
      if (date) ptoByStaff.get(staffId).dates.push(date);
    } else if (type === "birthday_extra_off") {
      birthday.push({
        id: nextId(),
        staffId,
        date: item.date || item.start_date || "",
      });
    } else if (type === "adp_hours") {
      hoursToAdd.push({
        id: nextId(),
        staffId,
        hours: item.hours != null ? String(item.hours) : "",
        type: item.category_tag || "After-care",
      });
    } else if (type === "holiday_exception") {
      holidayExceptions.push({
        id: nextId(),
        staffId,
        holidayName: item.category_tag || "",
        date: item.date || item.start_date || "",
      });
    } else if (type === "holiday_pay") {
      const date = item.date || item.start_date;
      const label = item.category_tag || "Holiday Pay";
      let group = holidayPay.find((row) => row.label === label);
      if (!group) {
        group = { id: nextId(), staffIds: [], dates: [], label };
        holidayPay.push(group);
      }
      if (staffId && !group.staffIds.includes(staffId)) group.staffIds.push(staffId);
      if (date && !group.dates.includes(date)) group.dates.push(date);
    }
  });

  ptoByStaff.forEach((row) => pto.push(row));

  return {
    childCare,
    otherDed,
    pto,
    birthday,
    hoursToAdd,
    holidayExceptions,
    holidayPay,
    notes: {
      preschool: draft.preschool_notes || "",
      elementary: draft.elementary_notes || "",
    },
  };
};
