export interface Transaction {
  id: string;
  kind: 'income' | 'expense' | 'transfer';
  amount: number;
  date: string;
  time?: string;
  note?: string;
  ref?: string;
  category?: string;
  nature?: string;
  accountId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  photo?: string | null;
  favorite?: boolean;
  createdAt: number;
}

export interface Account {
  id: string;
  name: string;
  icon: string;
  groupId: string;
  initialBalance: number;
}

export interface AccountGroup {
  id: string;
  name: string;
}

export interface Installment {
  id: string;
  title: string;
  icon: string;
  totalAmount: number; // เงินต้น
  paidAmount: number; // จ่ายไปแล้ว
  monthlyPayment: number; // ค่างวดต่อเดือน
  totalMonths: number; // จำนวนงวดทั้งหมด
  paidMonths: number; // จ่ายแล้วกี่งวด
  creditor: string; // เจ้าหนี้
  lastPaidDate: string; // จ่ายล่าสุด
  expectedEndDate: string; // วันที่คาดว่าจะผ่อนหมด
  status: 'active' | 'completed';
  createdAt: number;
}

export interface SavingsGoal {
  id: string;
  title: string;
  icon: string;
  targetAmount: number; // เป้าหมาย
  currentAmount: number; // ออมได้แล้ว
  walletId: string; // จากกระเป๋า
  totalSlots: number; // จำนวนช่องตาราง เช่น 20 ช่อง
  slotAmount: number; // ยอดต่อช่อง เช่น 5000
  filledSlots: number[]; // index ของช่องที่แตะบันทึกแล้ว [0, 1, 2...]
  status: 'active' | 'completed';
  createdAt: number;
}

export interface BudgetPlan {
  id: string;
  title: string;
  period: 'monthly' | 'weekly';
  totalBudget: number; // งบประมาณที่ตั้งไว้
  spent: number; // ใช้ไปแล้ว
  categories: string[]; // หมวดหมู่ที่อยู่ในงบนี้
  startDate: string;
  endDate: string;
  createdAt: number;
}

export interface DebtLoan {
  id: string;
  type: 'lend' | 'borrow'; // 'lend' = ให้ยืม (ลูกหนี้เรา), 'borrow' = ยืมมา (เราเป็นลูกหนี้)
  personName: string; // ชื่อลูกหนี้/เจ้าหนี้
  amount: number; // ยอดเงิน
  paidAmount: number; // คืนแล้ว
  date: string; // วันที่ยืม/ให้ยืม
  dueDate: string; // กำหนดคืน
  note?: string;
  status: 'active' | 'settled';
  createdAt: number;
}

export interface CategoryStructure {
  income: {
    regular: string[];
    irregular: string[];
    other: string[];
  };
  expense: {
    fixed: string[];
    variable: string[];
    irregular: string[];
    other: string[];
  };
}

export interface AppSettings {
  budget: number;
  budgetDay: number;
  budgetWeek: number;
  actualBalance: string;
  theme: string;
}

export interface UserData {
  accountGroups: AccountGroup[];
  accounts: Account[];
  categories: CategoryStructure;
  categoryIcons: Record<string, string>;
  customIcons: string[];
  settings: AppSettings;
  installments?: Installment[];
  savingsGoals?: SavingsGoal[];
  budgets?: BudgetPlan[];
  debtLoans?: DebtLoan[];
}

