import type { Category } from '../types';

export const defaultCategories: Category[] = [
  // 支出类别
  { id: 'food', name: '餐饮', type: 'expense', icon: '🍔' },
  { id: 'transport', name: '交通', type: 'expense', icon: '🚗' },
  { id: 'shopping', name: '购物', type: 'expense', icon: '🛍️' },
  { id: 'entertainment', name: '娱乐', type: 'expense', icon: '🎮' },
  { id: 'housing', name: '居住', type: 'expense', icon: '🏠' },
  { id: 'medical', name: '医疗', type: 'expense', icon: '🏥' },
  { id: 'education', name: '教育', type: 'expense', icon: '📚' },
  { id: 'other-expense', name: '其他支出', type: 'expense', icon: '📝' },
  // 收入类别
  { id: 'salary', name: '工资', type: 'income', icon: '💰' },
  { id: 'bonus', name: '奖金', type: 'income', icon: '🎁' },
  { id: 'investment', name: '投资', type: 'income', icon: '📈' },
  { id: 'gift', name: '礼金', type: 'income', icon: '🧧' },
  { id: 'other-income', name: '其他收入', type: 'income', icon: '📝' },
];
