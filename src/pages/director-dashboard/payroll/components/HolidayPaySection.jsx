import React from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SectionHeader from "./SectionHeader";
import EmptyRow from "./EmptyRow";
import { useGetAllStaffs } from "@/hooks/classroom/classroom.hook";
import { getStaffId, getStaffName } from "@/pages/owner-dashboard/classrooms/components/SearchableStaffSelect";
import MultiDatePicker from "@/components/ui/MultiDatePicker";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const HolidayPaySection = ({ rows = [], closures = [], onAdd, onUpdate, onRemove }) => {
  const { staffs } = useGetAllStaffs();

  const toggleStaff = (rowIndex, staffId) => {
    const row = rows[rowIndex];
    const current = Array.isArray(row.staffIds) ? row.staffIds.map(String) : [];
    const id = String(staffId);
    const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
    onUpdate(rowIndex, "staffIds", next);
  };

  const applyClosure = (rowIndex, closure) => {
    const row = rows[rowIndex];
    const dates = Array.isArray(row.dates) ? [...row.dates] : [];
    if (closure?.date && !dates.includes(closure.date)) dates.push(closure.date);
    onUpdate(rowIndex, { dates, label: closure?.name || row.label || "Holiday Pay" });
  };

  return (
    <motion.div variants={itemVariants}>
      <Card className="bg-white border-none shadow-sm overflow-visible">
        <CardContent className="p-5 overflow-visible">
          <SectionHeader
            number={6}
            title="Holiday Pay"
            description="Pick several staff and several days once. Thanksgiving can be both days. This does not use PTO."
            onAdd={onAdd}
            addLabel="Add Holiday Pay"
          />
          <div className="space-y-3">
            {rows.length === 0 && <EmptyRow />}
            {rows.map((row, i) => {
              const selected = new Set((row.staffIds || []).map(String));
              const dates = row.dates || [];
              return (
                <div key={row.id} className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-gray-800">
                        {selected.size} staff · {dates.length} day{dates.length === 1 ? "" : "s"}
                      </p>
                      <p className="text-[11px] text-gray-500">Holiday Pay is paid time off for a school closure. It is not vacation PTO.</p>
                    </div>
                    <button type="button" onClick={() => onRemove(i)} className="p-1.5 text-gray-400 hover:text-[#AE4A3E]" title="Remove">
                      <X size={16} />
                    </button>
                  </div>
                  {closures.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {closures.map((closure) => (
                        <button
                          key={closure.id || closure.date}
                          type="button"
                          onClick={() => applyClosure(i, closure)}
                          className="rounded-full border border-[#1E3A5F]/20 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#1E3A5F]"
                        >
                          {closure.name} · {closure.date}
                        </button>
                      ))}
                    </div>
                  )}
                  <MultiDatePicker
                    dates={dates}
                    onChange={(next) => onUpdate(i, "dates", next)}
                    placeholder="Add holiday dates..."
                    compact
                  />
                  <div className="max-h-40 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {staffs.map((staff) => {
                      const id = String(getStaffId(staff));
                      return (
                        <label key={id} className="flex items-center gap-2 px-2 py-1 text-xs text-gray-700">
                          <input
                            type="checkbox"
                            checked={selected.has(id)}
                            onChange={() => toggleStaff(i, id)}
                          />
                          <span className="truncate">{getStaffName(staff)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default HolidayPaySection;
