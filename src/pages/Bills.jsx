import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { usePaystack } from "../hooks/usePaystack";
import { BILL_TYPES, formatNaira } from "../utils/helpers";
import { FiCheckCircle, FiChevronDown } from "react-icons/fi";

const Bills = () => {
  const { user, userData } = useAuth();
  const { initializePayment } = usePaystack();
  const [selectedType, setSelectedType] = useState(null);
  const [form, setForm] = useState({ provider: "", meterNumber: "", amount: "" });
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const balance = userData?.balance ?? 847520;

  const handleChange = (f) => (e) => setForm((p) => ({ ...p, [f]: e.target.value }));

  const handlePay = (e) => {
    e.preventDefault();
    setLoading(true);
    initializePayment({
      email: user?.email,
      amount: parseFloat(form.amount),
      metadata: [
        { display_name: "Bill Type", variable_name: "bill_type", value: selectedType.label },
        { display_name: "Provider", variable_name: "provider", value: form.provider },
        { display_name: "Meter/Account No.", variable_name: "meter", value: form.meterNumber },
      ],
      onSuccess: () => { setLoading(false); setSuccess(true); },
      onClose: () => setLoading(false),
    });
  };

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-2xl">
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">Pay Bills</h1>
          <p className="text-white/40 font-dm text-sm mt-1">Electricity, cable TV, water, internet and more</p>
        </div>

        {success ? (
          <div className="card-glass p-10 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-full bg-naira/15 border border-naira/20 flex items-center justify-center">
              <FiCheckCircle size={30} className="text-naira" />
            </div>
            <div>
              <h2 className="font-syne font-bold text-white text-xl mb-2">Bill Paid Successfully!</h2>
              <p className="text-white/50 font-dm text-sm">
                {formatNaira(parseFloat(form.amount))} paid to {form.provider}
              </p>
            </div>
            <button onClick={() => { setSuccess(false); setSelectedType(null); setForm({ provider: "", meterNumber: "", amount: "" }); }} className="btn-primary">
              Pay Another Bill
            </button>
          </div>
        ) : (
          <>
            {/* Bill type selector */}
            {!selectedType && (
              <div>
                <h2 className="font-syne font-semibold text-white text-base mb-4">Select Bill Type</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {BILL_TYPES.map((bt) => (
                    <button
                      key={bt.id}
                      onClick={() => setSelectedType(bt)}
                      className="card-glass p-5 flex flex-col items-center gap-3 hover:border-secondary/30 hover:bg-secondary/5 transition-all duration-200"
                    >
                      <span className="text-3xl">{bt.icon}</span>
                      <span className="text-white font-dm text-sm font-medium">{bt.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Bill form */}
            {selectedType && (
              <div className="card-glass p-6">
                <div className="flex items-center gap-3 mb-6">
                  <span className="text-2xl">{selectedType.icon}</span>
                  <div>
                    <h2 className="font-syne font-semibold text-white text-base">{selectedType.label}</h2>
                    <button onClick={() => setSelectedType(null)} className="text-secondary font-dm text-xs hover:underline">
                      ← Change type
                    </button>
                  </div>
                </div>

                {/* Balance */}
                <div className="bg-naira/8 border border-naira/15 rounded-xl px-4 py-3 mb-6 flex items-center justify-between">
                  <span className="text-white/50 font-dm text-xs">Available Balance</span>
                  <span className="text-naira font-syne font-bold text-sm">{formatNaira(balance)}</span>
                </div>

                <form onSubmit={handlePay} className="flex flex-col gap-4">
                  <div>
                    <label className="text-white/60 font-dm text-xs mb-1.5 block">Provider</label>
                    <div className="relative">
                      <select value={form.provider} onChange={handleChange("provider")} className="input-field appearance-none pr-10" required>
                        <option value="">Select provider</option>
                        {selectedType.providers.map((p) => <option key={p} value={p}>{p}</option>)}
                      </select>
                      <FiChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                    </div>
                  </div>

                  <div>
                    <label className="text-white/60 font-dm text-xs mb-1.5 block">
                      {selectedType.id === "electricity" ? "Meter Number" : selectedType.id === "cable" ? "Smart Card / IUC Number" : "Account / Customer ID"}
                    </label>
                    <input
                      type="text"
                      value={form.meterNumber}
                      onChange={handleChange("meterNumber")}
                      className="input-field"
                      placeholder="Enter number"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-white/60 font-dm text-xs mb-1.5 block">Amount (₦)</label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 font-syne font-bold">₦</span>
                      <input
                        type="number"
                        value={form.amount}
                        onChange={handleChange("amount")}
                        className="input-field pl-8"
                        placeholder="1000"
                        min="500"
                        required
                      />
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-primary mt-2 flex items-center justify-center gap-2 disabled:opacity-60">
                    {loading ? "Processing..." : `Pay ${form.amount ? formatNaira(parseFloat(form.amount)) : ""} via Paystack`}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Bills;
