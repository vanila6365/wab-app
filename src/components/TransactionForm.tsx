import React, { useState, useEffect, useRef } from "react";
import { Transaction, Account } from "../types";
import { CATEGORY_RULES, NATURE_LABEL } from "../constants";
import { X, Star, FileText, Camera, Check, Trash2, Mic, Sparkles, Search, Plus, Edit2, Calendar, Tag, Image as ImageIcon } from "lucide-react";
import { getTodayDateString, getNowTimeString } from "../utils/date";
import { renderIconGlyph } from "../utils/renderIcon";

interface TransactionFormProps {
  isOpen: boolean;
  onClose: () => void;
  editingId: string | null;
  transactions: Transaction[];
  accounts: Account[];
  categories: any;
  getCategoryIcon: (kind: string, catName: string) => string;
  onSave: (tx: Partial<Transaction>) => void;
  onDelete: (id: string) => void;
  showToast: (msg: string) => void;
  onOpenIconPicker: (target: any) => void;
  onOpenScanner?: () => void;
}

const CUTE_DEFAULT_EXPENSES = [
  { name: "อาหาร", icon: "🍚" },
  { name: "กาแฟ", icon: "☕" },
  { name: "เครื่องดื่ม", icon: "🍹" },
  { name: "ค่าเดินทาง", icon: "🚌" },
  { name: "แท็กซี่", icon: "🚕" },
  { name: "ช้อปออนไลน์", icon: "🛍️" },
  { name: "น้ำมันรถ", icon: "⛽" },
  { name: "ค่าจอดรถ", icon: "🚧" },
  { name: "สังสรรค์", icon: "🍻" },
  { name: "ดูหนัง", icon: "🍿" },
  { name: "ค่าเช่า", icon: "🏠" },
  { name: "ค่าน้ำไฟ", icon: "🧾" },
  { name: "ค่าโทรศัพท์", icon: "📱" },
  { name: "ผ่อนรถ", icon: "🚗" },
  { name: "เงินออม", icon: "🐷" },
  { name: "ซื้อเกม", icon: "🎮" },
  { name: "กีฬา", icon: "⚽" },
  { name: "ของขวัญ", icon: "🎁" },
  { name: "สวยงาม", icon: "💅" },
  { name: "การศึกษา", icon: "🎒" }
];

const CUTE_DEFAULT_INCOMES = [
  { name: "เงินเดือน", icon: "💵" },
  { name: "โบนัส", icon: "🎁" },
  { name: "ขายของ", icon: "🛍️" },
  { name: "ค่าจ้างพิเศษ", icon: "💼" },
  { name: "เงินปันผล", icon: "📈" },
  { name: "ถูกหวย/รางวัล", icon: "🧧" },
  { name: "ดอกเบี้ย", icon: "🏦" },
  { name: "เงินคืน", icon: "💰" }
];

const PASTEL_PALETTE = [
  { bg: "bg-[#FFE4EC]", border: "border-[#FBCFE8]", badge: "bg-[#FFF0F4]", text: "text-[#BE123C]", activeBorder: "border-[#F43F5E]" }, // pastel pink
  { bg: "bg-[#D1FAE5]", border: "border-[#A7F3D0]", badge: "bg-[#ECFDF5]", text: "text-[#047857]", activeBorder: "border-[#10B981]" }, // pastel mint green
  { bg: "bg-[#E0F2FE]", border: "border-[#BAE6FD]", badge: "bg-[#F0F9FF]", text: "text-[#0369A1]", activeBorder: "border-[#0EA5E9]" }, // pastel sky blue
  { bg: "bg-[#FEF9C3]", border: "border-[#FDE047]", badge: "bg-[#FEFCE8]", text: "text-[#854D0E]", activeBorder: "border-[#EAB308]" }, // pastel yellow
  { bg: "bg-[#EDE9FE]", border: "border-[#DDD6FE]", badge: "bg-[#F5F3FF]", text: "text-[#6D28D9]", activeBorder: "border-[#8B5CF6]" }, // pastel lavender
  { bg: "bg-[#FFEDD5]", border: "border-[#FED7AA]", badge: "bg-[#FFF7ED]", text: "text-[#C2410C]", activeBorder: "border-[#F97316]" }  // pastel peach
];

export default function TransactionForm({
  isOpen,
  onClose,
  editingId,
  transactions,
  accounts,
  categories,
  getCategoryIcon,
  onSave,
  onDelete,
  showToast,
  onOpenIconPicker,
  onOpenScanner
}: TransactionFormProps) {
  const [kind, setKind] = useState<"expense" | "income" | "transfer">("expense");
  const [nature, setNature] = useState<string>("variable");
  const [amount, setAmount] = useState<string>("");
  const [calcExpr, setCalcExpr] = useState<string>("");
  const [date, setDate] = useState<string>(getTodayDateString());
  const [time, setTime] = useState<string>(getNowTimeString());
  const [note, setNote] = useState<string>("");
  const [ref, setRef] = useState<string>("");
  const [accountId, setAccountId] = useState<string>("");
  const [fromAccountId, setFromAccountId] = useState<string>("");
  const [toAccountId, setToAccountId] = useState<string>("");
  const [category, setCategory] = useState<string>("อาหาร");
  const [customCategory, setCustomCategory] = useState<string>("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [favorite, setFavorite] = useState<boolean>(false);

  // Search category state
  const [searchCat, setSearchCat] = useState<string>("");
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [isCustomCatInput, setIsCustomCatInput] = useState<boolean>(false);

  // Initialize
  useEffect(() => {
    if (!isOpen) return;

    if (editingId) {
      const tx = transactions.find(t => t.id === editingId);
      if (tx) {
        setKind(tx.kind);
        setAmount(tx.amount.toString());
        setCalcExpr(tx.amount.toString());
        setDate(tx.date);
        setTime(tx.time || "");
        setNote(tx.note || "");
        setRef(tx.ref || "");
        setPhoto(tx.photo || null);
        setFavorite(!!tx.favorite);
        setCategory(tx.category || "อาหาร");
        setAccountId(tx.accountId || (accounts[0]?.id || ""));
        setFromAccountId(tx.fromAccountId || (accounts[0]?.id || ""));
        setToAccountId(tx.toAccountId || (accounts[1]?.id || accounts[0]?.id || ""));
      }
    } else {
      setKind("expense");
      setAmount("");
      setCalcExpr("");
      setDate(getTodayDateString());
      setTime(getNowTimeString());
      setNote("");
      setRef("");
      setPhoto(null);
      setFavorite(false);
      setCategory("อาหาร");
      if (accounts.length > 0) {
        setAccountId(accounts[0].id);
        setFromAccountId(accounts[0].id);
        setToAccountId(accounts[1]?.id || accounts[0].id);
      }
    }
  }, [isOpen, editingId, transactions, accounts]);

  if (!isOpen) return null;

  // Selected Account details
  const currentAccount = accounts.find(a => a.id === (kind === "transfer" ? fromAccountId : accountId)) || accounts[0];

  // Category list based on kind
  const activeCatList = kind === "expense" ? CUTE_DEFAULT_EXPENSES : CUTE_DEFAULT_INCOMES;
  const filteredCats = activeCatList.filter(c => c.name.toLowerCase().includes(searchCat.toLowerCase()));

  // Safe Calculator Evaluator
  const evaluateMath = (expr: string): string => {
    if (!expr) return "";
    try {
      const sanitized = expr.replace(/×/g, "*").replace(/÷/g, "/");
      if (!/^[0-9+\-*/.() ]+$/.test(sanitized)) return "";
      const fn = new Function(`return (${sanitized})`);
      const res = fn();
      if (typeof res === "number" && !isNaN(res) && isFinite(res)) {
        return Math.round(res * 100) / 100 + "";
      }
      return "";
    } catch {
      return "";
    }
  };

  // Handle keypad presses (matching IMG_2183)
  const handleKeyPress = (val: string) => {
    if (val === "C") {
      setCalcExpr("");
      setAmount("");
      return;
    }

    if (val === "⌫") {
      const next = calcExpr.slice(0, -1);
      setCalcExpr(next);
      setAmount(next);
      return;
    }

    if (val === "=") {
      const res = evaluateMath(calcExpr);
      if (res) {
        setCalcExpr(res);
        setAmount(res);
      }
      return;
    }

    // Numbers or operators (+, -, ×, ÷, .)
    const nextExpr = calcExpr + val;
    setCalcExpr(nextExpr);
    // If it's pure number, update amount immediately
    if (!isNaN(Number(nextExpr))) {
      setAmount(nextExpr);
    }
  };

  const handleSave = () => {
    const finalAmount = parseFloat(evaluateMath(calcExpr) || amount) || 0;
    if (finalAmount <= 0) {
      showToast("กรุณากรอกจำนวนเงินด้วยนะคะ 🌸");
      return;
    }

    const txData: Partial<Transaction> = {
      id: editingId || `tx-${Date.now()}`,
      kind,
      amount: finalAmount,
      date: date || getTodayDateString(),
      time: time || getNowTimeString(),
      note: note.trim(),
      ref: ref.trim(),
      category: isCustomCatInput && customCategory ? customCategory : category,
      accountId: kind === "transfer" ? fromAccountId : accountId || accounts[0]?.id,
      fromAccountId: kind === "transfer" ? fromAccountId : undefined,
      toAccountId: kind === "transfer" ? toAccountId : undefined,
      photo,
      favorite,
      createdAt: Date.now()
    };

    onSave(txData);
    showToast(editingId ? "อัปเดตรายการเรียบร้อยค่ะ ✨" : "บันทึกรายการสำเร็จค่ะ 🎉");
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex flex-col justify-end animate-fade-in select-none">
      <div className="bg-[#FEFBF3] rounded-t-3xl max-w-[480px] w-full mx-auto max-h-[95vh] overflow-y-auto border-t border-[var(--line)] shadow-2xl flex flex-col">
        {/* Top Header Banner with cute pastel gradient */}
        <div className="bg-gradient-to-r from-[#FED766] via-[#FF99AF] via-[#7DD3FC] to-[#6EE7B7] p-3 rounded-t-3xl border-b border-pink-200/60 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto text-xs font-semibold">
            {[
              { id: "expense", label: "🌸 เพิ่มรายจ่าย", activeClass: "bg-white text-[#BE123C] border border-[#FDA4AF] shadow-xs" },
              { id: "income", label: "🌱 เพิ่มรายรับ", activeClass: "bg-white text-[#047857] border border-[#6EE7B7] shadow-xs" },
              { id: "transfer", label: "💎 โอนเงิน", activeClass: "bg-white text-[#0369A1] border border-[#7DD3FC] shadow-xs" }
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setKind(t.id as any)}
                className={`py-1.5 px-3 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer border-none transition-all ${
                  kind === t.id
                    ? `${t.activeClass} scale-102 font-extrabold`
                    : "bg-white/40 hover:bg-white/70 text-[#4A3525]"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/80 hover:bg-white text-[var(--ink)] flex items-center justify-center cursor-pointer border-none shadow-xs"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-3.5 space-y-3">
          {/* Account Selector Pill (matching IMG_2183) */}
          <div className="bg-white rounded-2xl p-2.5 border border-[var(--line)] flex items-center justify-between shadow-xs">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 flex items-center justify-center">
                {renderIconGlyph(currentAccount?.icon || "👛", 20)}
              </div>
              <div className="text-left">
                <select
                  value={kind === "transfer" ? fromAccountId : accountId}
                  onChange={e => {
                    if (kind === "transfer") setFromAccountId(e.target.value);
                    else setAccountId(e.target.value);
                  }}
                  className="bg-transparent text-xs font-bold text-[var(--ink)] focus:outline-none cursor-pointer border-none p-0"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {kind === "transfer" && (
              <div className="flex items-center gap-1.5 text-xs text-[var(--muted)]">
                <span>โอนไป:</span>
                <select
                  value={toAccountId}
                  onChange={e => setToAccountId(e.target.value)}
                  className="bg-transparent text-xs font-bold text-[var(--ink)] focus:outline-none cursor-pointer border-none p-0"
                >
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Subheader: ไปหมวดหมู่ + Actions */}
          <div className="flex items-center justify-between px-1">
            <div className="text-xs font-bold text-[var(--muted)]">ไปหมวดหมู่</div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsSearching(!isSearching)}
                className="w-7 h-7 rounded-full bg-white border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                title="ค้นหาหมวดหมู่"
              >
                <Search size={13} />
              </button>
              <button
                type="button"
                onClick={() => setIsCustomCatInput(!isCustomCatInput)}
                className="w-7 h-7 rounded-full bg-white border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                title="เพิ่มหมวดหมู่ใหม่"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>

          {/* Category Search Input */}
          {isSearching && (
            <input
              type="text"
              placeholder="พิมพ์ค้นหาหมวดหมู่..."
              value={searchCat}
              onChange={e => setSearchCat(e.target.value)}
              className="w-full p-2 bg-white rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none"
            />
          )}

          {/* Custom Category Input */}
          {isCustomCatInput && (
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="ระบุชื่อหมวดหมู่ที่ต้องการ..."
                value={customCategory}
                onChange={e => setCustomCategory(e.target.value)}
                className="flex-1 p-2 bg-white rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none font-medium"
              />
              <button
                type="button"
                onClick={() => {
                  if (customCategory) {
                    setCategory(customCategory);
                    setIsCustomCatInput(false);
                  }
                }}
                className="py-1 px-3 bg-[var(--pastel-yellow)] rounded-xl text-xs font-bold text-[var(--ink)] cursor-pointer border-none"
              >
                ใช้
              </button>
            </div>
          )}

          {/* Cute 4x5 Category Grid with pastel badges */}
          <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1">
            {filteredCats.map((cat, idx) => {
              const isSelected = category === cat.name;
              const palette = PASTEL_PALETTE[idx % PASTEL_PALETTE.length];

              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setCategory(cat.name)}
                  className={`p-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? `bg-white border-2 ${palette.activeBorder} shadow-md scale-105`
                      : `${palette.badge} border ${palette.border} hover:bg-white`
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl ${palette.bg} flex items-center justify-center text-xl shadow-xs transition-transform ${isSelected ? "scale-110" : ""}`}>
                    {renderIconGlyph(getCategoryIcon(kind, cat.name) || cat.icon, 22)}
                  </div>
                  <span className={`text-[11px] font-semibold truncate max-w-[68px] ${
                    isSelected ? "text-[var(--ink)] font-extrabold" : "text-[#5C4033]"
                  }`}>
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Input Control Strip & Amount Display */}
          <div className="bg-white rounded-3xl p-3 border border-[var(--line)] shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              {/* Receipt Scanner Button with pastel gradient */}
              <button
                type="button"
                onClick={() => {
                  if (onOpenScanner) onOpenScanner();
                  else showToast("เปิดเมนูสแกนใบเสร็จ");
                }}
                className="py-2 px-3.5 bg-gradient-to-r from-[#FEF9C3] via-[#FFE4EC] to-[#E0F2FE] hover:opacity-95 rounded-2xl border border-[#FDE047] flex items-center gap-1.5 text-xs font-extrabold text-[#78350F] cursor-pointer transition-all active:scale-95 shadow-xs"
              >
                <Camera size={16} className="text-[#B45309]" />
                <span>สแกนใบเสร็จ</span>
              </button>

              {/* Amount Display */}
              <div className="flex-1 text-right">
                <div className="text-2xl font-extrabold text-[#4A3525] font-itim tracking-wide">
                  ฿ {calcExpr || amount || "0"}
                </div>
              </div>
            </div>

            {/* Note & Date Details Strip */}
            <div className="flex items-center gap-2 pt-1 border-t border-[#F8EFE4] text-xs">
              <div className="flex-1 flex items-center gap-1.5 bg-[#FAF6EE] px-3 py-2 rounded-2xl border border-[#EDE2D2]">
                <Edit2 size={13} className="text-[var(--muted)]" />
                <input
                  type="text"
                  placeholder="เพิ่มโน้ต / หมายเหตุ..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-transparent border-none p-0 text-xs text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1.5 bg-[#FAF6EE] px-3 py-2 rounded-2xl border border-[#EDE2D2] text-[11px] font-semibold text-[var(--muted)]">
                <Calendar size={13} />
                <input
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="bg-transparent border-none text-[11px] font-medium text-[var(--ink)] focus:outline-none p-0"
                />
              </div>

              <button
                type="button"
                onClick={() => setFavorite(!favorite)}
                className="p-2 bg-[#FAF6EE] rounded-2xl border border-[#EDE2D2] text-gray-300 hover:text-amber-400 cursor-pointer"
                title="รายการโปรด"
              >
                <Star size={16} className={favorite ? "fill-amber-400 text-amber-400" : ""} />
              </button>
            </div>
          </div>

          {/* Custom Numeric Keypad & Calculator with soft pastel buttons */}
          <div className="space-y-1.5 pt-1">
            {/* Row 1: = , ⌫ , บันทึกรายการ (wide button) */}
            <div className="grid grid-cols-12 gap-1.5">
              <button
                type="button"
                onClick={() => handleKeyPress("=")}
                className="col-span-3 py-3 rounded-2xl bg-[#EDE9FE] hover:bg-[#DDD6FE] border border-[#DDD6FE] text-base font-bold text-[#6D28D9] shadow-xs cursor-pointer active:scale-95"
              >
                =
              </button>
              <button
                type="button"
                onClick={() => handleKeyPress("⌫")}
                className="col-span-3 py-3 rounded-2xl bg-[#FFEDD5] hover:bg-[#FED7AA] border border-[#FED7AA] text-sm font-bold text-[#C2410C] shadow-xs cursor-pointer active:scale-95"
              >
                ⌫
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="col-span-6 py-3 rounded-2xl bg-gradient-to-r from-[#FED766] via-[#FF99AF] to-[#6EE7B7] hover:opacity-95 border-none text-xs font-extrabold text-[#4A3525] shadow-sm cursor-pointer active:scale-95 flex items-center justify-center gap-1.5"
              >
                <Check size={16} className="text-[#4A3525]" />
                <span>บันทึกรายการ</span>
              </button>
            </div>

            {/* Row 2: 7, 8, 9, + */}
            <div className="grid grid-cols-4 gap-1.5">
              {["7", "8", "9", "+"].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className={`py-3 rounded-2xl text-base font-bold shadow-xs cursor-pointer active:scale-95 ${
                    k === "+"
                      ? "bg-[#FEF9C3] hover:bg-[#FEF08A] border border-[#FDE047] text-[#854D0E]"
                      : "bg-white hover:bg-[#FFFDF9] border border-[#EADBCC] text-[#4A3525]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Row 3: 4, 5, 6, - */}
            <div className="grid grid-cols-4 gap-1.5">
              {["4", "5", "6", "-"].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className={`py-3 rounded-2xl text-base font-bold shadow-xs cursor-pointer active:scale-95 ${
                    k === "-"
                      ? "bg-[#FFE4EC] hover:bg-[#FECDD3] border border-[#FDA4AF] text-[#BE123C]"
                      : "bg-white hover:bg-[#FFFDF9] border border-[#EADBCC] text-[#4A3525]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Row 4: 1, 2, 3, × */}
            <div className="grid grid-cols-4 gap-1.5">
              {["1", "2", "3", "×"].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className={`py-3 rounded-2xl text-base font-bold shadow-xs cursor-pointer active:scale-95 ${
                    k === "×"
                      ? "bg-[#E0F2FE] hover:bg-[#BAE6FD] border border-[#7DD3FC] text-[#0369A1]"
                      : "bg-white hover:bg-[#FFFDF9] border border-[#EADBCC] text-[#4A3525]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>

            {/* Row 5: . , 0 , C , ÷ */}
            <div className="grid grid-cols-4 gap-1.5">
              {[".", "0", "C", "÷"].map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleKeyPress(k)}
                  className={`py-3 rounded-2xl text-base font-bold shadow-xs cursor-pointer active:scale-95 ${
                    k === "C"
                      ? "bg-[#FFE4EC] hover:bg-[#FECDD3] border border-[#FDA4AF] text-[#BE123C]"
                      : k === "÷"
                      ? "bg-[#D1FAE5] hover:bg-[#A7F3D0] border border-[#6EE7B7] text-[#047857]"
                      : "bg-white hover:bg-[#FFFDF9] border border-[#EADBCC] text-[#4A3525]"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
