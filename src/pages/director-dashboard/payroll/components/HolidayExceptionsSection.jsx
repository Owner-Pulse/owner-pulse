import React, { useMemo } from "react";
import { motion } from "framer-motion";
import { Calendar, Info, X } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import SectionHeader from "./SectionHeader";
import EmptyRow from "./EmptyRow";
import StaffSelect from "./StaffSelect";
import { useGetSchoolClosures } from "@/hooks/school-closure.hook";
import { formatDate } from "@/lib/datetime";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const yearFromYmd = (ymd) => {
  if (!ymd || typeof ymd !== "string") return null;
  const y = Number(ymd.slice(0, 4));
  return Number.isFinite(y) ? y : null;
};

const fmtShort = (d) =>
  d ? formatDate(d, { weekday: "short", month: "short", day: "numeric" }) : "—";

const HolidayExceptionsSection = ({
  rows = [],
  onAdd,
  onUpdate,
  onRemove,
  periodStart = "",
  periodEnd = "",
}) => {
  const startYear = yearFromYmd(periodStart) || yearFromYmd(periodEnd);
  const endYear = yearFromYmd(periodEnd) || startYear;
  const secondYear = endYear && startYear && endYear !== startYear ? endYear : null;

  const { closures: closuresA, isLoading: loadingA } = useGetSchoolClosures(
    "director",
    startYear,
    { enabled: Boolean(startYear) }
  );
  const { closures: closuresB, isLoading: loadingB } = useGetSchoolClosures(
    "director",
    secondYear,
    { enabled: Boolean(secondYear) }
  );

  const periodClosures = useMemo(() => {
    const all = [...(closuresA || []), ...(closuresB || [])];
    const seen = new Set();
    return all
      .filter((c) => {
        if (!c?.is_enabled) return false;
        if (!c?.date) return false;
        if (periodStart && c.date < periodStart) return false;
        if (periodEnd && c.date > periodEnd) return false;
        if (seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      })
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }, [closuresA, closuresB, periodStart, periodEnd]);

  const holidayOptions = useMemo(() => {
    // Prefer period closures; fall back to all enabled closures for the year(s)
    if (periodClosures.length > 0) return periodClosures;
    const all = [...(closuresA || []), ...(closuresB || [])];
    const seen = new Set();
    return all
      .filter((c) => {
        if (!c?.is_enabled) return false;
        if (seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      })
      .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  }, [periodClosures, closuresA, closuresB]);

  const handleHolidayPick = (index, value) => {
    const match = holidayOptions.find((c) => c.name === value || String(c.id) === value);
    if (match) {
      onUpdate(index, { holidayName: match.name, date: match.date || "" });
      return;
    }
    onUpdate(index, "holidayName", value);
  };

  const isLoading = loadingA || (secondYear && loadingB);

  return (
    <motion.div variants={itemVariants}>
      <Card className="bg-white border-none shadow-sm overflow-visible">
        <CardContent className="p-5 overflow-visible space-y-5">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Calendar size={16} className="text-[#B78A2F]" />
              <h3 className="text-sm font-bold text-gray-900">School closures this period</h3>
            </div>
            <p className="text-[11px] text-gray-500 mb-3 flex items-start gap-1.5">
              <Info size={12} className="shrink-0 mt-0.5" />
              Closures apply to all staff. Use exceptions below only for staff who worked on a
              closed day.
            </p>
            {isLoading && (
              <p className="text-xs text-gray-400 py-2">Loading school closures...</p>
            )}
            {!isLoading && periodClosures.length === 0 && (
              <p className="text-xs text-gray-400 py-2 rounded-xl bg-gray-50 px-3">
                No enabled school closures in this pay period.
              </p>
            )}
            {!isLoading && periodClosures.length > 0 && (
              <ul className="space-y-1.5">
                {periodClosures.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl bg-gray-50 text-xs"
                  >
                    <span className="font-semibold text-gray-800">{c.name}</span>
                    <span className="text-gray-500 whitespace-nowrap">{fmtShort(c.date)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <SectionHeader
            number={6}
            title="Holiday Exceptions"
            description="Staff who worked during a holiday and should be paid (exception to holiday pay)."
            onAdd={onAdd}
            addLabel="Add Holiday Exception"
          />
          <div className="space-y-2 overflow-visible">
            {rows.length === 0 && <EmptyRow text="No holiday exceptions logged for this pay period." />}
            {rows.map((row, i) => (
              <div
                key={row.id}
                className="grid gap-2 items-center relative z-20"
                style={{ gridTemplateColumns: "1fr 1.2fr 130px 28px" }}
              >
                <StaffSelect
                  value={row.staffId}
                  onChange={(v) => onUpdate(i, "staffId", v)}
                  placeholder="Select staff who worked..."
                />
                <div className="relative">
                  <input
                    type="text"
                    list={`holiday-closures-${row.id}`}
                    value={row.holidayName || ""}
                    onChange={(e) => handleHolidayPick(i, e.target.value)}
                    placeholder="Holiday name..."
                    className="w-full h-10 px-3 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                  />
                  <datalist id={`holiday-closures-${row.id}`}>
                    {holidayOptions.map((c) => (
                      <option key={c.id} value={c.name}>
                        {fmtShort(c.date)}
                      </option>
                    ))}
                  </datalist>
                </div>
                <input
                  type="date"
                  value={row.date || ""}
                  onChange={(e) => onUpdate(i, "date", e.target.value)}
                  className="w-full h-10 px-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
                />
                <button
                  type="button"
                  onClick={() => onRemove(i)}
                  className="p-1.5 hover:bg-[#AE4A3E]/10 rounded-lg text-gray-400 hover:text-[#AE4A3E] transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default HolidayExceptionsSection;
