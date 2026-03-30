import { useState, useEffect, useMemo } from 'react';
import type { Transaction, TransactionType } from './types';
import { defaultCategories } from './data/categories';
import { ImageUpload } from './components/ImageUpload';
import { ImagePreview } from './components/ImagePreview';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  BookOpen,
  TrendingUp,
  TrendingDown,
  Wallet,
  Pencil,
  LayoutList,
  FileText,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import './App.css';

interface GroupedTransactions {
  [key: string]: Transaction[];
}

interface ChartData {
  date: string;
  income: number;
  expense: number;
}

// 图标映射组件
const IconComponent = ({ icon: Icon, size = 20, className = '' }: { icon: LucideIcon; size?: number; className?: string }) => {
  return <Icon size={size} className={className} strokeWidth={1.5} />;
};

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [filterType, setFilterType] = useState<'all' | TransactionType>('all');
  const [receipts, setReceipts] = useState<string[]>([]);

  // 保存到 localStorage
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  // 根据类型过滤类别
  const filteredCategories = useMemo(
    () => defaultCategories.filter((c) => c.type === type),
    [type]
  );

  // 统计数据
  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions]);

  // 图表数据 - 最近7天
  const chartData = useMemo(() => {
    const data: ChartData[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayTransactions = transactions.filter((t) => t.date === dateStr);

      const income = dayTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      const expense = dayTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      data.push({
        date: `${d.getMonth() + 1}/${d.getDate()}`,
        income,
        expense,
      });
    }
    return data;
  }, [transactions]);

  // 过滤后的交易记录
  const filteredTransactions = useMemo(() => {
    let filtered = transactions;
    if (filterType !== 'all') {
      filtered = filtered.filter((t) => t.type === filterType);
    }
    return filtered.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [transactions, filterType]);

  // 按月份分组
  const groupedTransactions = useMemo(() => {
    const grouped: GroupedTransactions = {};
    filteredTransactions.forEach((t) => {
      const date = new Date(t.date);
      const key = `${date.getFullYear()}年${date.getMonth() + 1}月`;
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(t);
    });
    return grouped;
  }, [filteredTransactions]);

  // 添加交易
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !category) return;

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount: parseFloat(amount),
      type,
      category,
      description,
      date,
      receipts: receipts.length > 0 ? receipts : undefined,
    };

    setTransactions([...transactions, newTransaction]);
    setAmount('');
    setDescription('');
    setReceipts([]);
  };

  // 删除交易
  const handleDelete = (id: string) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  // 获取类别信息
  const getCategoryInfo = (categoryId: string) => {
    return defaultCategories.find((c) => c.id === categoryId);
  };

  // 格式化金额
  const formatAmount = (amount: number, type: TransactionType) => {
    const sign = type === 'income' ? '+' : '-';
    return `${sign}¥${amount.toFixed(2)}`;
  };

  // 格式化日期
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}/${date.getDate()}`;
  };

  // 获取星期几
  const getWeekday = (dateStr: string) => {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return weekdays[new Date(dateStr).getDay()];
  };

  // 自定义 Tooltip
  const CustomTooltip = ({ active, payload, label }: {
    active?: boolean;
    payload?: Array<{ value: number; dataKey: string }>;
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="tooltip-date">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className={`tooltip-value ${entry.dataKey}`}>
              {entry.dataKey === 'income' ? '收入' : '支出'}: ¥{entry.value.toFixed(2)}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-icon">
          <BookOpen size={32} strokeWidth={1.5} />
        </div>
        <h1>我的账本</h1>
        <p className="header-subtitle">Personal Accounting</p>
      </header>

      <section className="stats-section">
        <div className="stat-card income">
          <div className="stat-icon">
            <TrendingUp size={18} />
          </div>
          <span className="stat-label">Income</span>
          <span className="stat-value">+{stats.income.toFixed(2)}</span>
        </div>
        <div className="stat-card expense">
          <div className="stat-icon">
            <TrendingDown size={18} />
          </div>
          <span className="stat-label">Expense</span>
          <span className="stat-value">-{stats.expense.toFixed(2)}</span>
        </div>
        <div className="stat-card balance">
          <div className="stat-icon">
            <Wallet size={18} />
          </div>
          <span className="stat-label">Balance</span>
          <span className="stat-value">
            {stats.balance >= 0 ? '+' : ''}{stats.balance.toFixed(2)}
          </span>
        </div>
      </section>

      {/* 趋势图表 */}
      <section className="chart-section">
        <div className="section-header">
          <div className="section-icon-wrap chart-icon">
            <TrendingUp size={18} />
          </div>
          <h2 className="section-title">收支趋势</h2>
          <span className="chart-period">近7天</span>
        </div>
        <div className="chart-container">
          {transactions.length === 0 ? (
            <div className="chart-empty">
              <FileText size={32} className="empty-chart-icon" />
              <span>暂无数据</span>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2D5A3D" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#2D5A3D" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B3A3A" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#8B3A3A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8E4DE" vertical={false} />
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8B7D6B', fontSize: 11, fontFamily: 'DM Mono' }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#8B7D6B', fontSize: 10, fontFamily: 'DM Mono' }}
                  tickFormatter={(value) => value > 0 ? `¥${value}` : ''}
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="income"
                  stroke="#2D5A3D"
                  strokeWidth={2}
                  fill="url(#incomeGradient)"
                  dot={{ fill: '#2D5A3D', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, fill: '#2D5A3D' }}
                />
                <Area
                  type="monotone"
                  dataKey="expense"
                  stroke="#8B3A3A"
                  strokeWidth={2}
                  fill="url(#expenseGradient)"
                  dot={{ fill: '#8B3A3A', strokeWidth: 2, r: 3 }}
                  activeDot={{ r: 5, fill: '#8B3A3A' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="chart-legend">
          <div className="legend-item">
            <span className="legend-dot income"></span>
            <span className="legend-label">收入</span>
          </div>
          <div className="legend-item">
            <span className="legend-dot expense"></span>
            <span className="legend-label">支出</span>
          </div>
        </div>
      </section>

      <section className="form-section">
        <div className="section-header">
          <div className="section-icon-wrap form-icon">
            <Pencil size={18} />
          </div>
          <h2 className="section-title">记一笔</h2>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="type-selector-wrapper">
              <button
                type="button"
                className={type === 'expense' ? 'active' : ''}
                onClick={() => {
                  setType('expense');
                  setCategory('');
                }}
              >
                <span>支出</span>
              </button>
              <button
                type="button"
                className={type === 'income' ? 'active' : ''}
                onClick={() => {
                  setType('income');
                  setCategory('');
                }}
              >
                <span>收入</span>
              </button>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>金额</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
                required
              />
            </div>
            <div className="form-group">
              <label>日期</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>分类</label>
            <div className="category-grid">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={`category-item ${category === cat.id ? 'active' : ''}`}
                  onClick={() => setCategory(cat.id)}
                >
                  <span className="icon">
                    <IconComponent icon={cat.IconComponent} size={22} />
                  </span>
                  <span className="name">{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>备注</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="添加备注..."
            />
          </div>

          <div className="form-group">
            <label>凭证图片</label>
            <ImageUpload
              images={receipts}
              onImagesChange={setReceipts}
              maxImages={5}
            />
          </div>

          <button type="submit" className="submit-btn">
            保存记录
          </button>
        </form>
      </section>

      <section className="list-section">
        <div className="list-header">
          <div className="section-header" style={{ marginBottom: 0, flex: 1 }}>
            <div className="section-icon-wrap list-icon">
              <LayoutList size={18} />
            </div>
            <h2 className="section-title">收支明细</h2>
          </div>
          <div className="filter-tabs">
            <button
              className={filterType === 'all' ? 'active' : ''}
              onClick={() => setFilterType('all')}
            >
              全部
            </button>
            <button
              className={filterType === 'expense' ? 'active' : ''}
              onClick={() => setFilterType('expense')}
            >
              支出
            </button>
            <button
              className={filterType === 'income' ? 'active' : ''}
              onClick={() => setFilterType('income')}
            >
              收入
            </button>
          </div>
        </div>

        <div className="transaction-list">
          {filteredTransactions.length === 0 ? (
            <div className="empty-state">
              <div className="empty-illustration">
                <FileText size={40} />
              </div>
              <p className="empty-text">暂无记录，记第一笔账吧</p>
            </div>
          ) : (
            Object.entries(groupedTransactions).map(([month, monthTransactions]) => (
              <div key={month}>
                <div className="month-divider">
                  <span className="month-label">{month}</span>
                </div>
                {monthTransactions.map((transaction) => {
                  const catInfo = getCategoryInfo(transaction.category);
                  const CatIcon = catInfo?.IconComponent || FileText;
                  return (
                    <div
                      key={transaction.id}
                      className={`transaction-item ${transaction.type}`}
                    >
                      <div className="transaction-icon">
                        <CatIcon size={20} />
                      </div>
                      <div className="transaction-details">
                        <div className="transaction-category">
                          {catInfo?.name || transaction.category}
                        </div>
                        {transaction.description && (
                          <div className="transaction-desc">
                            {transaction.description}
                          </div>
                        )}
                        <ImagePreview images={transaction.receipts || []} />
                      </div>
                      <div className="transaction-meta">
                        <span className={`transaction-amount ${transaction.type}`}>
                          {formatAmount(transaction.amount, transaction.type)}
                        </span>
                        <span className="transaction-date">
                          {formatDate(transaction.date)} {getWeekday(transaction.date)}
                        </span>
                      </div>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(transaction.id)}
                        title="删除"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  );
                })}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
