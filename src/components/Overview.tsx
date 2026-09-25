import React, { useState } from "react";
import { Transaction, Account } from "../types";
import { MONTH_TH } from "../constants";
import BubbleChart from "./BubbleChart";
import { ChevronDown, ChevronLeft, ChevronRight, SlidersHorizontal, Plus, Star } from "lucide-react";
import { getTodayDateString } from "../utils/date";
import { renderIconGlyph } from "../utils/renderIcon";

interface OverviewProps {
  transactions: Transaction[];
  accounts: Account[];
  monthOffset: number;
  onChangeMonth: (delta: number) => void;
  onSetMonthOffset?: (offset: number) => void;
  onOpenAddForm: () => void;
  onOpenEditForm: (id: string) => void;
  onQuickToggleFavorite: (id: string, e: React.MouseEvent) => void;
  getCategoryIcon: (kind: string, catName: string) => string;
  allAccountsTotal: number;
  activeTopTab: string;
  setActiveTopTab: (tab: string) => void;
}

export default function Overview({
  transactions,
  accounts,
  monthOffset,
  onChangeMonth,
  onSetMonthOffset,
  onOpenAddForm,
  onOpenEditForm,
  onQuickToggleFavorite,
  getCategoryIcon,
  allAccountsTotal,
  activeTopTab,
  setActiveTopTab
}: OverviewProps) {
  const [kindFilter, setKindFilter] = useState<"expense" | "income">("expense");
  const [selectedBubbleCategory, setSelectedBubbleCategory] = useState<string | null>(null);

  // Month window
  const getMonthWindow = (offset: number) => {
    const d = new Date();
    d.setDate(1); // Set to 1st to prevent overflow between 28/30/31 days
    d.setMonth(d.getMonth() + offset);
    return { y: d.getFullYear(), m: d.getMonth() };
  };

  const { y, m } = getMonthWindow(monthOffset);
  const currentMonthName = MONTH_TH[m];
  const currentMonthYearLabel = `${currentMonthName} ${y + 543}`;

  // Filter transactions in month with safe date parsing
  const monthTx = transactions.filter(t => {
    if (!t.date) return false;
    const parts = t.date.split("-");
    if (parts.length === 3) {
      return parseInt(parts[0], 10) === y && parseInt(parts[1], 10) - 1 === m;
    }
    const d = new Date(t.date);
    return d.getFullYear() === y && d.getMonth() === m;
  });

  const totalExpense = monthTx
    .filter(t => t.kind === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalIncome = monthTx
    .filter(t => t.kind === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netBalance = totalIncome - totalExpense;

  // Category totals for bubble chart
  const categoryTotals: Record<string, number> = {};
  monthTx
    .filter(t => t.kind === kindFilter && t.category)
    .forEach(t => {
      const cat = t.category || "อื่นๆ";
      categoryTotals[cat] = (categoryTotals[cat] || 0) + Number(t.amount);
    });

  // Recent transactions (optionally filtered by selected bubble)
  const displayTx = monthTx
    .filter(t => {
      if (selectedBubbleCategory) return t.category === selectedBubbleCategory;
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime() || b.createdAt - a.createdAt);

  const fmt = (n: number) => "฿" + Math.round(n).toLocaleString("th-TH");

  return (
    <div className="w-full pb-24 space-y-3 select-none">
      {/* Top Banner (matching IMG_2177) */}
      <div className="bg-gradient-to-r from-[#FED766] via-[#FF99AF] via-[#7DD3FC] to-[#6EE7B7] pt-5 pb-4 px-4 rounded-b-3xl shadow-sm border-b border-pink-200/50 relative overflow-hidden">
        {/* Cute Kitty Doodle Header */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-3xl animate-bounce">🐱</span>
          <h1 className="text-2xl font-extrabold text-[#4A3525] font-itim tracking-wide m-0">
            รายรับ-รายจ่าย น่ารัก <span className="text-pink-600 text-xl">💕</span>
          </h1>
        </div>

        {/* Top Horizontal Navigation Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs font-semibold">
          {[
            { id: "overview", label: "🍕 ภาพรวม" },
            { id: "reports", label: "📊 สรุปรายงาน" },
            { id: "budgets", label: "🐸 งบประมาณ" },
            { id: "installments", label: "🍭 ผ่อนชำระ" },
            { id: "debts", label: "🤝 เจ้าหนี้-ลูกหนี้" },
            { id: "savings", label: "🐷 ออมเงิน" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTopTab(tab.id)}
              className={`py-1.5 px-3 rounded-full whitespace-nowrap cursor-pointer border-none font-extrabold text-xs transition-all ${
                activeTopTab === tab.id
                  ? "bg-white text-[#4A3525] shadow-xs scale-102"
                  : "bg-white/40 text-[#4A3525] hover:bg-white/70"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Container */}
      <div className="px-4 space-y-3">
        {/* Currency & Month Amount Header (matching IMG_2177) */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[var(--ink)] bg-white py-1 px-3 rounded-full border border-[var(--line)] shadow-xs">
              THB ⌵
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => onChangeMonth(-1)}
              className="w-7 h-7 rounded-full bg-white text-[var(--ink)] shadow-xs border border-[var(--line)] flex items-center justify-center hover:scale-105 active:scale-95 cursor-pointer"
              title="เดือนก่อนหน้า"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="text-xs font-bold text-[var(--ink)] font-itim px-1">
              {currentMonthName}
            </span>
            <button
              onClick={() => onChangeMonth(1)}
              className="w-7 h-7 rounded-full bg-white text-[var(--ink)] shadow-xs border border-[var(--line)] flex items-center justify-center hover:scale-105 active:scale-95 cursor-pointer"
              title="เดือนถัดไป"
            >
              <ChevronRight size={15} />
            </button>
            {monthOffset !== 0 && (
              <button
                onClick={() => (onSetMonthOffset ? onSetMonthOffset(0) : onChangeMonth(-monthOffset))}
                className="text-[10px] text-amber-800 bg-amber-100 hover:bg-amber-200 px-2 py-0.5 rounded-full font-bold cursor-pointer border-none shadow-xs"
                title="กลับไปเดือนปัจจุบัน"
              >
                เดือนนี้
              </button>
            )}
          </div>
        </div>

        {/* Big Amount Title */}
        <div className="text-center py-1">
          <div className="text-xs text-[var(--muted)] font-medium">
            {kindFilter === "expense" ? "รายจ่าย" : "รายรับ"} ≈ {currentMonthName}
          </div>
          <div className="text-3xl font-extrabold text-[var(--pastel-pink-dark)] font-itim mt-0.5">
            {kindFilter === "expense" ? totalExpense.toLocaleString() : totalIncome.toLocaleString()}{" "}
            <span className="text-base font-bold text-[var(--ink)]">บาท</span>
          </div>
        </div>

        {/* Dynamic Bubble Chart (matching IMG_2177) */}
        <div className="bg-white/80 rounded-3xl p-2 border border-[var(--line)] shadow-sm backdrop-blur-sm">
          <BubbleChart
            categoryTotals={categoryTotals}
            getCategoryIcon={getCategoryIcon}
            onSelectCategory={cat => setSelectedBubbleCategory(selectedBubbleCategory === cat ? null : cat)}
            selectedCategory={selectedBubbleCategory}
          />

          {/* Filter toggle below bubbles: [ รายจ่าย ] [ รายรับ ] */}
          <div className="flex justify-center mt-2 pb-1">
            <div className="flex bg-[#F5EEDD] p-1 rounded-full text-xs font-semibold select-none w-48">
              <button
                onClick={() => {
                  setKindFilter("expense");
                  setSelectedBubbleCategory(null);
                }}
                className={`flex-1 py-1.5 rounded-full transition-all text-center cursor-pointer border-none font-bold ${
                  kindFilter === "expense" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs" : "text-[var(--muted)]"
                }`}
              >
                รายจ่าย
              </button>
              <button
                onClick={() => {
                  setKindFilter("income");
                  setSelectedBubbleCategory(null);
                }}
                className={`flex-1 py-1.5 rounded-full transition-all text-center cursor-pointer border-none font-bold ${
                  kindFilter === "income" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs" : "text-[var(--muted)]"
                }`}
              >
                รายรับ
              </button>
            </div>
          </div>
        </div>

        {/* Summary Card with Cute Chick Doodle 🐥 (matching IMG_2177) */}
        <div className="bg-white rounded-3xl p-4 border border-[var(--line)] shadow-sm relative space-y-3">
          {/* Chick sticker */}
          <span className="absolute -top-4 right-6 text-2xl filter drop-shadow-xs">🐥</span>

          {/* Month selector dropdown header */}
          <div className="flex items-center justify-between text-xs text-[var(--muted)]">
            <div className="flex items-center gap-1 font-bold text-[var(--ink)] cursor-pointer">
              <span>{currentMonthYearLabel}</span>
              <ChevronDown size={14} />
            </div>
            <div className="text-[11px]">
              1-30 {currentMonthName.slice(0, 4)} 69
            </div>
          </div>

          {/* 3-Column Summary Cards */}
          <div className="grid grid-cols-3 gap-2 text-center pt-1 border-t border-[#F8EFE4]">
            <div className="p-1">
              <div className="text-[10px] text-[var(--muted)] font-medium">รายจ่ายรวม</div>
              <div className="text-xs font-extrabold text-[var(--pastel-pink-dark)] mt-0.5 font-itim">
                {totalExpense.toLocaleString()} บาท
              </div>
            </div>

            <div className="p-1 border-x border-[#F8EFE4]">
              <div className="text-[10px] text-[var(--muted)] font-medium">รายรับรวม</div>
              <div className="text-xs font-extrabold text-[#15803D] mt-0.5 font-itim">
                {totalIncome.toLocaleString()} บาท
              </div>
            </div>

            <div className="p-1">
              <div className="text-[10px] text-[var(--muted)] font-medium">ยอดสุทธิ</div>
              <div className={`text-xs font-extrabold mt-0.5 font-itim ${
                netBalance >= 0 ? "text-[#15803D]" : "text-[var(--ink)]"
              }`}>
                {netBalance.toLocaleString()} บาท
              </div>
            </div>
          </div>
        </div>

        {/* Transactions list header & items */}
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-[var(--ink)] font-itim flex items-center gap-1.5 m-0">
              <span>{selectedBubbleCategory ? `หมวด: ${selectedBubbleCategory}` : "รายการบันทึกล่าสุด"}</span>
              {selectedBubbleCategory && (
                <button
                  onClick={() => setSelectedBubbleCategory(null)}
                  className="text-[10px] text-blue-500 font-normal hover:underline bg-transparent border-none cursor-pointer"
                >
                  (ดูทั้งหมด)
                </button>
              )}
            </h3>
            <span className="text-[11px] text-[var(--muted)]">{displayTx.length} รายการ</span>
          </div>

          {displayTx.length === 0 ? (
            <div className="bg-white/60 rounded-2xl p-6 text-center text-xs text-[var(--muted)] border border-[var(--line)]">
              ยังไม่มีรายการบันทึกในหมวดนี้ค่ะ
            </div>
          ) : (
            <div className="space-y-2">
              {displayTx.slice(0, 8).map(tx => (
                <div
                  key={tx.id}
                  onClick={() => onOpenEditForm(tx.id)}
                  className="bg-white rounded-2xl p-3 border border-[var(--line)] shadow-xs flex items-center justify-between hover:bg-[#FFFDF9] cursor-pointer transition-all active:scale-99"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-[#FAF6EE] border border-[#F0E6D8] flex items-center justify-center flex-shrink-0">
                      {renderIconGlyph(getCategoryIcon(tx.kind, tx.category || "อื่นๆ"), 22)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--ink)] truncate font-itim">
                        {tx.note || tx.category || "บันทึกทั่วไป"}
                      </div>
                      <div className="text-[10px] text-[var(--muted)] flex items-center gap-1.5 mt-0.5">
                        <span>{tx.date}</span>
                        {tx.time && <span>{tx.time}</span>}
                        <span>·</span>
                        <span className="text-[var(--pastel-yellow-dark)] font-semibold">{tx.category}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-2">
                    <div className={`text-sm font-extrabold font-itim ${
                      tx.kind === "expense" ? "text-[var(--pastel-pink-dark)]" : "text-[#10B981]"
                    }`}>
                      {tx.kind === "expense" ? "-" : "+"}฿{Number(tx.amount).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={e => onQuickToggleFavorite(tx.id, e)}
                      className="p-1 text-gray-300 hover:text-amber-400 bg-transparent border-none cursor-pointer"
                    >
                      <Star
                        size={15}
                        className={tx.favorite ? "fill-amber-400 text-amber-400" : "text-gray-300"}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
