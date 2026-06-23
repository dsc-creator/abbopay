import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { usePaystack } from "../hooks/usePaystack";
import { BANKS, formatNaira } from "../utils/helpers";
import { FiSend, FiChevronDown, FiCheckCircle } from "react-icons/fi";

const Transfer = () => {
  const { user, userData } = useAuth();
  const { initializePayment } = usePaystack();
  const [form, setForm] = useState({ bank: "", accountNumber: "", amount: "", narration: "" });
  const [step, setStep] = useState(1); // 1=form, 2=confirm, 3=success
  const [loading, setLoading] = useState(false);
  const balance = userData?.balance ?? 847520;

  const handleChange = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleVerify = (e) => {
    e.preventDefault();
    if (!form.bank || !form.accountNumber || !form.amount) return;
    setStep(2);
  };

  const handlePay = () => {
    setLoading(true);
    initializePayment({
      email: user?.email,
      amount: parseFloat(form.amount),
      metadata: [
        { display_name: "Destination Bank", variable_name: "bank", value: form.bank },
        { display_name: "Account Number", variable_name: "account_number", value: form.accountNumber },
        { display_name: "Narration", variable_name: "narration", value: form.narration || "Transfer" },
      ],
      onSuccess: (res) => {
        setLoading(false);
        setStep(3);
      },
      onClose: () => setLoading(false),
    });
  };

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-lg">
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">Send Money</h1>
          <p className="text-white/40 font-dm text-sm mt-1">Transfer to any Nigerian bank account</p>
        </div>

        {step === 3 ? (
          <div className="card-glass p-10 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-full bg-secondary/15 border border-secondary/20 flex items-center justify-center">
              <FiCheckCircle size={30} className="text-secondary" />
            </div>
            <div>
              <h2 className="font-syne font-bold text-white text-xl mb-2">Transfer Successful!</h2>
              <p className="text-white/50 font-dm text-sm">
                {formatNaira(parseFloat(form.amount))} has been sent to {form.accountNumber} ({form.bank})
              </p>
            </div>
            <button onClick={() => { setStep(1); setForm({ bank: "", accountNumber: "", amount: "", narration: "" }); }} className="btn-primary">
              Make Another Transfer
            </button>
          </div>
        ) : (
          <div className="card-glass p-6">
            {/* Balance */}
            <div className="bg-secondary/8 border border-secondary/15 rounded-xl px-4 py-3 mb-6 flex items-center justify-between">
              <span className="text-white/50 font-dm text-xs">Available Balance</span>
              <span className="text-secondary font-syne font-bold text-sm">{formatNaira(balance)}</span>
            </div>

            {step === 1 && (
              <form onSubmit={handleVerify} className="flex flex-col gap-4">
                <div>
                  <label className="text-white/60 font-dm text-xs mb-1.5 block">Destination Bank</label>
                  <div className="relative">
                    <select
                      value={form.bank}
                      onChange={handleChange("bank")}
                      className="input-field appearance-none pr-10"
                      required
                    >
                      <option value="">Select bank</option>
                      {BANKS.map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                    <FiChevronDown size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-white/60 font-dm text-xs mb-1.5 block">Account Number</label>
                  <input
                    type="text"
                    value={form.accountNumber}
                    onChange={handleChange("accountNumber")}
                    className="input-field"
                    placeholder="10-digit NUBAN"
                    maxLength={10}
                    pattern="\d{10}"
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
                      placeholder="0.00"
                      min="100"
                      max={balance}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-white/60 font-dm text-xs mb-1.5 block">Narration (optional)</label>
                  <input
                    type="text"
                    value={form.narration}
                    onChange={handleChange("narration")}
                    className="input-field"
                    placeholder="What's this for?"
                    maxLength={50}
                  />
                </div>

                <button type="submit" className="btn-primary flex items-center justify-center gap-2 mt-2">
                  <FiSend size={14} /> Continue
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-5">
                <h3 className="font-syne font-semibold text-white text-base">Confirm Transfer</h3>
                {[
                  { label: "Bank", val: form.bank },
                  { label: "Account", val: form.accountNumber },
                  { label: "Amount", val: formatNaira(parseFloat(form.amount)) },
                  { label: "Fee", val: "₦0.00" },
                  { label: "Narration", val: form.narration || "Transfer" },
                ].map((r, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-white/6 last:border-0">
                    <span className="text-white/40 font-dm text-sm">{r.label}</span>
                    <span className={`font-dm text-sm font-medium ${r.label === "Amount" ? "text-secondary" : "text-white"}`}>
                      {r.val}
                    </span>
                  </div>
                ))}

                <div className="flex gap-3 mt-2">
                  <button onClick={() => setStep(1)} className="btn-outline flex-1 text-sm">Back</button>
                  <button onClick={handlePay} disabled={loading} className="btn-primary flex-1 text-sm disabled:opacity-60">
                    {loading ? "Processing..." : "Pay with Paystack"}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Transfer;
