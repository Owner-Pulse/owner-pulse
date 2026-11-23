import React from "react";
import { motion } from "framer-motion";
import { Send, AlertTriangle, Save } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } },
};

const SubmitSection = ({
  itemCount,
  payrollDays,
  onSubmit,
  onSaveDraft,
  disabled,
  isSubmitting = false,
  isSavingDraft = false,
}) => {
  const isDisabled = disabled !== undefined ? disabled : itemCount === 0;
  const draftDisabled = isSavingDraft || isSubmitting || !onSaveDraft;

  return (
    <motion.div variants={itemVariants}>
      <Card className={`bg-white border border-gray-100 shadow-sm ${payrollDays <= 3 ? "ring-2 ring-[#AE4A3E]/25" : ""}`}>
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900">Ready to Submit</h3>
              <p className="text-xs text-gray-500 mt-0.5">{itemCount} items to process · save a draft anytime</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                onClick={onSaveDraft}
                disabled={draftDisabled}
                className="w-full sm:w-auto px-5 py-3 rounded-xl text-sm font-bold border-slate-200"
              >
                {isSavingDraft ? (
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Save size={16} className="mr-2" />
                )}
                Save Draft
              </Button>
              <Button
                onClick={onSubmit}
                className={`w-full sm:w-auto px-6 py-3 rounded-xl text-sm font-bold shadow-sm transition-all ${
                  isDisabled || isSubmitting
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                    : "bg-[#1E3A5F] hover:bg-[#15294A] text-white"
                }`}
                disabled={isDisabled || isSubmitting}
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin mr-2" />
                ) : (
                  <Send size={16} className="mr-2" />
                )}
                Submit Payroll
              </Button>
            </div>
          </div>
          {payrollDays <= 3 && (
            <div className="flex items-center gap-2 mt-3 p-3 bg-[#AE4A3E]/10 rounded-xl text-xs text-[#AE4A3E] font-medium">
              <AlertTriangle size={14} /> Payroll is due soon — please submit promptly.
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default SubmitSection;
