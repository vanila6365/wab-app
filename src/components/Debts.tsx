import React, { useState } from "react";
import { DebtLoan, Account } from "../types";
import { Plus, Check, MoreVertical, ArrowUpRight, ArrowDownLeft, Calendar, User, Trash2 } from "lucide-react";
import { getTodayDateString } from "../utils/date";

interface DebtsProps {
  debtLoans: DebtLoan[];
  onSaveDebt: (item: DebtLoan) => void;
  onDeleteDebt: (id: string) => void;
  onRepayDebt: (id: string, amount: number) => void;
  showToast: (msg: string) => void;
}

export default function Debts({
  debtLoans,
  onSaveDebt,
  onDeleteDebt,
  onRepayDebt,
  showToast
}: DebtsProps) {
  const [subTab, setSubTab] = useState<"lend" | "borrow" | "settled">("lend");
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [repayModalItem, setRepayModalItem] = useState<DebtLoan | null>(null);
  const [repayAmount, setRepayAmount] = useState<string>("");

  // Form states
  const [type, setType] = useState<"lend" | "borrow">("lend");
  const [personName, setPersonName] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [date, setDate] = useState<string>(getTodayDateString());
  const [dueDate, setDueDate] = useState<string>("");
  const [note, setNote] = useState<string>("");

  const filtered = debtLoans.filter(item => {
    if (subTab === "settled") return item.status === "settled";
    return item.status === "active" && item.type === subTab;
  });

  const totalLentActive = debtLoans
    .filter(d => d.type === "lend" && d.status === "active")
    .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  const totalBorrowedActive = debtLoans
    .filter(d => d.type === "borrow" && d.status === "active")
    .reduce((sum, d) => sum + (d.amount - d.paidAmount), 0);

  const openAddForm = () => {
    setType(subTab === "borrow" ? "borrow" : "lend");
    setPersonName("");
    setAmount("");
    setDate(getTodayDateString());
    setDueDate("");
    setNote("");
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmt = parseFloat(amount) || 0;
    if (!personName.trim() || parsedAmt <= 0) {
      showToast("กรุณากรอกชื่อและยอดเงินด้วยนะคะ 🌸");
      return;
    }

    const newItem: DebtLoan = {
      id: `debt-${Date.now()}`,
      type,
      personName: personName.trim(),
      amount: parsedAmt,
      paidAmount: 0,
      date: date || getTodayDateString(),
      dueDate: dueDate || "ตามตกลง",
      note: note.trim(),
      status: "active",
      createdAt: Date.now()
    };

    onSaveDebt(newItem);
    setIsFormOpen(false);
    showToast(type === "lend" ? "บันทึกให้ยืมเงินแล้วค่ะ 🤝" : "บันทึกการยืมเงินแล้วค่ะ 📝");
  };

  const handleRepaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repayModalItem) return;
    const rAmt = parseFloat(repayAmount) || 0;
    if (rAmt <= 0) {
      showToast("กรุณากรอกยอดเงินที่คืนด้วยนะคะ");
      return;
    }

    onRepayDebt(repayModalItem.id, rAmt);
    setRepayModalItem(null);
    setRepayAmount("");
    showToast(`บันทึกคืนเงิน ${rAmt.toLocaleString()} บาท เรียบร้อยแล้วค่ะ ✨`);
  };

  return (
    <div className="w-full px-4 pt-3 pb-24 space-y-4">
      {/* Top Overview Cards */}
      <div className="grid grid-cols-2 gap-2">
        <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)] font-semibold mb-1">
            <ArrowUpRight size={15} className="text-[#10B981]" />
            <span>คนยืมเรา (ลูกหนี้)</span>
          </div>
          <div className="text-base font-bold text-[#10B981] font-itim">
            {totalLentActive.toLocaleString()} <span className="text-xs font-normal">บาท</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-3.5 border border-[var(--line)] shadow-xs">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted)] font-semibold mb-1">
            <ArrowDownLeft size={15} className="text-[var(--pastel-pink-dark)]" />
            <span>เรายืมเขา (เจ้าหนี้)</span>
          </div>
          <div className="text-base font-bold text-[var(--pastel-pink-dark)] font-itim">
            {totalBorrowedActive.toLocaleString()} <span className="text-xs font-normal">บาท</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex bg-[#F5EEDD] p-1 rounded-full text-xs font-semibold select-none flex-1">
          <button
            onClick={() => setSubTab("lend")}
            className={`flex-1 py-1.5 px-2 rounded-full transition-all text-center cursor-pointer border-none ${
              subTab === "lend" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            คนยืมเรา ({debtLoans.filter(d => d.type === "lend" && d.status === "active").length})
          </button>
          <button
            onClick={() => setSubTab("borrow")}
            className={`flex-1 py-1.5 px-2 rounded-full transition-all text-center cursor-pointer border-none ${
              subTab === "borrow" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            เรายืมเขา ({debtLoans.filter(d => d.type === "borrow" && d.status === "active").length})
          </button>
          <button
            onClick={() => setSubTab("settled")}
            className={`flex-1 py-1.5 px-2 rounded-full transition-all text-center cursor-pointer border-none ${
              subTab === "settled" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            คืนครบแล้ว
          </button>
        </div>

        <button
          onClick={openAddForm}
          className="w-9 h-9 rounded-full bg-[var(--pastel-yellow)] hover:opacity-90 active:scale-95 text-[var(--ink)] flex items-center justify-center shadow-sm cursor-pointer border-none font-bold"
          title="เพิ่มรายการยืม-คืน"
        >
          <Plus size={20} />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[var(--line)] shadow-sm">
          <div className="text-4xl mb-2">🤝</div>
          <p className="font-bold text-sm text-[var(--ink)]">ไม่มีรายการค้างชำระในหมวดหมู่นี้ค่ะ</p>
          <p className="text-xs text-[var(--muted)] mt-1">กดปุ่ม + ด้านบนเพื่อบันทึกรายการยืมหรือให้ยืมได้เลยนะคะ</p>
        </div>
      ) : (
        filtered.map(item => {
          const remaining = Math.max(0, item.amount - item.paidAmount);
          const percent = Math.min(100, Math.round((item.paidAmount / (item.amount || 1)) * 100));

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-4 border border-[var(--line)] shadow-sm space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${
                    item.type === "lend" ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#FCE7F3] text-[#BE123C]"
                  }`}>
                    {item.type === "lend" ? "↗" : "↙"}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--ink)] font-itim m-0">{item.personName}</h3>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      วันที่ยืม: {item.date} · กำหนดคืน: {item.dueDate}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-base font-bold text-[var(--ink)] font-itim">
                    {remaining.toLocaleString()} <span className="text-[11px] font-normal text-[var(--muted)]">บาท</span>
                  </div>
                  <div className="text-[10px] text-[var(--muted)]">
                    ยอดเต็ม {item.amount.toLocaleString()} บาท
                  </div>
                </div>
              </div>

              {item.note && (
                <div className="text-[11px] text-[var(--muted)] bg-[#FAF6EE] p-2 rounded-xl border border-[#EDE2D2]">
                  หมายเหตุ: {item.note}
                </div>
              )}

              {/* Progress */}
              <div>
                <div className="flex justify-between text-[11px] font-semibold text-[var(--muted)] mb-1">
                  <span>คืนแล้ว {item.paidAmount.toLocaleString()} บาท</span>
                  <span className="text-[var(--ink)] font-bold">{percent}%</span>
                </div>
                <div className="w-full h-2 bg-[#F2EDE4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] rounded-full transition-all duration-500"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>

              {item.status === "active" && (
                <div className="flex gap-2 pt-1">
                  <button
                    onClick={() => {
                      setRepayModalItem(item);
                      setRepayAmount(remaining.toString());
                    }}
                    className="flex-1 py-2 px-3 bg-[var(--pastel-yellow)] hover:bg-[#FDD043] rounded-2xl font-bold text-xs text-[var(--ink)] cursor-pointer border-none shadow-xs transition-all active:scale-98 flex items-center justify-center gap-1.5"
                  >
                    <Check size={15} />
                    บันทึกการคืนเงิน
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("ต้องการลบรายการนี้ใช่ไหมคะ?")) {
                        onDeleteDebt(item.id);
                      }
                    }}
                    className="p-2 text-gray-400 hover:text-red-500 bg-transparent border-none rounded-xl cursor-pointer"
                    title="ลบรายการ"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Add Debt Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-[var(--line)] animate-scale-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-[var(--ink)] font-itim mb-3">➕ บันทึกการยืม - ให้ยืม</h2>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div className="flex bg-[#F5EEDD] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setType("lend")}
                  className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer border-none transition-all ${
                    type === "lend" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs" : "bg-transparent text-[var(--muted)]"
                  }`}
                >
                  คนยืมเรา (ลูกหนี้)
                </button>
                <button
                  type="button"
                  onClick={() => setType("borrow")}
                  className={`flex-1 py-1.5 rounded-lg font-bold cursor-pointer border-none transition-all ${
                    type === "borrow" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-xs" : "bg-transparent text-[var(--muted)]"
                  }`}
                >
                  เรายืมเขา (เจ้าหนี้)
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">
                  {type === "lend" ? "ชื่อคนยืม (ลูกหนี้)" : "ชื่อเจ้าหนี้"}
                </label>
                <input
                  type="text"
                  required
                  placeholder="เช่น พี่ปลา, เพื่อนบอส"
                  value={personName}
                  onChange={e => setPersonName(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] font-medium focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ยอดเงิน (บาท)</label>
                <input
                  type="number"
                  required
                  placeholder="5000"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">วันที่ยืม</label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">กำหนดคืน</label>
                  <input
                    type="text"
                    placeholder="เช่น สิ้นเดือน, 15 ต.ค."
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">หมายเหตุ (ถ้ามี)</label>
                <input
                  type="text"
                  placeholder="เช่น ยืมจ่ายค่ารักษาพยาบาล"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-semibold cursor-pointer border-none"
                >
                  ยกเลิก
                </button>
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

      {/* Repay Modal */}
      {repayModalItem && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-[var(--line)] animate-scale-up">
            <h2 className="text-lg font-bold text-[var(--ink)] font-itim mb-2">💵 บันทึกการคืนเงิน</h2>
            <p className="text-xs text-[var(--muted)] mb-3">
              {repayModalItem.type === "lend" ? "รับเงินคืนจาก: " : "จ่ายเงินคืนให้: "}
              <span className="font-bold text-[var(--ink)]">{repayModalItem.personName}</span>
            </p>

            <form onSubmit={handleRepaymentSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ยอดเงินที่คืน (บาท)</label>
                <input
                  type="number"
                  required
                  value={repayAmount}
                  onChange={e => setRepayAmount(e.target.value)}
                  className="w-full p-3 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-base font-bold text-[var(--ink)] text-center focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRepayModalItem(null)}
                  className="flex-1 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-semibold cursor-pointer border-none"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[var(--pastel-yellow)] hover:bg-[#FDD043] rounded-xl text-[var(--ink)] font-bold cursor-pointer border-none shadow-sm"
                >
                  ยืนยันคืนเงิน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
