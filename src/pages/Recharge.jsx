import React, { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { usePaystack } from "../hooks/usePaystack";
import { RECHARGE_NETWORKS, RECHARGE_AMOUNTS, formatNaira } from "../utils/helpers";
import { FiCheckCircle } from "react-icons/fi";

const Recharge = () => {
  const { user, userData } = useAuth();
  const { initializePayment } = usePaystack();
  const [network, setNetwork] = useState(null);
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [type, setType] = useState("airtime"); // airtime | data
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const balance = userData?.balance ?? 847520;

  const finalAmount = amount === "custom" ? parseFloat(customAmount) : parseFloat(amount);

  const handlePay = (e) => {
    e.preventDefault();
    if (!network || !phone || !finalAmount) return;
    setLoading(true);
    initializePayment({
      email: user?.email,
      amount: finalAmount,
      metadata: [
        { display_name: "Network", variable_name: "network", value: network.label },
        { display_name: "Phone", variable_name: "phone", value: phone },
        { display_name: "Type", variable_name: "type", value: type },
      ],
      onSuccess: () => { setLoading(false); setSuccess(true); },
      onClose: () => setLoading(false),
    });
  };

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-lg">
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">Buy Airtime & Data</h1>
          <p className="text-white/40 font-dm text-sm mt-1">Recharge any Nigerian network instantly</p>
        </div>

        {success ? (
          <div className="card-glass p-10 flex flex-col items-center text-center gap-5">
            <div className="w-16 h-16 rounded-full bg-gold/15 border border-gold/20 flex items-center justify-center">
              <FiCheckCircle size={30} className="text-gold" />
            </div>
            <div>
              <h2 className="font-syne font-bold text-white text-xl mb-2">Recharge Successful!</h2>
              <p className="text-white/50 font-dm text-sm">
                {formatNaira(finalAmount)} {type} sent to {phone} ({network?.label})
              </p>
            </div>
            <button onClick={() => { setSuccess(false); setNetwork(null); setPhone(""); setAmount(""); setCustomAmount(""); }} className="btn-primary">
              Recharge Again
            </button>
          </div>
        ) : (
          <div className="card-glass p-6">
            {/* Balance */}
            <div className="bg-gold/8 border border-gold/15 rounded-xl px-4 py-3 mb-6 flex items-center justify-between">
              <span className="text-white/50 font-dm text-xs">Available Balance</span>
              <span className="text-gold font-syne font-bold text-sm">{formatNaira(balance)}</span>
            </div>

            <form onSubmit={handlePay} className="flex flex-col gap-5">
              {/* Type toggle */}
              <div>
                <label className="text-white/60 font-dm text-xs mb-2 block">Type</label>
                <div className="flex gap-2">
                  {["airtime", "data"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`flex-1 py-2 rounded-xl font-dm text-sm capitalize transition-all duration-200 border ${
                        type === t
                          ? "bg-gold/15 border-gold/30 text-gold"
                          : "bg-white/5 border-white/10 text-white/50 hover:text-white"
                      }`}
                    >
                      {t === "airtime" ? "📱 Airtime" : "📶 Data"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Network */}
              <div>
                <label className="text-white/60 font-dm text-xs mb-2 block">Network</label>
                <div className="grid grid-cols-4 gap-2">
                  {RECHARGE_NETWORKS.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => setNetwork(n)}
                      className={`py-3 rounded-xl font-syne font-bold text-sm border transition-all duration-200 ${
                        network?.id === n.id
                          ? `border-[${n.color}]/50 bg-[${n.color}]/10`
                          : "border-white/10 bg-white/5 hover:bg-white/8"
                      }`}
                      style={
                        network?.id === n.id
                          ? { color: n.color, borderColor: n.color + "40", backgroundColor: n.color + "18" }
                          : { color: "#ffffff80" }
                      }
                    >
                      {n.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Phone */}
              <div>
                <label className="text-white/60 font-dm text-xs mb-1.5 block">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                  placeholder="08012345678"
                  maxLength={11}
                  pattern="0\d{10}"
                  required
                />
              </div>

              {/* Amount */}
              <div>
                <label className="text-white/60 font-dm text-xs mb-2 block">Amount (₦)</label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {RECHARGE_AMOUNTS.map((a) => (
                    <button
                      key={a}
                      type="button"
                      onClick={() => { setAmount(String(a)); setCustomAmount(""); }}
                      className={`py-2 rounded-xl font-dm text-sm border transition-all duration-200 ${
                        amount === String(a)
                          ? "bg-secondary/15 border-secondary/30 text-secondary"
                          : "bg-white/5 border-white/10 text-white/60 hover:text-white"
                      }`}
                    >
                      ₦{a.toLocaleString()}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={customAmount}
                  onChange={(e) => { setCustomAmount(e.target.value); setAmount("custom"); }}
                  className="input-field"
                  placeholder="Or enter custom amount"
                  min="50"
                />
              </div>

              <button
                type="submit"
                disabled={loading || !network || !phone || !finalAmount}
                className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? "Processing..." : `Pay ${finalAmount ? formatNaira(finalAmount) : ""} via Paystack`}
              </button>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Recharge;
