import { useState, useEffect, useMemo } from 'react';
import type { Transaction, TransactionType } from './types';
import { defaultCategories } from './data/categories';
import './App.css';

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
    };

    setTransactions([...transactions, newTransaction]);
    setAmount('');
    setDescription('');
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
    return date.toLocaleDateString('zh-CN', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="app">
      <header className="header">
        <h1>💰 记账本</h1>
        <p>记录每一笔收支</p>
      </header>

      <section className="stats-section">
        <div className="stat-card income">
          <span className="stat-label">收入</span>
          <span className="stat-value">+¥{stats.income.toFixed(2)}</span>
        </div>
        <div className="stat-card expense">
          <span className="stat-label">支出</span>
          <span className="stat-value">-¥{stats.expense.toFixed(2)}</span>
        </div>
        <div className="stat-card balance">
          <span className="stat-label">结余</span>
          <span className="stat-value">
            {stats.balance >= 0 ? '+' : ''}¥{stats.balance.toFixed(2)}
          </span>
        </div>
      </section>

      <section className="form-section">
        <h2>记一笔</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group type-selector">
              <button
                type="button"
                className={type === 'expense' ? 'active' : ''}
                onClick={() => {
                  setType('expense');
                  setCategory('');
                }}
              >
                支出
              </button>
              <button
                type="button"
                className={type === 'income' ? 'active' : ''}
                onClick={() => {
                  setType('income');
                  setCategory('');
                }}
              >
                收入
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
            <label>类别</label>
            <div className="category-grid">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className={category === cat.id ? 'active' : ''}
                  onClick={() => setCategory(cat.id)}
                >
                  <span className="icon">{cat.icon}</span>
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
              placeholder="添加备注（可选）"
            />
          </div>

          <button type="submit" className="submit-btn">
            保存
          </button>
        </form>
      </section>

      <section className="list-section">
        <div className="list-header">
          <h2>收支明细</h2>
          <div className="filter-buttons">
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
              <span className="empty-icon">📋</span>
              <p>暂无记录</p>
            </div>
          ) : (
            filteredTransactions.map((transaction) => {
              const catInfo = getCategoryInfo(transaction.category);
              return (
                <div
                  key={transaction.id}
                  className={`transaction-item ${transaction.type}`}
                >
                  <div className="transaction-icon">
                    {catInfo?.icon || '📝'}
                  </div>
                  <div className="transaction-info">
                    <span className="transaction-category">
                      {catInfo?.name || transaction.category}
                    </span>
                    {transaction.description && (
                      <span className="transaction-desc">
                        {transaction.description}
                      </span>
                    )}
                  </div>
                  <div className="transaction-meta">
                    <span
                      className={`transaction-amount ${transaction.type}`}
                    >
                      {formatAmount(transaction.amount, transaction.type)}
                    </span>
                    <span className="transaction-date">
                      {formatDate(transaction.date)}
                    </span>
                  </div>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(transaction.id)}
                    title="删除"
                  >
                    ×
                  </button>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}

export default App;
