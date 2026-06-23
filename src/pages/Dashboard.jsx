import React from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { formatNaira, formatDate, formatTime } from "../utils/helpers";
import { FiSend, FiFileText, FiSmartphone, FiTrendingUp, FiArrowUpRight, FiArrowDownLeft, FiEye, FiEyeOff } from "react-icons/fi";
import { useState } from "react";

const quickActions = [
  { to: "/transfer", icon: <FiSend size={18} />, label: "Send Money", color: "text-secondary", bg: "bg-secondary/10 border-secondary/20" },
  { to: "/bills", icon: <FiFileText size={18} />, label: "Pay Bills", color: "text-naira", bg: "bg-naira/10 border-naira/20" },
  { to: "/recharge", icon: <FiSmartphone size={18} />, label: "Recharge", color: "text-gold", bg: "bg-gold/10 border-gold/20" },
  { to: "/savings", icon: <FiTrendingUp size={18} />, label: "Save", color: "text-accent", bg: "bg-accent/10 border-accent/20" },
];

const demoTransactions = [
  { type: "credit", title: "Salary Credit", amount: 350000, date: new Date(Date.now() - 86400000).toISOString(), category: "💰" },
  { type: "debit", title: "DSTV Subscription", amount: 19000, date: new Date(Date.now() - 172800000).toISOString(), category: "📺" },
  { type: "debit", title: "MTN Airtime ×5", amount: 5000, date: new Date(Date.now() - 259200000).toISOString(), category: "📱" },
  { type: "debit", title: "Electricity Bill", amount: 15000, date: new Date(Date.now() - 345600000).toISOString(), category: "⚡" },
  { type: "credit", title: "Transfer from Adamu", amount: 25000, date: new Date(Date.now() - 432000000).toISOString(), category: "↙️" },
];

const Dashboard = () => {
  const { userData, user } = useAuth();
  const [hideBalance, setHideBalance] = useState(false);

  const balance = userData?.balance ?? 847520;
  const savings = userData?.savingsBalance ?? 120000;
  const accountNo = userData?.accountNumber ?? "0012345678";

  return (
    <DashboardLayout>
      <div className="p-5 lg:p-8 max-w-5xl">
        {/* Greeting */}
        <div className="mb-7">
          <h1 className="font-syne font-bold text-white text-2xl">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"},{" "}
            <span className="text-gradient">{user?.displayName?.split(" ")[0] || "there"}</span> 👋
          </h1>
          <p className="text-white/40 font-dm text-sm mt-1">Here's your financial overview</p>
        </div>

        {/* Balance cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-7">
          {/* Main balance */}
          <div className="card-glass p-6 glow-green relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-secondary/5 -translate-y-8 translate-x-8" />
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-white/50 font-dm text-xs mb-1">Wallet Balance</p>
                <p className="font-syne font-bold text-3xl text-white">
                  {hideBalance ? "₦ •••••••" : formatNaira(balance)}
                </p>
              </div>
              <button onClick={() => setHideBalance(!hideBalance)} className="text-white/30 hover:text-white/60 mt-1">
                {hideBalance ? <FiEye size={16} /> : <FiEyeOff size={16} />}
              </button>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-1">
                <p className="text-white/40 font-dm text-[10px]">Account No.</p>
                <p className="text-white font-syne font-semibold text-xs">{accountNo}</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-lg px-3 py-1">
                <p className="text-white/40 font-dm text-[10px]">Bank</p>
                <p className="text-secondary font-syne font-semibold text-xs">Abopay</p>
              </div>
            </div>
          </div>

          {/* Savings card */}
          <div className="card-glass p-6 glow-gold relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-gold/5 -translate-y-8 translate-x-8" />
            <div className="mb-4">
              <p className="text-white/50 font-dm text-xs mb-1">Total Savings</p>
              <p className="font-syne font-bold text-3xl text-gradient-gold">
                {hideBalance ? "₦ •••••••" : formatNaira(savings)}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-1.5 rounded-full bg-white/10">
                <div className="h-full rounded-full bg-gradient-to-r from-gold to-yellow-400" style={{ width: "58%" }} />
              </div>
              <span className="text-gold font-dm text-xs">58% of goal</span>
            </div>
            <Link to="/savings" className="text-gold font-dm text-xs hover:underline mt-3 inline-block">
              View savings plans →
            </Link>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mb-7">
          <h2 className="font-syne font-semibold text-white text-base mb-4">Quick Actions</h2>
          <div className="grid grid-cols-4 gap-3">
            {quickActions.map((a, i) => (
              <Link key={i} to={a.to} className={`flex flex-col items-center gap-2 p-4 rounded-xl border ${a.bg} hover:scale-105 transition-transform duration-200`}>
                <span className={a.color}>{a.icon}</span>
                <span className="text-white/70 font-dm text-xs text-center">{a.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Transactions */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-syne font-semibold text-white text-base">Recent Transactions</h2>
            <button className="text-secondary font-dm text-xs hover:underline">View all</button>
          </div>

          <div className="card-glass overflow-hidden">
            {demoTransactions.map((tx, i) => (
              <div key={i} className={`flex items-center justify-between p-4 ${i < demoTransactions.length - 1 ? "border-b border-white/5" : ""}`}>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-base">
                    {tx.category}
                  </div>
                  <div>
                    <p className="text-white font-dm text-sm font-medium">{tx.title}</p>
                    <p className="text-white/35 font-dm text-xs">
                      {formatDate(tx.date)} · {formatTime(tx.date)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {tx.type === "credit" ? (
                    <FiArrowDownLeft size={13} className="text-secondary" />
                  ) : (
                    <FiArrowUpRight size={13} className="text-red-400" />
                  )}
                  <span className={`font-syne font-semibold text-sm ${tx.type === "credit" ? "text-secondary" : "text-red-400"}`}>
                    {tx.type === "debit" ? "-" : "+"}{formatNaira(tx.amount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
