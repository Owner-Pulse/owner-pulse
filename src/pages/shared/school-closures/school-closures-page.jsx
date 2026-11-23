import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Plus,
  Pencil,
  Trash2,
  Sparkles,
  Info,
  Loader2,
  X,
  Landmark,
  Tag,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import DeleteConfirmationModal from "@/components/ui/DeleteConfirmationModal";
import { useGetUser } from "@/hooks/auth/user-details.hook";
import {
  useCreateSchoolClosure,
  useDeleteSchoolClosure,
  useGenerateSchoolClosures,
  useGetSchoolClosures,
  useToggleSchoolClosure,
  useUpdateSchoolClosure,
} from "@/hooks/school-closure.hook";
import { formatDate, nyParts } from "@/lib/datetime";

const MIN_YEAR = 2026;

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const emptyForm = {
  name: "",
  date: "",
  applies_holiday_pay: true,
};

const yearOptions = () => {
  const current = nyParts().year;
  const end = Math.max(current + 3, MIN_YEAR + 2);
  const years = [];
  for (let y = MIN_YEAR; y <= end; y += 1) years.push(y);
  return years;
};

const fmtDate = (d) =>
  d ? formatDate(d, { weekday: "short", month: "short", day: "numeric", year: "numeric" }) : "—";

const ClosureFormModal = ({
  isOpen,
  onClose,
  onSubmit,
  isPending,
  title,
  initial = emptyForm,
}) => {
  const [form, setForm] = useState(initial);

  useEffect(() => {
    if (isOpen) setForm(initial || emptyForm);
  }, [isOpen, initial]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name?.trim() || !form.date) return;
    await onSubmit({
      name: form.name.trim(),
      date: form.date,
      applies_holiday_pay: Boolean(form.applies_holiday_pay),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 md:p-6 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl space-y-5 border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-gray-900">{title}</h3>
            <p className="text-xs text-gray-500 mt-1">
              Closures apply to all staff. Holiday pay exceptions are handled on payroll.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. Staff Development Day"
              className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1.5">Date</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#1E3A5F]"
              required
            />
          </div>
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={Boolean(form.applies_holiday_pay)}
              onChange={(e) => setForm((f) => ({ ...f, applies_holiday_pay: e.target.checked }))}
              className="w-4 h-4 rounded border-gray-300 text-[#1E3A5F] focus:ring-[#1E3A5F]"
            />
            <span className="text-xs font-medium text-gray-700">Applies holiday pay</span>
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 py-2.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <Button
              type="submit"
              disabled={isPending || !form.name?.trim() || !form.date}
              className="bg-[#1E3A5F] hover:bg-[#15294A] text-white text-xs"
            >
              {isPending ? (
                <>
                  <Loader2 size={14} className="mr-2 animate-spin" /> Saving...
                </>
              ) : (
                "Save"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

const EnabledToggle = ({ enabled, onToggle, disabled }) => (
  <button
    type="button"
    role="switch"
    aria-checked={enabled}
    disabled={disabled}
    onClick={onToggle}
    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors disabled:opacity-50 ${
      enabled ? "bg-[#1E3A5F]" : "bg-gray-200"
    }`}
  >
    <span
      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
        enabled ? "translate-x-6" : "translate-x-1"
      }`}
    />
  </button>
);

const SchoolClosuresPage = () => {
  const { user } = useGetUser();
  const role = user?.role === "director" ? "director" : "owner";

  const currentYear = Math.max(nyParts().year, MIN_YEAR);
  const [year, setYear] = useState(currentYear);
  const years = useMemo(() => yearOptions(), []);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const { closures, isLoading } = useGetSchoolClosures(role, year);
  const { createClosure, isPending: isCreating } = useCreateSchoolClosure(role);
  const { updateClosure, isPending: isUpdating } = useUpdateSchoolClosure(role);
  const { toggleClosure } = useToggleSchoolClosure(role);
  const { deleteClosure, isPending: isDeleting } = useDeleteSchoolClosure(role);
  const { generateClosures, isPending: isGenerating } = useGenerateSchoolClosures(role);

  const sorted = useMemo(
    () => [...(closures || [])].sort((a, b) => String(a.date).localeCompare(String(b.date))),
    [closures]
  );

  const openAdd = () => {
    setEditing(null);
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setModalOpen(true);
  };

  const handleSave = async (payload) => {
    if (editing?.id) {
      await updateClosure({ id: editing.id, data: payload });
    } else {
      await createClosure(payload);
    }
    setModalOpen(false);
    setEditing(null);
  };

  const handleToggle = async (row) => {
    setTogglingId(row.id);
    try {
      await toggleClosure(row.id);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?.id) return;
    await deleteClosure(deleteTarget.id);
    setDeleteTarget(null);
  };

  const handleGenerate = async () => {
    await generateClosures(year);
  };

  return (
    <motion.div
      className="space-y-6 pb-8"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-3xl font-bold tracking-tight text-gray-900 leading-tight flex items-center gap-2.5">
            <Calendar className="text-[#B78A2F]" size={28} /> School Closures
          </h1>
          <p className="text-xs md:text-sm text-gray-500 mt-1">
            Federal holidays and custom closures for {year}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="h-10 px-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#1E3A5F] bg-white"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            onClick={handleGenerate}
            disabled={isGenerating}
            className="text-xs border-gray-200"
          >
            {isGenerating ? (
              <Loader2 size={14} className="mr-2 animate-spin" />
            ) : (
              <Sparkles size={14} className="mr-2 text-[#B78A2F]" />
            )}
            Generate federal holidays
          </Button>
          <Button
            type="button"
            onClick={openAdd}
            className="bg-[#1E3A5F] hover:bg-[#15294A] text-white text-xs"
          >
            <Plus size={16} className="mr-2" /> Add custom closure
          </Button>
        </div>
      </div>

      <motion.div variants={itemVariants}>
        <div className="flex items-start gap-3 p-4 rounded-xl bg-[#1E3A5F]/5 border border-[#1E3A5F]/10">
          <Info size={18} className="text-[#1E3A5F] shrink-0 mt-0.5" />
          <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
            Closures apply to all staff. Holiday exceptions on payroll are only for staff who
            worked on a closed day (exception to holiday pay).
          </p>
        </div>
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="bg-white border-none shadow-sm overflow-hidden">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/80">
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      Name
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      Date
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      Type
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      Holiday pay
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500">
                      Enabled
                    </th>
                    <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-gray-500 text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">
                        <Loader2 className="inline animate-spin mr-2" size={16} />
                        Loading closures...
                      </td>
                    </tr>
                  )}
                  {!isLoading && sorted.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-sm text-gray-400">
                        No closures for {year}. Generate federal holidays or add a custom closure.
                      </td>
                    </tr>
                  )}
                  {!isLoading &&
                    sorted.map((row) => (
                      <tr
                        key={row.id}
                        className={`border-b border-gray-50 last:border-0 ${
                          row.is_enabled ? "bg-white" : "bg-gray-50/60"
                        }`}
                      >
                        <td className="px-4 py-3">
                          <p
                            className={`text-sm font-semibold ${
                              row.is_enabled ? "text-gray-900" : "text-gray-400"
                            }`}
                          >
                            {row.name}
                          </p>
                          {row.notes ? (
                            <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{row.notes}</p>
                          ) : null}
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700 whitespace-nowrap">
                          {fmtDate(row.date)}
                        </td>
                        <td className="px-4 py-3">
                          {row.is_federal ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#1E3A5F]/10 text-[#1E3A5F] text-[10px] font-bold uppercase tracking-wide">
                              <Landmark size={11} /> Federal
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#B78A2F]/15 text-[#8A6820] text-[10px] font-bold uppercase tracking-wide">
                              <Tag size={11} /> Custom
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {row.applies_holiday_pay ? (
                            <span className="inline-flex px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wide">
                              Holiday pay
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 rounded-lg bg-gray-100 text-gray-500 text-[10px] font-bold uppercase tracking-wide">
                              No pay
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <EnabledToggle
                            enabled={Boolean(row.is_enabled)}
                            disabled={togglingId === row.id}
                            onToggle={() => handleToggle(row)}
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(row)}
                              className="p-2 rounded-lg text-gray-400 hover:text-[#1E3A5F] hover:bg-[#1E3A5F]/10 transition-colors"
                              title="Edit"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(row)}
                              className="p-2 rounded-lg text-gray-400 hover:text-[#AE4A3E] hover:bg-[#AE4A3E]/10 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      <ClosureFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditing(null);
        }}
        onSubmit={handleSave}
        isPending={isCreating || isUpdating}
        title={editing ? "Edit school closure" : "Add custom closure"}
        initial={
          editing
            ? {
                name: editing.name || "",
                date: editing.date || "",
                applies_holiday_pay: editing.applies_holiday_pay !== false,
              }
            : emptyForm
        }
      />

      <DeleteConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete school closure"
        itemName={deleteTarget?.name}
        isLoading={isDeleting}
      />
    </motion.div>
  );
};

export default SchoolClosuresPage;
