export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: string;
  description: string;
  date: string;
  receipts?: string[]; // Base64 编码的图片数组
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
}
