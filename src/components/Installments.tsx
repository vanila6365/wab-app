import React, { useState } from "react";
import { Installment, Account } from "../types";
import { Plus, ChevronDown, ChevronUp, MoreVertical, CheckCircle2, History, CreditCard, Sparkles, Trash2, Calendar } from "lucide-react";
import { getTodayDateString } from "../utils/date";
import { renderIconGlyph } from "../utils/renderIcon";

interface InstallmentsProps {
  installments: Installment[];
  onSaveInstallment: (inst: Installment) => void;
  onDeleteInstallment: (id: string) => void;
  onPayInstallment: (id: string, amount: number) => void;
  accounts: Account[];
  showToast: (msg: string) => void;
}

export default function Installments({
  installments,
  onSaveInstallment,
  onDeleteInstallment,
  onPayInstallment,
  accounts,
  showToast
}: InstallmentsProps) {
  const [activeTab, setActiveTab] = useState<"active" | "completed">("active");
  const [expandedId, setExpandedId] = useState<string | null>(installments[0]?.id || null);
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<Installment | null>(null);

  // Form states
  const [title, setTitle] = useState<string>("");
  const [icon, setIcon] = useState<string>("🍭");
  const [totalAmount, setTotalAmount] = useState<string>("");
  const [monthlyPayment, setMonthlyPayment] = useState<string>("");
  const [totalMonths, setTotalMonths] = useState<string>("12");
  const [paidMonths, setPaidMonths] = useState<string>("0");
  const [creditor, setCreditor] = useState<string>("");
  const [expectedEndDate, setExpectedEndDate] = useState<string>("");

  const filtered = installments.filter(item => item.status === activeTab);

  const openAddForm = () => {
    setEditingItem(null);
    setTitle("");
    setIcon("🍭");
    setTotalAmount("");
    setMonthlyPayment("");
    setTotalMonths("12");
    setPaidMonths("0");
    setCreditor("");
    setExpectedEndDate("");
    setIsFormOpen(true);
  };

  const openEditForm = (item: Installment) => {
    setEditingItem(item);
    setTitle(item.title);
    setIcon(item.icon);
    setTotalAmount(item.totalAmount.toString());
    setMonthlyPayment(item.monthlyPayment.toString());
    setTotalMonths(item.totalMonths.toString());
    setPaidMonths(item.paidMonths.toString());
    setCreditor(item.creditor || "");
    setExpectedEndDate(item.expectedEndDate || "");
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const tot = parseFloat(totalAmount) || 0;
    const mPay = parseFloat(monthlyPayment) || (tot / (parseInt(totalMonths) || 1));
    const tMonths = parseInt(totalMonths) || 12;
    const pMonths = parseInt(paidMonths) || 0;

    if (!title.trim() || tot <= 0) {
      showToast("กรุณากรอกชื่อรายการและยอดเงินต้นด้วยนะคะ 🌸");
      return;
    }

    const newItem: Installment = {
      id: editingItem ? editingItem.id : `inst-${Date.now()}`,
      title: title.trim(),
      icon: icon || "🍭",
      totalAmount: tot,
      paidAmount: pMonths * mPay,
      monthlyPayment: Math.round(mPay),
      totalMonths: tMonths,
      paidMonths: pMonths,
      creditor: creditor.trim() || "-",
      lastPaidDate: editingItem?.lastPaidDate || getTodayDateString(),
      expectedEndDate: expectedEndDate || "เร็วๆ นี้",
      status: pMonths >= tMonths ? "completed" : "active",
      createdAt: editingItem ? editingItem.createdAt : Date.now()
    };

    onSaveInstallment(newItem);
    setIsFormOpen(false);
    showToast(editingItem ? "อัปเดตรายการผ่อนชำระแล้วค่ะ ✨" : "เพิ่มรายการผ่อนใหม่สำเร็จค่ะ 🎉");
  };

  const handleQuickPay = (item: Installment) => {
    if (item.paidMonths >= item.totalMonths) {
      showToast("รายการนี้ผ่อนครบถ้วนเรียบร้อยแล้วค่ะ 🎉");
      return;
    }
    const payment = item.monthlyPayment;
    onPayInstallment(item.id, payment);
    showToast(`บันทึกจ่ายค่างวด ${payment.toLocaleString()} บาท เรียบร้อยค่ะ 💳`);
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
            กำลังผ่อน ({installments.filter(i => i.status === "active").length})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`flex-1 py-1.5 px-3 rounded-full transition-all text-center cursor-pointer border-none ${
              activeTab === "completed" ? "bg-[var(--pastel-yellow)] text-[var(--ink)] shadow-sm font-bold" : "text-[var(--muted)]"
            }`}
          >
            ผ่อนสำเร็จ ({installments.filter(i => i.status === "completed").length})
          </button>
        </div>

        <button
          onClick={openAddForm}
          className="w-9 h-9 rounded-full bg-[var(--pastel-yellow)] hover:opacity-90 active:scale-95 text-[var(--ink)] flex items-center justify-center shadow-sm cursor-pointer border-none font-bold"
          title="เพิ่มรายการผ่อนใหม่"
        >
          <Plus size={20} />
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-[var(--line)] shadow-sm">
          <div className="text-4xl mb-2">🍭</div>
          <p className="font-bold text-sm text-[var(--ink)]">ยังไม่มีรายการในหน้านี้ค่ะ</p>
          <p className="text-xs text-[var(--muted)] mt-1">กดปุ่ม + สีเหลืองด้านบนเพื่อเพิ่มรายการผ่อนชำระได้เลยนะคะ</p>
        </div>
      ) : (
        filtered.map(item => {
          const isExpanded = expandedId === item.id;
          const remainingAmount = Math.max(0, item.totalAmount - item.paidAmount);
          const percent = Math.min(100, Math.round((item.paidAmount / (item.totalAmount || 1)) * 100));

          return (
            <div
              key={item.id}
              className="bg-white rounded-3xl p-4 border border-[var(--line)] shadow-sm transition-all overflow-hidden"
            >
              {/* Header Bar */}
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpandedId(isExpanded ? null : item.id)}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                    {renderIconGlyph(item.icon, 24)}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--ink)] font-itim m-0">{item.title}</h3>
                    <p className="text-[11px] text-[var(--muted)] mt-0.5">
                      ค่างวดเดือนละ {item.monthlyPayment.toLocaleString()} บาท ({item.paidMonths}/{item.totalMonths} งวด)
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditForm(item);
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

              {/* Expanded Card Details (matching IMG_2181) */}
              {isExpanded && (
                <div className="mt-4 pt-3 border-t border-[#F8EFE4] space-y-4 animate-fade-in">
                  {/* 6-Grid Stats Card */}
                  <div className="grid grid-cols-3 gap-2 bg-[#FFFDF9] p-3 rounded-2xl border border-[#F3E8D8] text-center">
                    <div className="p-1">
                      <div className="text-[10px] text-[var(--muted)] font-medium">จ่ายไปแล้ว</div>
                      <div className="text-xs font-bold text-[var(--pastel-green-dark)] mt-0.5">
                        {item.paidAmount.toLocaleString()} บาท
                      </div>
                    </div>
                    <div className="p-1 border-x border-[#F3E8D8]">
                      <div className="text-[10px] text-[var(--muted)] font-medium">คงเหลือ</div>
                      <div className="text-xs font-bold text-[var(--pastel-pink-dark)] mt-0.5">
                        {remainingAmount.toLocaleString()} บาท
                      </div>
                    </div>
                    <div className="p-1">
                      <div className="text-[10px] text-[var(--muted)] font-medium">เงินต้น</div>
                      <div className="text-xs font-bold text-[var(--ink)] mt-0.5">
                        {item.totalAmount.toLocaleString()} บาท
                      </div>
                    </div>

                    <div className="p-1 pt-2 border-t border-[#F3E8D8]">
                      <div className="text-[10px] text-[var(--muted)] font-medium">ค่างวดต่อเดือน</div>
                      <div className="text-xs font-bold text-[var(--ink)] mt-0.5">
                        {item.monthlyPayment.toLocaleString()} บาท
                      </div>
                    </div>
                    <div className="p-1 pt-2 border-x border-t border-[#F3E8D8]">
                      <div className="text-[10px] text-[var(--muted)] font-medium">จ่ายล่าสุด</div>
                      <div className="text-[11px] font-semibold text-[var(--ink)] mt-0.5">
                        {item.lastPaidDate || "-"}
                      </div>
                    </div>
                    <div className="p-1 pt-2 border-t border-[#F3E8D8]">
                      <div className="text-[10px] text-[var(--muted)] font-medium">เจ้าหนี้</div>
                      <div className="text-xs font-semibold text-[var(--ink)] mt-0.5 truncate">
                        {item.creditor || "-"}
                      </div>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1 font-semibold">
                      <span className="text-[var(--muted)] text-[11px]">ความคืบหน้าการผ่อน</span>
                      <span className="text-[var(--pastel-green-dark)] font-bold">{percent}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-[#F2EDE4] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--pastel-green-dark)] rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>

                  {/* Installment Grid Schedule (ตารางการผ่อนชำระ) */}
                  <div>
                    <div className="flex justify-between items-center text-xs mb-2">
                      <span className="font-bold text-[var(--ink)]">ตารางการผ่อนชำระ</span>
                      <span className="text-[11px] text-[var(--muted)]">
                        {item.paidMonths}/{item.totalMonths} (เหลือ {Math.max(0, item.totalMonths - item.paidMonths)} งวด)
                      </span>
                    </div>

                    <div className="grid grid-cols-4 gap-1.5">
                      {Array.from({ length: item.totalMonths }).map((_, idx) => {
                        const monthNum = idx + 1;
                        const isPaid = monthNum <= item.paidMonths;

                        return (
                          <div
                            key={monthNum}
                            className={`py-1.5 px-1 rounded-xl text-center flex flex-col items-center justify-center transition-all ${
                              isPaid
                                ? "bg-[#B5E7C8] text-[#1E5235] font-bold shadow-xs"
                                : "bg-[#FBF8F2] text-[var(--muted)] border border-[#ECE3D5]"
                            }`}
                          >
                            <span className="text-[10px] leading-none">{monthNum}</span>
                            <span className="text-[9px] mt-0.5 leading-tight">{item.monthlyPayment.toLocaleString()}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-xs text-[var(--muted)] text-center">
                    วันที่คาดว่าจะผ่อนหมด : <span className="font-bold text-[var(--ink)]">{item.expectedEndDate}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      onClick={() => showToast(`ยอดผ่อนไปแล้ว ${item.paidMonths} งวด จากทั้งหมด ${item.totalMonths} งวดค่ะ 🌸`)}
                      className="py-2.5 px-3 rounded-2xl bg-[#F7F2E9] hover:bg-[#EFE8DD] text-[var(--ink)] font-bold text-xs cursor-pointer border-none transition-all active:scale-98 flex items-center justify-center gap-1.5"
                    >
                      <History size={15} />
                      ประวัติการชำระ
                    </button>

                    <button
                      onClick={() => handleQuickPay(item)}
                      disabled={item.paidMonths >= item.totalMonths}
                      className={`py-2.5 px-3 rounded-2xl font-bold text-xs cursor-pointer border-none shadow-sm transition-all active:scale-98 flex items-center justify-center gap-1.5 ${
                        item.paidMonths >= item.totalMonths
                          ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                          : "bg-[var(--pastel-yellow)] hover:bg-[#FDD043] text-[var(--ink)]"
                      }`}
                    >
                      <CreditCard size={15} />
                      จ่ายค่างวด
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* Add / Edit Installment Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm p-5 shadow-2xl border border-[var(--line)] animate-scale-up max-h-[90vh] overflow-y-auto">
            <h2 className="text-lg font-bold text-[var(--ink)] font-itim mb-3 flex items-center gap-2">
              <span>{editingItem ? "✏️ แก้ไขรายการผ่อน" : "➕ เพิ่มรายการผ่อนใหม่"}</span>
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ไอคอน & ชื่อรายการ</label>
                <div className="flex gap-2">
                  <select
                    value={icon}
                    onChange={e => setIcon(e.target.value)}
                    className="p-2 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-base"
                  >
                    {["🍭", "🧺", "🚗", "📱", "💻", "🏠", "🏍️", "🐷", "🎒", "💍"].map(ic => (
                      <option key={ic} value={ic}>{ic}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="เช่น ผ่อนโทรศัพท์ iPhone 16"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="flex-1 p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] font-medium focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ยอดเงินต้น (บาท)</label>
                  <input
                    type="number"
                    required
                    placeholder="36000"
                    value={totalAmount}
                    onChange={e => setTotalAmount(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">จำนวนงวด (เดือน)</label>
                  <input
                    type="number"
                    required
                    placeholder="12"
                    value={totalMonths}
                    onChange={e => setTotalMonths(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">ค่างวดต่อเดือน (บาท)</label>
                  <input
                    type="number"
                    placeholder="คำนวณให้อัตโนมัติ"
                    value={monthlyPayment}
                    onChange={e => setMonthlyPayment(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">จ่ายไปแล้ว (งวด)</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={paidMonths}
                    onChange={e => setPaidMonths(e.target.value)}
                    className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs font-bold text-[var(--ink)] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">เจ้าหนี้ / สถาบันการเงิน</label>
                <input
                  type="text"
                  placeholder="เช่น บัตรเครดิต KBank / พี่เปิ้ล"
                  value={creditor}
                  onChange={e => setCreditor(e.target.value)}
                  className="w-full p-2.5 bg-[#F8F5EE] rounded-xl border border-[var(--line)] text-xs text-[var(--ink)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--muted)] mb-1">วันที่คาดว่าจะผ่อนหมด</label>
                <input
                  type="text"
                  placeholder="เช่น 13 พ.ค. 2569"
                  value={expectedEndDate}
                  onChange={e => setExpectedEndDate(e.target.value)}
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
                {editingItem && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("ต้องการลบรายการผ่อนนี้ใช่ไหมคะ?")) {
                        onDeleteInstallment(editingItem.id);
                        setIsFormOpen(false);
                      }
                    }}
                    className="p-2.5 bg-red-50 text-red-600 rounded-xl font-semibold cursor-pointer border border-red-200"
                    title="ลบรายการ"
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
