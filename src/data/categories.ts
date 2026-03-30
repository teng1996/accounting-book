import type { Category } from '../types';
import {
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Gamepad2,
  Home,
  Stethoscope,
  GraduationCap,
  MoreHorizontal,
  Wallet,
  Gift,
  TrendingUp,
  Banknote,
  type LucideIcon,
} from 'lucide-react';

export interface CategoryWithIcon extends Omit<Category, 'icon'> {
  icon: string;
  IconComponent: LucideIcon;
}

export const defaultCategories: CategoryWithIcon[] = [
  // 支出类别
  { id: 'food', name: '餐饮', type: 'expense', icon: 'food', IconComponent: UtensilsCrossed },
  { id: 'transport', name: '交通', type: 'expense', icon: 'transport', IconComponent: Car },
  { id: 'shopping', name: '购物', type: 'expense', icon: 'shopping', IconComponent: ShoppingBag },
  { id: 'entertainment', name: '娱乐', type: 'expense', icon: 'entertainment', IconComponent: Gamepad2 },
  { id: 'housing', name: '居住', type: 'expense', icon: 'housing', IconComponent: Home },
  { id: 'medical', name: '医疗', type: 'expense', icon: 'medical', IconComponent: Stethoscope },
  { id: 'education', name: '教育', type: 'expense', icon: 'education', IconComponent: GraduationCap },
  { id: 'other-expense', name: '其他', type: 'expense', icon: 'other', IconComponent: MoreHorizontal },
  // 收入类别
  { id: 'salary', name: '工资', type: 'income', icon: 'salary', IconComponent: Wallet },
  { id: 'bonus', name: '奖金', type: 'income', icon: 'bonus', IconComponent: Gift },
  { id: 'investment', name: '投资', type: 'income', icon: 'investment', IconComponent: TrendingUp },
  { id: 'other-income', name: '其他', type: 'income', icon: 'other', IconComponent: Banknote },
];
