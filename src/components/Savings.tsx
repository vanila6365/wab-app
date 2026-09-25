import React, { useState } from "react";
import { SavingsGoal, Account } from "../types";
import { Plus, Check, MoreVertical, Wallet, Sparkles, Trash2, PiggyBank } from "lucide-react";
import { renderIconGlyph, isImageIcon } from "../utils/renderIcon";

interface SavingsProps {
  savingsGoals: SavingsGoal[];
  onSaveGoal: (goal: SavingsGoal) => void;
  onDeleteGoal: (id: string) => void;
  onToggleSlot: (goalId: string, slotIndex: number) => void;
  accounts: Account[];
  showToast: (msg: string) => void;
}

export default function Savings({
  savingsGoals,
  onSaveGoal,
  onDeleteGoal,
  onToggleSlot,
  accounts,
  showToast
}: SavingsProps) {
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);

  // Form states
  const [title, setTitle] = useState<string>("");
  const [icon, setIcon] = useState<string>("🧳");
  const [targetAmount, setTargetAmount] = useState<string>("");
  const [totalSlots, setTotalSlots] = useState<string>("20");
  const [walletId, setWalletId] = useState<string>(accounts[0]?.id || "");

  const filtered = savingsGoals.filter(item => item.status === activeTab);

  const openAddForm = () => {
    setEditingGoal(null);
    setTitle("");
    setIcon("🧳");
    setTargetAmount("100000");
    setTotalSlots("20");
    setWalletId(accounts[0]?.id || "");
    setIsFormOpen(true);
  };

  const openEditForm = (item: SavingsGoal) => {
    setEditingGoal(item);
    setTitle(item.title);
    setIcon(item.icon);
    setTargetAmount(item.targetAmount.toString());
    setTotalSlots(item.totalSlots.toString());
    setWalletId(item.walletId || accounts[0]?.id || "");
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const target = parseFloat(targetAmount) || 0;
    const slots = parseInt(totalSlots) || 20;

    if (!title.trim() || target <= 0) {
      showToast("กรุณากรอกชื่อเป้าหมายและยอดเงินที่ต้องการออมด้วยนะคะ 🌸");
      return;
    }

    const slotAmt = Math.round(target / slots);
    const existingFilled = editingGoal?.filledSlots || [];
    const validFilled = existingFilled.filter(idx => idx < slots);

    const newGoal: SavingsGoal = {
      id: editingGoal ? editingGoal.id : `sav-${Date.now()}`,
      title: title.trim(),
      icon: icon || "🧳",
      targetAmount: target,
      currentAmount: validFilled.length * slotAmt,
      walletId: walletId || accounts[0]?.id || "",
      totalSlots: slots,
      slotAmount: slotAmt,
      filledSlots: validFilled,
      status: validFilled.length >= slots ? "completed" : "active",
      createdAt: editingGoal ? editingGoal.createdAt : Date.now()
    };

    onSaveGoal(newGoal);
    setIsFormOpen(false);
    showToast(editingGoal ? "อัปเดตเป้าหมายการออมแล้วค่ะ ✨" : "สร้างเป้าหมายการออมใหม่สำเร็จค่ะ 🎉");
  };

  const getAccountName = (aid: string) => {
    const acc = accounts.find(a => a.id === aid);
    return acc ? acc.name : "เงินสด";
  };

  return (
    <div className="w-full px-4 pt-3 pb-24 space-y-4">
      {/* Top Segment Sub-Tabs */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex bg-[#F5EEDD] p-1 rounded-full text-xs font-semibold select-none flex-1 max-w-[280px]">
          <button
            onClick={() => setActiveTab("active")}
            className={`flex-1 py-1.5 px-3 rounded-full transition-all text-center cursor-pointer border-none ${
              activeTab === "active" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            กำลังออม ({savingsGoals.filter(i => i.status === "active").length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`flex-1 py-1.5 px-3 rounded-full transition-all text-center cursor-pointer border-none ${
              activeTab === "completed" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            สำเร็จ ({savingsGoals.filter(i => i.status === "completed").length})
          </button>
        </div>

        <button
          onClick={openAddForm}
          className="w-9 h-9 rounded-full bg-[var(--pastel-yellow)] hover:opacity-90 active:scale-95 text-[var(--ink)] flex items-center justify-center shadow-sm cursor-pointer border-none font-bold"
          title="เพิ่มเป้าหมายออมเงิน"
        >
          <Plus size={20} />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[var(--line)] shadow-sm">
          <div className="text-4xl mb-2">🐷</div>
          <p className="font-bold text-sm text-[var(--ink)]">ยังไม่มีเป้าหมายออมเงินในหน้านี้ค่ะ</p>
          <p className="text-xs text-[var(--muted)] mt-1">กดปุ่ม + ด้านบนเพื่อเริ่มสร้างกระปุกออมเงินน่ารักๆ กันได้เลยนะคะ</p>
        </div>
      ) : (
        filtered.map(goal => {
          const filledCount = goal.filledSlots.length;
          const percent = Math.min(100, Math.round((filledCount / (goal.totalSlots || 1)) * 100));
          const currentAmount = filledCount * goal.slotAmount;
          const remainingAmount = Math.max(0, goal.targetAmount - currentAmount);

          return (
            <div
              key={goal.id}
              className="bg-white rounded-3xl p-5 border border-[var(--line)] shadow-sm space-y-4"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                    {renderIconGlyph(goal.icon, 24)}
                  </div>
                  <h3 className="text-base font-bold text-[var(--ink)] font-itim m-0">{goal.title}</h3>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-[var(--pastel-green-dark)] bg-[var(--pastel-green-light)] py-1 px-2.5 rounded-full">
                    ตาราง
                  </span>
                  <button
                    type="button"
                    onClick={() => openEditForm(goal)}
                    className="p-1.5 text-[var(--muted)] hover:text-[var(--ink)] bg-transparent border-none rounded-full cursor-pointer"
                  >
                    <MoreVertical size={16} />
                  </button>
                </div>
              </div>

              {/* Arc Gauge Visual (matching IMG_2182) */}
              <div className="flex items-center justify-between pt-1">
                {/* Gauge semi-circle */}
                <div className="relative w-36 h-20 flex flex-col items-center justify-end overflow-hidden">
                  <svg className="w-36 h-36 -rotate-180" viewBox="0 0 100 100">
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#F3EDE3"
                      strokeWidth="10"
                      strokeDasharray="125.6 125.6"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke="#7DD3FC"
                      strokeWidth="10"
                      strokeDasharray={`${(percent / 100) * 125.6} 125.6`}
                      strokeLinecap="round"
                      className="transition-all duration-700 ease-out"
                    />
                  </svg>

                  <div className="absolute inset-x-0 bottom-0 text-center">
                    <div className="text-[11px] font-semibold text-[var(--muted)]">{percent}%</div>
                    <div className="text-base font-bold text-[var(--ink)] font-itim leading-none">
                      {currentAmount.toLocaleString()} <span className="text-[11px] font-normal text-[var(--muted)]">บาท</span>
                    </div>
                    <div className="text-[10px] text-[var(--muted)] mt-0.5">
                      จาก {goal.targetAmount.toLocaleString()} บาท
                    </div>
                  </div>
                </div>

                {/* Right stats */}
                <div className="text-right pl-2">
                  <div className="text-[11px] text-[var(--muted)] font-medium">เหลืออีก</div>
                  <div className="text-base font-bold text-[var(--ink)] font-itim">
                    {remainingAmount.toLocaleString()} บาท
                  </div>
                  <div className="text-[11px] text-[var(--muted)] mt-1.5 flex items-center justify-end gap-1">
                    <span>จากกระเป๋า:</span>
                    <span className="font-semibold text-[var(--ink)]">👛 {getAccountName(goal.walletId)}</span>
                  </div>
                </div>
              </div>

              {/* 20-Slot Savings Grid (ตาราง แตะเพื่อบันทึก matching IMG_2182) */}
              <div className="pt-2 border-t border-[#F8EFE4]">
                <div className="flex justify-between items-center text-xs mb-2.5">
                  <span className="font-bold text-[var(--ink)]">ตาราง (แตะเพื่อบันทึก)</span>
                  <span className="text-[11px] text-[var(--muted)] font-medium">
                    {filledCount} / {goal.totalSlots} ช่อง ({percent}%)
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2">
                  {Array.from({ length: goal.totalSlots }).map((_, slotIdx) => {
                    const isChecked = goal.filledSlots.includes(slotIdx);

                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        onClick={() => {
                          onToggleSlot(goal.id, slotIdx);
                          if (!isChecked) {
                            showToast(`ออมเพิ่ม +${goal.slotAmount.toLocaleString()} บาท เยี่ยมมากเลยค่ะ! 🌸`);
                          }
                        }}
                        className={`h-11 rounded-2xl flex items-center justify-center transition-all active:scale-90 cursor-pointer border-none shadow-xs ${
                          isChecked
                            ? "bg-[#72C3F2] text-white hover:bg-[#5BB3E8] shadow-sm"
                            : "bg-[#FBF8F2] text-[var(--muted)] border border-[#ECE3D5] hover:bg-white text-[10px] font-semibold"
                        }`}
                        title={isChecked ? "แตะเพื่อยกเลิก" : `แตะเพื่อหยอดกระปุก ${goal.slotAmount.toLocaleString()} บาท`}
                      >
                        {isChecked ? (
                          <Check size={18} strokeWidth={3} />
                        ) : (
                          <span>{goal.slotAmount >= 1000 ? `${goal.slotAmount / 1000}k` : goal.slotAmount}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })
      )}

      {/* Add / Edit Savings Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-[var(--line)] animate-scale-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-[var(--ink)] font-itim mb-3 flex items-center gap-2">
              <span>{editingGoal ? "✏️ แก้ไขเป้าหมายออมเงิน" : "➕ สร้างเป้าหมายออมเงินใหม่"}</span>
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ไอคอน & ชื่อเป้าหมาย</label>
                <div className="flex gap-2">
                  <select
                    value={icon}
                    onChange={e => setIcon(e.target.value)}
                    className="p-2 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-base"
                  >
                    {["🧳", "🏠", "🚗", "💻", "💍", "✈️", "🏍️", "🐷", "🎁", "🎓"].map(ic => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="เช่น เก็บเงินไปเที่ยวญี่ปุ่น"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="flex-1 p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">เป้าหมายเงินออม (บาท)</label>
                <input
                  type="number"
                  required
                  placeholder="100000"
                  value={targetAmount}
                  onChange={e => setTargetAmount(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">จำนวนช่องตาราง (ช่อง)</label>
                  <select
                    value={totalSlots}
                    onChange={e => setTotalSlots(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  >
                    <option value="12">12 ช่อง</option>
                    <option value="18">18 ช่อง</option>
                    <option value="20">20 ช่อง (ยอดนิยม)</option>
                    <option value="24">24 ช่อง</option>
                    <option value="30">30 ช่อง</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ยอดต่อช่อง (บาท)</label>
                  <div className="p-2.5 bg-[#F4EFE6] rounded-xl text-xs font-bold text-[var(--ink)] text-center">
                    {Math.round((parseFloat(targetAmount) || 0) / (parseInt(totalSlots) || 20)).toLocaleString()} บาท
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ตัดเงินจากกระเป๋า / บัญชี</label>
                <select
                  value={walletId}
                  onChange={e => setWalletId(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-medium text-[var(--ink)] focus:outline-none"
                >
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>
                      {isImageIcon(a.icon) ? "💳 " : (a.icon ? `${a.icon} ` : "")}{a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-2.5 bg-gray-100 rounded-xl text-gray-700 font-semibold cursor-pointer border-none"
                >
                  ยกเลิก
                </button>
                {editingGoal && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("ต้องการลบเป้าหมายออมเงินนี้ใช่ไหมคะ?")) {
                        onDeleteGoal(editingGoal.id);
                        setIsFormOpen(false);
                      }
                    }}
                    className="p-2.5 bg-red-50 text-red-600 rounded-xl font-semibold cursor-pointer border border-red-200"
                    title="ลบเป้าหมาย"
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
