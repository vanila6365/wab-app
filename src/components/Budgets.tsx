import React, { useState } from "react";
import { BudgetPlan, Transaction } from "../types";
import { Plus, MoreVertical, ChevronDown, ChevronUp, AlertCircle, Info, Sparkles, Trash2 } from "lucide-react";
import { getTodayDateString } from "../utils/date";
import { renderIconGlyph } from "../utils/renderIcon";

interface BudgetsProps {
  budgets: BudgetPlan[];
  transactions: Transaction[];
  onSaveBudget: (budget: BudgetPlan) => void;
  onDeleteBudget: (id: string) => void;
  getCategoryIcon: (kind: string, catName: string) => string;
  showToast: (msg: string) => void;
}

export default function Budgets({
  budgets,
  transactions,
  onSaveBudget,
  onDeleteBudget,
  getCategoryIcon,
  showToast
}: BudgetsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(budgets[0]?.id || null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingBudget, setEditingBudget] = useState<BudgetPlan | null>(null);

  // Form states
  const [title, setTitle] = useState<string>("");
  const [period, setPeriod] = useState<"monthly" | "weekly">("monthly");
  const [totalBudget, setTotalBudget] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Unique categories from transactions
  const availableCategories = Array.from(
    new Set(transactions.filter(t => t.kind === "expense" && t.category).map(t => t.category!))
  );
  if (!availableCategories.includes("ค่าอาหาร")) availableCategories.unshift("ค่าอาหาร");
  if (!availableCategories.includes("ค่าเดินทาง")) availableCategories.push("ค่าเดินทาง");
  if (!availableCategories.includes("การศึกษา")) availableCategories.push("การศึกษา");

  const openAddForm = () => {
    setEditingBudget(null);
    setTitle("");
    setPeriod("monthly");
    setTotalBudget("20000");
    setSelectedCategories(["ค่าอาหาร", "การศึกษา"]);
    setIsFormOpen(true);
  };

  const openEditForm = (b: BudgetPlan) => {
    setEditingBudget(b);
    setTitle(b.title);
    setPeriod(b.period);
    setTotalBudget(b.totalBudget.toString());
    setSelectedCategories(b.categories);
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const tot = parseFloat(totalBudget) || 0;
    if (!title.trim() || tot <= 0) {
      showToast("กรุณากรอกชื่องบประมาณและยอดเงินด้วยนะคะ 🌸");
      return;
    }

    const today = getTodayDateString();
    const newBudget: BudgetPlan = {
      id: editingBudget ? editingBudget.id : `bgt-${Date.now()}`,
      title: title.trim(),
      period,
      totalBudget: tot,
      spent: 0,
      categories: selectedCategories.length > 0 ? selectedCategories : ["ค่าอาหาร"],
      startDate: today,
      endDate: "31 ส.ค. 69",
      createdAt: editingBudget ? editingBudget.createdAt : Date.now()
    };

    onSaveBudget(newBudget);
    setIsFormOpen(false);
    showToast(editingBudget ? "อัปเดตงบประมาณแล้วค่ะ ✨" : "สร้างงบประมาณใหม่สำเร็จค่ะ 🎉");
  };

  return (
    <div className="w-full px-4 pt-3 pb-24 space-y-4">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="text-2xl">🐸</span>
          <h2 className="text-xl font-bold text-[var(--ink)] font-itim m-0">งบประมาณ</h2>
        </div>

        <button
          onClick={openAddForm}
          className="w-9 h-9 rounded-full bg-[var(--pastel-yellow)] hover:opacity-90 active:scale-95 text-[var(--ink)] flex items-center justify-center shadow-sm cursor-pointer border-none font-bold"
          title="สร้างงบประมาณใหม่"
        >
          <Plus size={20} />
        </button>
      </div>

      {budgets.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[var(--line)] shadow-sm">
          <div className="text-4xl mb-2">🐸</div>
          <p className="font-bold text-sm text-[var(--ink)]">ยังไม่มีแผนงบประมาณค่ะ</p>
          <p className="text-xs text-[var(--muted)] mt-1">กดปุ่ม + ด้านบนเพื่อเริ่มวางแผนคุมรายจ่ายอย่างมีวินัยกันนะคะ</p>
        </div>
      ) : (
        budgets.map(b => {
          const isExpanded = expandedId === b.id;

          // Compute actual spending in this budget's categories
          const actualSpent = transactions
            .filter(t => t.kind === "expense" && (!b.categories.length || b.categories.includes(t.category || "")))
            .reduce((sum, t) => sum + Number(t.amount), 0);

          const remaining = Math.max(0, b.totalBudget - actualSpent);
          const percent = Math.min(100, Math.round((actualSpent / (b.totalBudget || 1)) * 100));

          // Remaining days in month estimate
          const daysLeft = 18;
          const dailyAllowance = Math.round(remaining / daysLeft);

          return (
            <div
              key={b.id}
              className="bg-white rounded-3xl p-5 border border-[var(--line)] shadow-sm transition-all overflow-hidden"
            >
              {/* Header */}
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : b.id)}
              >
                <div>
                  <h3 className="text-base font-bold text-[var(--ink)] font-itim m-0">{b.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[11px] text-[var(--muted)]">ใช้ไปแล้ว</span>
                    <span className="text-[10px] font-semibold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full">
                      {b.period === "monthly" ? "รายเดือน" : "รายสัปดาห์"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditForm(b);
                    }}
                    className="p-1.5 text-[var(--muted)] hover:text-[var(--ink)] bg-transparent border-none rounded-full cursor-pointer"
                  >
                    <MoreVertical size={16} />
                  </button>
                  <div className="w-7 h-7 rounded-full bg-[#FAF5EC] flex items-center justify-center text-[var(--muted)]">
                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>
              </div>

              {/* Collapsed / Expanded Content */}
              <div className="mt-3">
                <div className="text-xl font-bold text-[var(--pastel-pink-dark)] font-itim">
                  {actualSpent.toLocaleString()} บาท
                </div>
                <div className="text-xs text-[var(--muted)] mt-0.5">
                  จาก {b.totalBudget.toLocaleString()} บาท · คงเหลือ {remaining.toLocaleString()} บาท
                </div>

                {/* Progress bar */}
                <div className="mt-3">
                  <div className="flex justify-between text-[11px] font-semibold text-[var(--muted)] mb-1">
                    <span>{b.startDate} - {b.endDate}</span>
                    <span className="text-[var(--ink)] font-bold">{percent}%</span>
                  </div>
                  <div className="w-full h-3 bg-[#FEF3C7] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[var(--pastel-purple)] rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Subcategories & Daily recommendation (matching IMG_2180) */}
              {isExpanded && (
                <div className="mt-4 pt-3 border-t border-[#F8EFE4] space-y-3 animate-fade-in">
                  {/* Category badges */}
                  <div className="flex flex-wrap gap-2">
                    {b.categories.map(cat => {
                      const catSpent = transactions
                        .filter(t => t.kind === "expense" && t.category === cat)
                        .reduce((sum, t) => sum + Number(t.amount), 0);

                      return (
                        <div
                          key={cat}
                          className="flex items-center gap-1.5 bg-[#FAF6EE] py-1.5 px-3 rounded-2xl border border-[#EDE2D2] text-xs"
                        >
                          <span className="w-4 h-4 flex items-center justify-center">
                            {renderIconGlyph(getCategoryIcon("expense", cat), 14)}
                          </span>
                          <span className="font-semibold text-[var(--ink)]">{cat}</span>
                          <span className="text-[11px] text-[var(--muted)] ml-1">{catSpent.toLocaleString()}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Info Box */}
                  <div className="flex items-start gap-2 bg-[#FFFDF9] p-3 rounded-2xl border border-[#F3E8D8] text-[11px] text-[var(--ink)] leading-relaxed">
                    <Info size={16} className="text-[#3B82F6] flex-shrink-0 mt-0.5" />
                    <div>
                      <span>ใช้ได้อีก </span>
                      <span className="font-bold text-[#15803D]">{dailyAllowance.toLocaleString()} บาท ต่อวัน</span>
                      <span> (เหลือ {daysLeft} วัน) คำนวณจากหมวดหมู่ที่ระบุในงบนี้</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Add / Edit Budget Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-[var(--line)] animate-scale-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-[var(--ink)] font-itim mb-3 flex items-center gap-2">
              <span>{editingBudget ? "✏️ แก้ไขงบประมาณ" : "➕ สร้างงบประมาณใหม่"}</span>
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ชื่องบประมาณ</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น ค่าใช้จ่ายประจำเดือน, งบเที่ยว"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">งบประมาณ (บาท)</label>
                  <input
                    type="number"
                    required
                    placeholder="20000"
                    value={totalBudget}
                    onChange={e => setTotalBudget(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">รอบระยะเวลา</label>
                  <select
                    value={period}
                    onChange={e => setPeriod(e.target.value as any)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] focus:outline-none"
                  >
                    <option value="monthly">รายเดือน</option>
                    <option value="weekly">รายสัปดาห์</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">หมวดหมู่ที่คุมงบ (เลือกได้หลายข้อ)</label>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)]">
                  {availableCategories.map(cat => {
                    const isSelected = selectedCategories.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedCategories(selectedCategories.filter(c => c !== cat));
                          } else {
                            setSelectedCategories([...selectedCategories, cat]);
                          }
                        }}
                        className={`py-1 px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer border-none transition-all flex items-center gap-1 ${
                          isSelected
                            ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs"
                            : "bg-white text-[var(--muted)] border border-[#E7DFD3]"
                        }`}
                      >
                        {renderIconGlyph(getCategoryIcon("expense", cat), 14)} {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-semibold cursor-pointer border-none"
                >
                  ยกเลิก
                </button>
                {editingBudget && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("ต้องการลบงบประมาณนี้ใช่ไหมคะ?")) {
                        onDeleteBudget(editingBudget.id);
                        setIsFormOpen(false);
                      }
                    }}
                    className="p-2.5 bg-red-50 text-red-600 rounded-xl font-semibold cursor-pointer border border-red-200"
                    title="ลบงบประมาณ"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[var(--pastel-yellow)] hover:bg-[#FDD043] rounded-xl text-[var(--ink)] font-bold cursor-pointer border-none shadow-sm"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
