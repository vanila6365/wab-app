import React, { useState, useMemo } from "react";
import { Transaction, Account } from "../types";
import { MONTH_TH } from "../constants";
import {
  Download,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Sparkles,
  Tag,
  Hash,
  Filter,
  BarChart2,
  PieChart,
  Target,
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Percent,
  Wallet
} from "lucide-react";
import { renderIconGlyph } from "../utils/renderIcon";
import { getBangkokDate } from "../utils/date";

interface ReportsProps {
  transactions: Transaction[];
  accounts: Account[];
  monthOffset: number;
  onChangeMonth: (delta: number) => void;
  onSetMonthOffset?: (offset: number) => void;
  getCategoryIcon: (kind: string, catName: string) => string;
  activeTopTab: string;
  setActiveTopTab: (tab: string) => void;
  onExportCsv?: () => void;
}

export default function Reports({
  transactions,
  accounts,
  monthOffset,
  onChangeMonth,
  onSetMonthOffset,
  getCategoryIcon,
  activeTopTab,
  setActiveTopTab,
  onExportCsv
}: ReportsProps) {
  const [subFilter, setSubFilter] = useState<string>("category");
  const [reportKind, setReportKind] = useState<"expense" | "income" | "transfer">("expense");
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>("all");
  const [isCatDropdownOpen, setIsCatDropdownOpen] = useState<boolean>(false);
  const [expandedCat, setExpandedCat] = useState<string | null>(null);

  // Compare Tab State
  const [compareOffsetB, setCompareOffsetB] = useState<number>(-1); // Default compare with previous month

  // Tag Tab State
  const [selectedTag, setSelectedTag] = useState<string>("all");

  // Real-time anchor in Bangkok
  const now = getBangkokDate();
  const currentRealYear = now.getFullYear();
  const currentRealMonth = now.getMonth();

  // Active viewing month & year based on monthOffset
  const activeDate = new Date(currentRealYear, currentRealMonth + monthOffset, 1);
  const activeYear = activeDate.getFullYear();
  const activeMonth = activeDate.getMonth();
  const currentMonthName = MONTH_TH[activeMonth];
  const daysInMonth = new Date(activeYear, activeMonth + 1, 0).getDate();

  // Month list for circular pills
  const MONTHS_SHORT = ["ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."];

  // Filter transactions in active month with timezone-safe parsing
  const monthTx = useMemo(() => {
    return transactions.filter(t => {
      if (!t.date) return false;
      const parts = t.date.split("-");
      if (parts.length === 3) {
        return parseInt(parts[0], 10) === activeYear && parseInt(parts[1], 10) - 1 === activeMonth;
      }
      const txDate = new Date(t.date);
      return txDate.getFullYear() === activeYear && txDate.getMonth() === activeMonth;
    });
  }, [transactions, activeYear, activeMonth]);

  const totalExpense = useMemo(() => {
    return monthTx
      .filter(t => t.kind === "expense")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [monthTx]);

  const totalIncome = useMemo(() => {
    return monthTx
      .filter(t => t.kind === "income")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [monthTx]);

  const totalTransfer = useMemo(() => {
    return monthTx
      .filter(t => t.kind === "transfer")
      .reduce((sum, t) => sum + Number(t.amount), 0);
  }, [monthTx]);

  // Group by category for selected kind
  const byCat: Record<string, { total: number; count: number; txs: Transaction[] }> = useMemo(() => {
    const res: Record<string, { total: number; count: number; txs: Transaction[] }> = {};
    monthTx
      .filter(t => t.kind === reportKind && t.category)
      .forEach(t => {
        const cat = t.category || "อื่นๆ";
        if (!res[cat]) {
          res[cat] = { total: 0, count: 0, txs: [] };
        }
        res[cat].total += Number(t.amount);
        res[cat].count += 1;
        res[cat].txs.push(t);
      });
    return res;
  }, [monthTx, reportKind]);

  const sortedCats = useMemo(() => {
    return Object.entries(byCat).sort((a, b) => b[1].total - a[1].total);
  }, [byCat]);

  const activeTotal = reportKind === "expense" ? totalExpense : reportKind === "income" ? totalIncome : totalTransfer;

  // Donut chart colors
  const SLICE_COLORS = ["#D8B4FE", "#86EFAC", "#FDE047", "#FDA4AF", "#7DD3FC", "#FDBA74", "#A7F3D0", "#DDD6FE", "#F472B6", "#38BDF8"];

  // Calculate SVG Donut strokes
  let accumulatedAngle = 0;
  const donutSlices = sortedCats.map(([cat, info], idx) => {
    const pct = activeTotal ? (info.total / activeTotal) : 0;
    const strokeDasharray = `${pct * 251.2} 251.2`;
    const strokeDashoffset = -accumulatedAngle * 251.2;
    accumulatedAngle += pct;

    return {
      category: cat,
      amount: info.total,
      count: info.count,
      percent: Math.round(pct * 100),
      color: SLICE_COLORS[idx % SLICE_COLORS.length],
      strokeDasharray,
      strokeDashoffset
    };
  });

  // Filtered categories if user selected a single category
  const displayedCats = useMemo(() => {
    if (selectedCatFilter === "all") return sortedCats;
    return sortedCats.filter(([cat]) => cat === selectedCatFilter);
  }, [sortedCats, selectedCatFilter]);

  // ==========================================
  // MONTH TRENDS DATA (Last 6 Months)
  // ==========================================
  const monthlyTrendData = useMemo(() => {
    const months = [];
    for (let i = -5; i <= 0; i++) {
      const targetDate = new Date(currentRealYear, currentRealMonth + monthOffset + i, 1);
      const y = targetDate.getFullYear();
      const m = targetDate.getMonth();
      const label = `${MONTHS_SHORT[m]} ${String(y + 543).slice(2)}`;

      const txs = transactions.filter(t => {
        if (!t.date) return false;
        const parts = t.date.split("-");
        if (parts.length === 3) {
          return parseInt(parts[0], 10) === y && parseInt(parts[1], 10) - 1 === m;
        }
        const d = new Date(t.date);
        return d.getFullYear() === y && d.getMonth() === m;
      });

      const exp = txs.filter(t => t.kind === "expense").reduce((s, t) => s + Number(t.amount), 0);
      const inc = txs.filter(t => t.kind === "income").reduce((s, t) => s + Number(t.amount), 0);
      const net = inc - exp;
      const rate = inc > 0 ? Math.round((net / inc) * 100) : 0;

      months.push({
        offset: monthOffset + i,
        year: y,
        month: m,
        label,
        expense: exp,
        income: inc,
        net,
        rate
      });
    }
    return months;
  }, [transactions, monthOffset, currentRealYear, currentRealMonth]);

  const maxMonthValue = useMemo(() => {
    return Math.max(...monthlyTrendData.map(m => Math.max(m.expense, m.income)), 1000);
  }, [monthlyTrendData]);

  // ==========================================
  // COMPARE TWO MONTHS DATA
  // ==========================================
  const compareData = useMemo(() => {
    const dateA = new Date(currentRealYear, currentRealMonth + monthOffset, 1);
    const yA = dateA.getFullYear();
    const mA = dateA.getMonth();
    const labelA = `${MONTH_TH[mA]} ${yA + 543}`;

    const dateB = new Date(currentRealYear, currentRealMonth + monthOffset + compareOffsetB, 1);
    const yB = dateB.getFullYear();
    const mB = dateB.getMonth();
    const labelB = `${MONTH_TH[mB]} ${yB + 543}`;

    const txsA = transactions.filter(t => {
      if (!t.date) return false;
      const parts = t.date.split("-");
      if (parts.length === 3) {
        return parseInt(parts[0], 10) === yA && parseInt(parts[1], 10) - 1 === mA;
      }
      const d = new Date(t.date);
      return d.getFullYear() === yA && d.getMonth() === mA;
    });

    const txsB = transactions.filter(t => {
      if (!t.date) return false;
      const parts = t.date.split("-");
      if (parts.length === 3) {
        return parseInt(parts[0], 10) === yB && parseInt(parts[1], 10) - 1 === mB;
      }
      const d = new Date(t.date);
      return d.getFullYear() === yB && d.getMonth() === mB;
    });

    const expA = txsA.filter(t => t.kind === "expense").reduce((s, t) => s + Number(t.amount), 0);
    const expB = txsB.filter(t => t.kind === "expense").reduce((s, t) => s + Number(t.amount), 0);
    const incA = txsA.filter(t => t.kind === "income").reduce((s, t) => s + Number(t.amount), 0);
    const incB = txsB.filter(t => t.kind === "income").reduce((s, t) => s + Number(t.amount), 0);

    const diffExp = expA - expB;
    const diffExpPct = expB > 0 ? Math.round((diffExp / expB) * 100) : 0;

    const diffInc = incA - incB;
    const diffIncPct = incB > 0 ? Math.round((diffInc / incB) * 100) : 0;

    // Category comparison for expenses
    const catMapA: Record<string, number> = {};
    txsA.filter(t => t.kind === "expense" && t.category).forEach(t => {
      catMapA[t.category!] = (catMapA[t.category!] || 0) + Number(t.amount);
    });

    const catMapB: Record<string, number> = {};
    txsB.filter(t => t.kind === "expense" && t.category).forEach(t => {
      catMapB[t.category!] = (catMapB[t.category!] || 0) + Number(t.amount);
    });

    const allCategories = Array.from(new Set([...Object.keys(catMapA), ...Object.keys(catMapB)]));
    const catComparison = allCategories.map(cat => {
      const amtA = catMapA[cat] || 0;
      const amtB = catMapB[cat] || 0;
      const diff = amtA - amtB;
      const pct = amtB > 0 ? Math.round((diff / amtB) * 100) : amtA > 0 ? 100 : 0;
      return { category: cat, amtA, amtB, diff, pct };
    }).sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff));

    return {
      labelA,
      labelB,
      expA,
      expB,
      diffExp,
      diffExpPct,
      incA,
      incB,
      diffInc,
      diffIncPct,
      catComparison
    };
  }, [transactions, monthOffset, compareOffsetB]);

  // ==========================================
  // TAGS TRACKING DATA
  // ==========================================
  const tagsData = useMemo(() => {
    const tagMap: Record<string, { total: number; count: number; txs: Transaction[] }> = {};

    monthTx.forEach(t => {
      // Find hashtags in note like #food, #trip, #gift
      const note = t.note || "";
      const matches = note.match(/#[\u0E00-\u0E7Fa-zA-Z0-9_]+/g) || [];

      // Also include nature as tag (เช่น จำเป็น, อยากได้)
      const tags = [...matches];
      if (t.nature) tags.push(`#${t.nature}`);

      if (tags.length === 0) {
        // Tag as #ทั่วไป if untagged
        tags.push("#ไม่มีแท็ก");
      }

      tags.forEach(tag => {
        if (!tagMap[tag]) tagMap[tag] = { total: 0, count: 0, txs: [] };
        tagMap[tag].total += Number(t.amount);
        tagMap[tag].count += 1;
        tagMap[tag].txs.push(t);
      });
    });

    const sortedTags = Object.entries(tagMap).sort((a, b) => b[1].total - a[1].total);
    return sortedTags;
  }, [monthTx]);

  const selectedTagTxs = useMemo(() => {
    if (selectedTag === "all") {
      return monthTx;
    }
    const found = tagsData.find(([tag]) => tag === selectedTag);
    return found ? found[1].txs : [];
  }, [tagsData, selectedTag, monthTx]);

  // ==========================================
  // FORECAST & PROJECTION DATA
  // ==========================================
  const forecastData = useMemo(() => {
    const now = new Date();
    const daysInMonth = new Date(activeYear, activeMonth + 1, 0).getDate();
    
    // Check if looking at current actual calendar month
    const isCurrentCalendarMonth = now.getFullYear() === activeYear && now.getMonth() === activeMonth;
    const daysPassed = isCurrentCalendarMonth ? Math.max(1, now.getDate()) : daysInMonth;
    const daysLeft = Math.max(0, daysInMonth - daysPassed);
    const progressPercent = Math.min(100, Math.round((daysPassed / daysInMonth) * 100));

    // Daily average so far
    const avgDailyExpense = daysPassed > 0 ? totalExpense / daysPassed : 0;
    const avgDailyIncome = daysPassed > 0 ? totalIncome / daysPassed : 0;

    // Projected end of month
    const projectedExpense = isCurrentCalendarMonth ? totalExpense + (avgDailyExpense * daysLeft) : totalExpense;
    const projectedIncome = isCurrentCalendarMonth ? Math.max(totalIncome, avgDailyIncome * daysInMonth) : totalIncome;
    const projectedNet = projectedIncome - projectedExpense;

    // Safe daily spending allowance for remaining days
    const safeDailyAllowance = daysLeft > 0 ? Math.max(0, (projectedIncome - totalExpense) / daysLeft) : 0;

    return {
      daysInMonth,
      daysPassed,
      daysLeft,
      progressPercent,
      avgDailyExpense,
      projectedExpense,
      projectedIncome,
      projectedNet,
      safeDailyAllowance,
      isCurrentCalendarMonth
    };
  }, [activeYear, activeMonth, totalExpense, totalIncome]);

  return (
    <div className="w-full pb-24 space-y-3 select-none">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#FED766] via-[#FF99AF] via-[#7DD3FC] to-[#6EE7B7] pt-5 pb-4 px-4 rounded-b-3xl shadow-sm border-b border-pink-200/50">
        {/* Bunny Doodle */}
        <div className="flex items-center justify-center gap-2 mb-3">
          <span className="text-3xl animate-bounce">🐰</span>
          <h1 className="text-2xl font-extrabold text-[#4A3525] font-itim tracking-wide m-0">
            สรุปรายงานการเงิน 📊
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

      <div className="px-4 space-y-3">
        {/* Secondary Sub-Filter Chips (The 5 requested report views) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar text-[11px] font-semibold">
          {[
            { id: "category", label: "หมวดหมู่", icon: "🥧" },
            { id: "month", label: "เดือน", icon: "📅" },
            { id: "compare", label: "เปรียบเทียบ", icon: "⚖️" },
            { id: "tags", label: "แท็กติดตาม", icon: "🏷️" },
            { id: "forecast", label: "ประมาณการ", icon: "🔮" }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => {
                setSubFilter(f.id);
                setExpandedCat(null);
              }}
              className={`py-1.5 px-3 rounded-full cursor-pointer border-none font-bold transition-all whitespace-nowrap flex items-center gap-1 ${
                subFilter === f.id
                  ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs scale-102 font-extrabold"
                  : "bg-white text-[var(--muted)] border border-[var(--line)] hover:bg-[#FAF5EC]"
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>

        {/* Month Selector Bar with Year Navigator & 12 Months */}
        <div className="bg-white rounded-3xl p-3 border border-[var(--line)] shadow-xs space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => (onSetMonthOffset ? onSetMonthOffset(monthOffset - 12) : onChangeMonth(-12))}
                className="w-7 h-7 rounded-full bg-[#FAF6EE] hover:bg-[#F3E8D8] border border-[var(--line)] flex items-center justify-center text-[var(--ink)] cursor-pointer shadow-xs active:scale-95"
                title="ปีก่อนหน้า"
              >
                <ChevronLeft size={14} />
              </button>
              <span className="text-xs font-extrabold text-[var(--ink)] font-itim px-1">
                ปี พ.ศ. {activeYear + 543} ({currentMonthName})
              </span>
              <button
                type="button"
                onClick={() => (onSetMonthOffset ? onSetMonthOffset(monthOffset + 12) : onChangeMonth(12))}
                className="w-7 h-7 rounded-full bg-[#FAF6EE] hover:bg-[#F3E8D8] border border-[var(--line)] flex items-center justify-center text-[var(--ink)] cursor-pointer shadow-xs active:scale-95"
                title="ปีถัดไป"
              >
                <ChevronRight size={14} />
              </button>
            </div>

            {monthOffset !== 0 && (
              <button
                type="button"
                onClick={() => (onSetMonthOffset ? onSetMonthOffset(0) : onChangeMonth(-monthOffset))}
                className="text-[11px] text-amber-900 bg-[var(--pastel-yellow)] hover:bg-amber-300 px-3 py-1 rounded-full font-extrabold cursor-pointer border-none shadow-xs flex items-center gap-1 transition-transform active:scale-95"
              >
                <span>✨ เดือนปัจจุบัน (ก.ย.)</span>
              </button>
            )}
          </div>

          {/* 12 Months Pill Carousel */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
            {MONTHS_SHORT.map((label, mIdx) => {
              const isSelected = activeMonth === mIdx;
              const isRealCurrentMonth = activeYear === currentRealYear && mIdx === currentRealMonth;

              return (
                <button
                  key={mIdx}
                  type="button"
                  onClick={() => {
                    const targetOffset = (activeYear - currentRealYear) * 12 + (mIdx - currentRealMonth);
                    if (onSetMonthOffset) {
                      onSetMonthOffset(targetOffset);
                    } else {
                      onChangeMonth(targetOffset - monthOffset);
                    }
                  }}
                  className={`min-w-[42px] h-9 px-2 rounded-full flex flex-col items-center justify-center text-xs font-bold transition-all cursor-pointer border-none flex-shrink-0 relative ${
                    isSelected
                      ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-md scale-105 font-extrabold ring-2 ring-amber-300"
                      : "bg-[#FAF6EE] text-[var(--muted)] border border-[#EFE5D5] hover:bg-white"
                  }`}
                >
                  <span className={isSelected ? "font-extrabold text-[var(--ink)]" : ""}>{label}</span>
                  {isRealCurrentMonth && (
                    <span className={`w-1.5 h-1.5 rounded-full absolute bottom-1 ${isSelected ? "bg-amber-800" : "bg-emerald-500"}`} />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* ======================================================== */}
        {/* VIEW 1: หมวดหมู่ (CATEGORY VIEW) */}
        {/* ======================================================== */}
        {subFilter === "category" && (
          <div className="space-y-3">
            {/* Category Dropdown & Date Range Header */}
            <div className="flex items-center justify-between text-xs pt-1 relative">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsCatDropdownOpen(!isCatDropdownOpen)}
                  className="flex items-center gap-1.5 bg-white py-1.5 px-3 rounded-full border border-[var(--line)] font-bold text-[var(--ink)] cursor-pointer shadow-xs hover:bg-[#FFFDF9]"
                >
                  <span>
                    {selectedCatFilter === "all" ? "ทุกหมวดหมู่" : selectedCatFilter}
                  </span>
                  <ChevronDown size={14} className={`transition-transform ${isCatDropdownOpen ? "rotate-180" : ""}`} />
                </button>

                {/* Dropdown Menu */}
                {isCatDropdownOpen && (
                  <div className="absolute top-9 left-0 z-30 bg-white rounded-2xl shadow-xl border border-[var(--line)] py-1.5 w-48 max-h-56 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCatFilter("all");
                        setIsCatDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-[#FAF6EE] cursor-pointer border-none ${
                        selectedCatFilter === "all" ? "text-amber-600 font-bold bg-[#FAF6EE]" : "text-[var(--ink)]"
                      }`}
                    >
                      🌟 ทุกหมวดหมู่
                    </button>
                    {sortedCats.map(([cat]) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSelectedCatFilter(cat);
                          setIsCatDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-semibold hover:bg-[#FAF6EE] cursor-pointer border-none flex items-center gap-2 ${
                          selectedCatFilter === cat ? "text-amber-600 font-bold bg-[#FAF6EE]" : "text-[var(--ink)]"
                        }`}
                      >
                        <span className="w-4 h-4 flex items-center justify-center">
                          {renderIconGlyph(getCategoryIcon(reportKind, cat), 14)}
                        </span>
                        <span className="truncate">{cat}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] text-[var(--muted)] font-medium">1 - {daysInMonth} {currentMonthName}</span>
                {onExportCsv && (
                  <button
                    onClick={onExportCsv}
                    className="w-7 h-7 rounded-full bg-white border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer shadow-xs active:scale-95"
                    title="ส่งออก CSV"
                  >
                    <Download size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* Summary Row */}
            <div className="grid grid-cols-3 gap-2 bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs text-center">
              <div>
                <div className="text-[10px] text-[var(--muted)] font-medium">รายจ่ายรวม</div>
                <div className="text-xs font-bold text-[var(--pastel-pink-dark)] mt-0.5 font-itim">
                  {totalExpense.toLocaleString()} บาท
                </div>
              </div>
              <div className="border-x border-[#F8EFE4]">
                <div className="text-[10px] text-[var(--muted)] font-medium">รายรับรวม</div>
                <div className="text-xs font-bold text-[#15803D] mt-0.5 font-itim">
                  {totalIncome.toLocaleString()} บาท
                </div>
              </div>
              <div>
                <div className="text-[10px] text-[var(--muted)] font-medium">โอนเงิน</div>
                <div className="text-xs font-bold text-[var(--ink)] mt-0.5 font-itim">
                  {totalTransfer.toLocaleString()} บาท
                </div>
              </div>
            </div>

            {/* Donut Chart Visual Card */}
            <div className="bg-white rounded-3xl p-5 border border-[var(--line)] shadow-sm space-y-4">
              <div className="relative w-56 h-56 mx-auto flex items-center justify-center">
                {/* SVG Donut Ring */}
                <svg className="w-56 h-56 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    fill="none"
                    stroke="#F3EDE3"
                    strokeWidth="16"
                  />
                  {donutSlices.map((slice, idx) => (
                    <circle
                      key={idx}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="16"
                      strokeDasharray={slice.strokeDasharray}
                      strokeDashoffset={slice.strokeDashoffset}
                      className="transition-all duration-700 ease-out"
                    />
                  ))}
                </svg>

                {/* Inner Ring Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                  <div className="text-xl font-extrabold text-[var(--ink)] font-itim">
                    {activeTotal.toLocaleString()}
                  </div>
                  <div className="text-xs text-[var(--muted)] font-itim mt-0.5">
                    บาท · {currentMonthName}
                  </div>
                </div>
              </div>

              {/* Slices Legend / Badges around Donut */}
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {donutSlices.slice(0, 6).map((slice, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedCatFilter(selectedCatFilter === slice.category ? "all" : slice.category)}
                    className="flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-semibold cursor-pointer hover:scale-105 transition-transform"
                    style={{ backgroundColor: `${slice.color}35`, color: "#4A3525" }}
                  >
                    <span className="w-4 h-4 flex items-center justify-center">
                      {renderIconGlyph(getCategoryIcon(reportKind, slice.category), 14)}
                    </span>
                    <span className="truncate max-w-[80px]">{slice.category}</span>
                    <span className="font-extrabold">{slice.percent}%</span>
                  </div>
                ))}
              </div>

              {/* Switch toggle below Donut */}
              <div className="flex justify-center pt-1">
                <div className="flex bg-[#F5EEDD] p-1 rounded-full text-xs font-semibold select-none w-64">
                  {(["expense", "income", "transfer"] as const).map(k => (
                    <button
                      key={k}
                      onClick={() => {
                        setReportKind(k);
                        setSelectedCatFilter("all");
                      }}
                      className={`flex-1 py-1.5 rounded-full transition-all text-center cursor-pointer border-none font-bold ${
                        reportKind === k ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs" : "text-[var(--muted)]"
                      }`}
                    >
                      {k === "expense" ? "รายจ่าย" : k === "income" ? "รายรับ" : "โอนเงิน"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Breakdown Table with expandable transaction details */}
            <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden">
              <div className="grid grid-cols-12 bg-[#FAF6EE] p-3 text-[11px] font-bold text-[var(--muted)] border-b border-[#F3E8D8]">
                <div className="col-span-6">หมวดหมู่ ({displayedCats.length})</div>
                <div className="col-span-3 text-center">ร้อยละ (%)</div>
                <div className="col-span-3 text-right">จำนวน (บาท)</div>
              </div>

              {displayedCats.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--muted)]">
                  ไม่มีข้อมูลในหมวดนี้ค่ะ
                </div>
              ) : (
                <div className="divide-y divide-[#F8EFE4]">
                  {displayedCats.map(([cat, info]) => {
                    const pct = activeTotal ? Math.round((info.total / activeTotal) * 100) : 0;
                    const isExpanded = expandedCat === cat;

                    return (
                      <div key={cat} className="hover:bg-[#FFFDF9] transition-colors">
                        <div
                          onClick={() => setExpandedCat(isExpanded ? null : cat)}
                          className="grid grid-cols-12 p-3 text-xs items-center cursor-pointer"
                        >
                          <div className="col-span-6 flex items-center gap-2">
                            <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                              {renderIconGlyph(getCategoryIcon(reportKind, cat), 18)}
                            </div>
                            <div className="truncate">
                              <span className="font-bold text-[var(--ink)]">{cat}</span>
                              <span className="text-[10px] text-[var(--muted)] ml-1">({info.count} รายการ)</span>
                            </div>
                          </div>
                          <div className="col-span-3 text-center font-bold text-[var(--muted)]">
                            {pct}%
                          </div>
                          <div className="col-span-3 text-right font-extrabold text-[var(--ink)] font-itim flex items-center justify-end gap-1">
                            <span>{info.total.toLocaleString()}</span>
                            {isExpanded ? <ChevronUp size={13} className="text-gray-400" /> : <ChevronDown size={13} className="text-gray-400" />}
                          </div>
                        </div>

                        {/* Expanded details list */}
                        {isExpanded && info.txs.length > 0 && (
                          <div className="bg-[#FAF6EE]/70 px-4 py-2 border-t border-[#F5EBDD] space-y-1.5">
                            <div className="text-[10px] font-bold text-[var(--muted)] mb-1">
                              รายการทั้งหมดในหมวด {cat}:
                            </div>
                            {info.txs.map(t => (
                              <div key={t.id} className="flex items-center justify-between text-xs py-1 border-b border-dashed border-[#EEDFCB] last:border-none">
                                <div className="truncate pr-2">
                                  <span className="font-semibold text-[var(--ink)]">{t.note || cat}</span>
                                  <span className="text-[10px] text-[var(--muted)] ml-1.5">{t.date}</span>
                                </div>
                                <div className="font-bold font-itim text-[var(--ink)] flex-shrink-0">
                                  ฿{Number(t.amount).toLocaleString()}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: เดือน (MONTHLY TREND & COMPARISON VIEW) */}
        {/* ======================================================== */}
        {subFilter === "month" && (
          <div className="space-y-3">
            {/* Visual Bar Chart Card */}
            <div className="bg-white rounded-3xl p-4 border border-[var(--line)] shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[var(--ink)] font-itim m-0">แนวโน้มรายรับ-รายจ่าย 6 เดือน</h3>
                  <p className="text-[10px] text-[var(--muted)]">เปรียบเทียบการเงินย้อนหลัง</p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-bold">
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                    <span className="text-[var(--muted)]">รายรับ</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FB7185]" />
                    <span className="text-[var(--muted)]">รายจ่าย</span>
                  </div>
                </div>
              </div>

              {/* Bar Chart Visual */}
              <div className="h-44 pt-4 flex items-end justify-between gap-2 border-b border-[#F0E6D8] pb-2">
                {monthlyTrendData.map((m, idx) => {
                  const incH = Math.max(6, Math.round((m.income / maxMonthValue) * 100));
                  const expH = Math.max(6, Math.round((m.expense / maxMonthValue) * 100));
                  const isCurrent = m.offset === monthOffset;

                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div className="w-full flex items-end justify-center gap-1 h-32">
                        {/* Income Bar */}
                        <div
                          style={{ height: `${incH}%` }}
                          className={`w-3 rounded-t-md transition-all ${
                            isCurrent ? "bg-[#10B981] shadow-xs" : "bg-[#A7F3D0]"
                          }`}
                          title={`รายรับ: ฿${m.income.toLocaleString()}`}
                        />
                        {/* Expense Bar */}
                        <div
                          style={{ height: `${expH}%` }}
                          className={`w-3 rounded-t-md transition-all ${
                            isCurrent ? "bg-[#F43F5E] shadow-xs" : "bg-[#FDA4AF]"
                          }`}
                          title={`รายจ่าย: ฿${m.expense.toLocaleString()}`}
                        />
                      </div>
                      <span className={`text-[10px] font-bold truncate max-w-full ${
                        isCurrent ? "text-amber-700 font-extrabold" : "text-[var(--muted)]"
                      }`}>
                        {m.label.split(" ")[0]}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Quick Monthly Stats */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-center">
                <div className="bg-[#FAF6EE] p-2.5 rounded-2xl border border-[#EDE2D2]">
                  <div className="text-[10px] text-[var(--muted)]">เฉลี่ยรายจ่ายต่อเดือน</div>
                  <div className="text-sm font-bold text-[#BE123C] font-itim mt-0.5">
                    ฿{Math.round(monthlyTrendData.reduce((s, m) => s + m.expense, 0) / monthlyTrendData.length).toLocaleString()}
                  </div>
                </div>
                <div className="bg-[#FAF6EE] p-2.5 rounded-2xl border border-[#EDE2D2]">
                  <div className="text-[10px] text-[var(--muted)]">เฉลี่ยเงินออมต่อเดือน</div>
                  <div className="text-sm font-bold text-[#047857] font-itim mt-0.5">
                    ฿{Math.round(monthlyTrendData.reduce((s, m) => s + m.net, 0) / monthlyTrendData.length).toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* Month-by-Month Detailed Table */}
            <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden">
              <div className="grid grid-cols-12 bg-[#FAF6EE] p-3 text-[11px] font-bold text-[var(--muted)] border-b border-[#F3E8D8]">
                <div className="col-span-3">เดือน</div>
                <div className="col-span-3 text-right">รายรับ</div>
                <div className="col-span-3 text-right">รายจ่าย</div>
                <div className="col-span-3 text-right">คงเหลือสุทธิ</div>
              </div>

              <div className="divide-y divide-[#F8EFE4]">
                {monthlyTrendData.slice().reverse().map(m => {
                  const isCurrent = m.offset === monthOffset;

                  return (
                    <div
                      key={m.offset}
                      onClick={() => (onSetMonthOffset ? onSetMonthOffset(m.offset) : onChangeMonth(m.offset - monthOffset))}
                      className={`grid grid-cols-12 p-3 text-xs items-center cursor-pointer transition-colors ${
                        isCurrent ? "bg-[#FEFCE8]" : "hover:bg-[#FFFDF9]"
                      }`}
                    >
                      <div className="col-span-3 font-bold text-[var(--ink)] flex items-center gap-1">
                        <span>{m.label}</span>
                        {isCurrent && <span className="text-[9px] bg-amber-200 text-amber-900 px-1 rounded-sm">ปัจจุบัน</span>}
                      </div>
                      <div className="col-span-3 text-right font-medium text-[#10B981] font-itim">
                        {m.income.toLocaleString()}
                      </div>
                      <div className="col-span-3 text-right font-medium text-[#F43F5E] font-itim">
                        {m.expense.toLocaleString()}
                      </div>
                      <div className={`col-span-3 text-right font-extrabold font-itim ${
                        m.net >= 0 ? "text-[#047857]" : "text-[#BE123C]"
                      }`}>
                        {m.net >= 0 ? "+" : ""}{m.net.toLocaleString()}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 3: เปรียบเทียบ (COMPARE VIEW) */}
        {/* ======================================================== */}
        {subFilter === "compare" && (
          <div className="space-y-3">
            {/* Compare Selector Bar */}
            <div className="bg-white rounded-3xl p-3 border border-[var(--line)] shadow-xs flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--ink)]">เปรียบเทียบกับ:</span>
              <select
                value={compareOffsetB}
                onChange={e => setCompareOffsetB(Number(e.target.value))}
                className="bg-[#FAF6EE] px-3 py-1.5 rounded-xl border border-[#EDE2D2] font-bold text-[var(--ink)] focus:outline-none cursor-pointer"
              >
                <option value={-1}>เดือนก่อนหน้า (-1 เดือน)</option>
                <option value={-2}>2 เดือนก่อนหน้า (-2 เดือน)</option>
                <option value={-3}>3 เดือนก่อนหน้า (-3 เดือน)</option>
                <option value={-6}>6 เดือนก่อนหน้า (-6 เดือน)</option>
                <option value={-12}>ช่วงเวลาเดียวกันปีที่แล้ว (-1 ปี)</option>
              </select>
            </div>

            {/* Metric Comparison Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Expense Compare Card */}
              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--muted)]">
                  <span>รายจ่ายทั้งหมด</span>
                  {compareData.diffExp > 0 ? (
                    <span className="text-[#BE123C] flex items-center gap-0.5 bg-red-50 px-1.5 py-0.5 rounded-md">
                      <TrendingUp size={12} /> +{compareData.diffExpPct}%
                    </span>
                  ) : (
                    <span className="text-[#047857] flex items-center gap-0.5 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                      <TrendingDown size={12} /> {compareData.diffExpPct}%
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-[var(--ink)] font-itim">
                  ฿{compareData.expA.toLocaleString()}
                </div>
                <div className="text-[10px] text-[var(--muted)]">
                  เทียบกับ {compareData.labelB}: ฿{compareData.expB.toLocaleString()}
                  <span className={`ml-1 font-bold ${compareData.diffExp > 0 ? "text-[#BE123C]" : "text-[#047857]"}`}>
                    ({compareData.diffExp >= 0 ? "+" : ""}{compareData.diffExp.toLocaleString()} บ.)
                  </span>
                </div>
              </div>

              {/* Income Compare Card */}
              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--muted)]">
                  <span>รายรับทั้งหมด</span>
                  {compareData.diffInc >= 0 ? (
                    <span className="text-[#047857] flex items-center gap-0.5 bg-emerald-50 px-1.5 py-0.5 rounded-md">
                      <TrendingUp size={12} /> +{compareData.diffIncPct}%
                    </span>
                  ) : (
                    <span className="text-[#BE123C] flex items-center gap-0.5 bg-red-50 px-1.5 py-0.5 rounded-md">
                      <TrendingDown size={12} /> {compareData.diffIncPct}%
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-[var(--ink)] font-itim">
                  ฿{compareData.incA.toLocaleString()}
                </div>
                <div className="text-[10px] text-[var(--muted)]">
                  เทียบกับ {compareData.labelB}: ฿{compareData.incB.toLocaleString()}
                  <span className={`ml-1 font-bold ${compareData.diffInc >= 0 ? "text-[#047857]" : "text-[#BE123C]"}`}>
                    ({compareData.diffInc >= 0 ? "+" : ""}{compareData.diffInc.toLocaleString()} บ.)
                  </span>
                </div>
              </div>
            </div>

            {/* Category Shift Comparison Table */}
            <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden">
              <div className="p-3 bg-[#FAF6EE] border-b border-[#F3E8D8] flex items-center justify-between">
                <h4 className="text-xs font-bold text-[var(--ink)] font-itim m-0">
                  การเปลี่ยนแปลงแยกตามหมวดหมู่
                </h4>
                <span className="text-[10px] text-[var(--muted)]">
                  {compareData.labelA.split(" ")[0]} vs {compareData.labelB.split(" ")[0]}
                </span>
              </div>

              <div className="divide-y divide-[#F8EFE4]">
                {compareData.catComparison.map(item => (
                  <div key={item.category} className="p-3 text-xs flex items-center justify-between hover:bg-[#FFFDF9]">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 flex items-center justify-center flex-shrink-0">
                        {renderIconGlyph(getCategoryIcon("expense", item.category), 18)}
                      </div>
                      <div className="truncate">
                        <div className="font-bold text-[var(--ink)]">{item.category}</div>
                        <div className="text-[10px] text-[var(--muted)]">
                          ฿{item.amtA.toLocaleString()} vs ฿{item.amtB.toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="text-right flex-shrink-0">
                      <div className={`font-bold font-itim ${
                        item.diff > 0 ? "text-[#BE123C]" : item.diff < 0 ? "text-[#047857]" : "text-gray-400"
                      }`}>
                        {item.diff > 0 ? `+฿${item.diff.toLocaleString()}` : item.diff < 0 ? `-฿${Math.abs(item.diff).toLocaleString()}` : "0"}
                      </div>
                      <div className={`text-[10px] font-semibold ${
                        item.diff > 0 ? "text-[#BE123C]" : item.diff < 0 ? "text-[#047857]" : "text-gray-400"
                      }`}>
                        {item.diff > 0 ? `เพิ่มขึ้น ${item.pct}%` : item.diff < 0 ? `ลดลง ${Math.abs(item.pct)}%` : "เท่าเดิม"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 4: แท็กติดตาม (TAGS TRACKING VIEW) */}
        {/* ======================================================== */}
        {subFilter === "tags" && (
          <div className="space-y-3">
            {/* Tag Selection Chips */}
            <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[var(--ink)] flex items-center gap-1">
                  <Hash size={14} className="text-pink-500" />
                  <span>เลือกแท็กที่ต้องการติดตาม</span>
                </span>
                <span className="text-[10px] text-[var(--muted)]">
                  {tagsData.length} แท็ก
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedTag("all")}
                  className={`py-1 px-3 rounded-full text-xs font-bold transition-all border-none cursor-pointer ${
                    selectedTag === "all"
                      ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs font-extrabold"
                      : "bg-[#FAF6EE] text-[var(--muted)] hover:bg-[#F3E8D8]"
                  }`}
                >
                  ทั้งหมด ({monthTx.length})
                </button>
                {tagsData.map(([tag, info]) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`py-1 px-3 rounded-full text-xs font-bold transition-all border-none cursor-pointer ${
                      selectedTag === tag
                        ? "bg-gradient-to-r from-pink-200 to-yellow-200 text-[#4A3525] shadow-xs font-extrabold"
                        : "bg-[#FAF6EE] text-[var(--ink)] hover:bg-[#F3E8D8]"
                    }`}
                  >
                    {tag} ({info.count})
                  </button>
                ))}
              </div>

              <p className="text-[10px] text-[var(--muted)] leading-relaxed m-0 pt-1">
                💡 เคล็ดลับ: พิมพ์เครื่องหมาย <span className="font-bold text-pink-600">#แฮชแท็ก</span> ในช่องโน้ต/หมายเหตุ เช่น #กินเลี้ยง #ช้อปปิ้ง เพื่อจัดกลุ่มค่าใช้จ่ายอัตโนมัติได้ค่ะ
              </p>
            </div>

            {/* Tagged Transactions List */}
            <div className="bg-white rounded-3xl border border-[var(--line)] shadow-sm overflow-hidden">
              <div className="p-3 bg-[#FAF6EE] border-b border-[#F3E8D8] flex items-center justify-between">
                <h4 className="text-xs font-bold text-[var(--ink)] font-itim m-0">
                  รายการ {selectedTag === "all" ? "ทั้งหมดในเดือนนี้" : selectedTag}
                </h4>
                <span className="text-xs font-extrabold text-[var(--pastel-pink-dark)] font-itim">
                  รวม ฿{selectedTagTxs.reduce((s, t) => s + Number(t.amount), 0).toLocaleString()}
                </span>
              </div>

              {selectedTagTxs.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--muted)]">
                  ไม่มีรายการในแท็กนี้ค่ะ
                </div>
              ) : (
                <div className="divide-y divide-[#F8EFE4]">
                  {selectedTagTxs.map(t => (
                    <div key={t.id} className="p-3 text-xs flex items-center justify-between hover:bg-[#FFFDF9]">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-xl bg-[#FAF6EE] border border-[#F0E6D8] flex items-center justify-center flex-shrink-0">
                          {renderIconGlyph(getCategoryIcon(t.kind, t.category || "อื่นๆ"), 18)}
                        </div>
                        <div className="truncate">
                          <div className="font-bold text-[var(--ink)]">{t.note || t.category || "บันทึกทั่วไป"}</div>
                          <div className="text-[10px] text-[var(--muted)] flex items-center gap-1.5 mt-0.5">
                            <span>{t.date}</span>
                            <span>·</span>
                            <span className="text-amber-700 font-medium">{t.category}</span>
                          </div>
                        </div>
                      </div>

                      <div className={`font-extrabold font-itim ${
                        t.kind === "expense" ? "text-[var(--pastel-pink-dark)]" : "text-[#10B981]"
                      }`}>
                        {t.kind === "expense" ? "-" : "+"}฿{Number(t.amount).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 5: ประมาณการ (FORECAST & PROJECTION VIEW) */}
        {/* ======================================================== */}
        {subFilter === "forecast" && (
          <div className="space-y-3">
            {/* Forecast Progress Card */}
            <div className="bg-gradient-to-br from-[#FFF9E6] to-[#FFF0F4] rounded-3xl p-4 border border-[#FDE047]/60 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🔮</span>
                  <div>
                    <h3 className="text-sm font-bold text-[#4A3525] font-itim m-0">ประมาณการสิ้นเดือน {currentMonthName}</h3>
                    <p className="text-[10px] text-[var(--muted)]">วิเคราะห์จากความเร็วการใช้จ่ายปัจจุบัน</p>
                  </div>
                </div>
                <span className="text-xs font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  ผ่านไป {forecastData.progressPercent}%
                </span>
              </div>

              {/* Progress Bar of the Month */}
              <div className="w-full bg-white/80 rounded-full h-2.5 overflow-hidden border border-[#F3E8D8]">
                <div
                  style={{ width: `${forecastData.progressPercent}%` }}
                  className="bg-gradient-to-r from-[#FED766] to-[#FF99AF] h-full rounded-full transition-all duration-500"
                />
              </div>

              <div className="flex justify-between text-[10px] text-[var(--muted)] font-semibold">
                <span>ผ่านมาแล้ว {forecastData.daysPassed} วัน</span>
                <span>เหลืออีก {forecastData.daysLeft} วัน</span>
              </div>
            </div>

            {/* Projection Metric Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1">
                <span className="text-[10px] font-bold text-[var(--muted)]">เฉลี่ยที่ใช้จริงต่อวัน</span>
                <div className="text-base font-extrabold text-[#BE123C] font-itim">
                  ฿{Math.round(forecastData.avgDailyExpense).toLocaleString()}
                </div>
                <div className="text-[9.5px] text-[var(--muted)]">ต่อวัน (รวม {forecastData.daysPassed} วัน)</div>
              </div>

              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1">
                <span className="text-[10px] font-bold text-[var(--muted)]">งบที่ใช้ได้ต่อวันที่เหลือ</span>
                <div className="text-base font-extrabold text-[#047857] font-itim">
                  ฿{Math.round(forecastData.safeDailyAllowance).toLocaleString()}
                </div>
                <div className="text-[9.5px] text-[var(--muted)]">เพื่อให้มีเงินเหลือเก็บ</div>
              </div>

              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1">
                <span className="text-[10px] font-bold text-[var(--muted)]">คาดการณ์ยอดจ่ายสิ้นเดือน</span>
                <div className="text-base font-extrabold text-[#4A3525] font-itim">
                  ฿{Math.round(forecastData.projectedExpense).toLocaleString()}
                </div>
                <div className="text-[9.5px] text-[var(--muted)]">หากใช้จ่ายด้วยอัตรานี้</div>
              </div>

              <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs space-y-1">
                <span className="text-[10px] font-bold text-[var(--muted)]">คาดการณ์เงินคงเหลือสิ้นเดือน</span>
                <div className={`text-base font-extrabold font-itim ${
                  forecastData.projectedNet >= 0 ? "text-[#047857]" : "text-[#BE123C]"
                }`}>
                  {forecastData.projectedNet >= 0 ? "+" : ""}฿{Math.round(forecastData.projectedNet).toLocaleString()}
                </div>
                <div className="text-[9.5px] text-[var(--muted)]">
                  {forecastData.projectedNet >= 0 ? "🎉 เงินเหลือเก็บ" : "⚠️ รายจ่ายอาจเกินรับ"}
                </div>
              </div>
            </div>

            {/* Smart Advice Box */}
            <div className="bg-[#FAF6EE] rounded-3xl p-4 border border-[#EDE2D2] flex items-start gap-3 text-xs leading-relaxed text-[var(--ink)]">
              <span className="text-2xl flex-shrink-0">💡</span>
              <div>
                <span className="font-bold text-[#5C4033]">คำแนะนำการเงิน: </span>
                {forecastData.projectedNet >= 0 ? (
                  <span>
                    ยอดเยี่ยมมากค่ะ! ด้วยอัตราการใช้จ่ายนี้ ปลายเดือนคุณจะมีเงินออมประมาณ{" "}
                    <strong className="text-[#047857]">฿{Math.round(forecastData.projectedNet).toLocaleString()}</strong>{" "}
                    สามารถใช้จ่ายวันละไม่เกิน{" "}
                    <strong className="text-[#047857]">฿{Math.round(forecastData.safeDailyAllowance).toLocaleString()}</strong>{" "}
                    ในช่วง {forecastData.daysLeft} วันที่เหลือค่ะ
                  </span>
                ) : (
                  <span>
                    สัญญาณเตือนค่ะ! หากใช้จ่ายเท่านี้จนถึงสิ้นเดือน รายจ่ายอาจจะสูงกว่ารายรับประมาณ{" "}
                    <strong className="text-[#BE123C]">฿{Math.round(Math.abs(forecastData.projectedNet)).toLocaleString()}</strong>{" "}
                    แนะนำลดค่าใช้จ่ายในหมวดที่ฟุ่มเฟือยลง เพื่อรักษาสมดุลนะคะ
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
