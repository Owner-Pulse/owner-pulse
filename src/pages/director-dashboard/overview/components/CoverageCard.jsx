import React, { useState } from "react";
import { motion } from "framer-motion";
import { UserCheck } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import CardAccent from "@/components/ui/card-accent";
import { ACCENTS, STATUS } from "@/lib/theme-tokens";
import { axiosPrivate } from "@/lib/axios.private";
import { todayYmd } from "@/lib/datetime";
import toast from "react-hot-toast";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const CoverageCard = ({ coverage }) => {
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);
  const rooms = Array.isArray(coverage?.rooms) ? coverage.rooms : [];
  const counts = coverage?.counts || { staff_out: 0, subs_in: 0, uncovered: 0, staff_in: 0 };
  const noData = rooms.length === 0;
  const everyone = rooms.flatMap((room) => room.staff || []);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["director-overview"] });

  const markOut = async (person) => {
    setBusyId(person.employee_id);
    try {
      const api = axiosPrivate();
      await api.post("/procare/staff/pto/log", {
        employee_id: person.employee_id,
        day_type: "Vacation",
        days: 1,
        date: todayYmd(),
        reason: "Out today",
      });
      toast.success(`${person.name} marked out`);
      refresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not mark this person out.");
    } finally {
      setBusyId(null);
    }
  };

  const assignSub = async (person, subId) => {
    if (!subId) return;
    const sub = everyone.find((row) => String(row.employee_id) === String(subId));
    setBusyId(person.employee_id);
    try {
      const api = axiosPrivate();
      await api.post("/procare/staff/substitute/log", {
        absent_employee_id: person.employee_id,
        sub_employee_id: Number(subId),
        sub_name: sub?.name || "",
        classroom_name: person.classroom_name,
        date: todayYmd(),
      });
      toast.success(`Sub set for ${person.name}`);
      refresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Could not assign a sub.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <motion.div variants={itemVariants}>
      <Card className="relative bg-white border-none shadow-sm h-full flex flex-col justify-between">
        <CardAccent group={noData ? "none" : "staff"} />
        <div>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <UserCheck size={16} className={noData ? STATUS.none.text : ACCENTS.staff.text} />
              Today's Staffing &amp; Coverage
            </CardTitle>
            <p className="text-[11px] text-gray-500">Rooms start from each person's standing assignment. Mark only who is out and who is covering.</p>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className={`p-2.5 rounded-xl border text-center ${STATUS.good.badge}`}>
                <p className={`text-lg font-extrabold ${STATUS.good.text}`}>{counts.staff_in ?? 0}</p>
                <p className={`text-[9px] font-semibold ${STATUS.good.text}`}>In</p>
              </div>
              <div className={`p-2.5 rounded-xl border text-center ${counts.staff_out > 0 ? STATUS.watch.badge : STATUS.good.badge}`}>
                <p className={`text-lg font-extrabold ${counts.staff_out > 0 ? STATUS.watch.text : STATUS.good.text}`}>{counts.staff_out}</p>
                <p className={`text-[9px] font-semibold ${counts.staff_out > 0 ? STATUS.watch.text : STATUS.good.text}`}>Out</p>
              </div>
              <div className={`p-2.5 rounded-xl border text-center ${counts.uncovered > 0 ? STATUS.problem.badge : STATUS.good.badge}`}>
                <p className={`text-lg font-extrabold ${counts.uncovered > 0 ? STATUS.problem.text : STATUS.good.text}`}>{counts.uncovered}</p>
                <p className={`text-[9px] font-semibold ${counts.uncovered > 0 ? STATUS.problem.text : STATUS.good.text}`}>Need a sub</p>
              </div>
            </div>
            {noData ? (
              <p className={`text-xs italic text-center py-2 ${STATUS.none.text}`}>No standing room assignments yet.</p>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {rooms.map((room) => (
                  <div key={room.classroom_name}>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-gray-500 mb-1">{room.classroom_name}</p>
                    <div className="space-y-1.5">
                      {(room.staff || []).map((person) => (
                        <div key={`${room.classroom_name}-${person.employee_id}`} className="rounded-lg bg-gray-50 px-2 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-gray-800">{person.name}</span>
                            <span className={`text-[10px] font-bold ${person.status === "in" ? STATUS.good.text : person.status === "covered" ? STATUS.good.text : STATUS.problem.text}`}>
                              {person.status === "in" ? "In" : person.assigned_sub ? `Sub: ${person.assigned_sub}` : person.reason || "Out"}
                            </span>
                          </div>
                          {person.status === "in" && (
                            <button
                              type="button"
                              disabled={busyId === person.employee_id}
                              onClick={() => markOut(person)}
                              className="mt-1 text-[10px] font-semibold text-[#8F6A1F] underline"
                            >
                              Mark PTO / vacation
                            </button>
                          )}
                          {person.status !== "in" && (
                            <select
                              className="mt-1 w-full text-[11px] rounded-lg border border-gray-200 bg-white px-2 py-1"
                              defaultValue=""
                              disabled={busyId === person.employee_id}
                              onChange={(e) => assignSub(person, e.target.value)}
                            >
                              <option value="">Choose who is subbing...</option>
                              {everyone
                                .filter((row) => row.employee_id !== person.employee_id && row.status === "in")
                                .filter((row, index, list) => list.findIndex((item) => item.employee_id === row.employee_id) === index)
                                .map((row) => (
                                  <option key={row.employee_id} value={row.employee_id}>{row.name}</option>
                                ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </div>
      </Card>
    </motion.div>
  );
};

export default CoverageCard;
