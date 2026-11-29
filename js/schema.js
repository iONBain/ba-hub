// Field definitions per tab. Drives forms. Keep headers in sync with apps-script/Config.gs.
const opts = (s) => s.split(',').map((x) => x.trim());

export const CATEGORIES = {
  note: opts('Banking,Investments,Insurance,Government,Work,Utilities,Shopping,Travel,Learning,Login,Link,ID / Number,Personal,Important'),
  task: opts('Personal,Work,Finance,Health,Hub,Others'),
  spend: opts('Food,Groceries,Travel,Fuel,Bills,Rent/EMI,Shopping,Health,Entertainment,Investments,Transfers,Others'),
  invest: opts('Mutual Fund,Stock,FD,PPF,EPF,NPS,Gold,Crypto,Insurance,Other'),
};
export const SPEND_ICON = { Food: '🍔', Groceries: '🛒', Travel: '🚆', Fuel: '⛽', Bills: '🧾', 'Rent/EMI': '🏠', Shopping: '🛍️', Health: '💊', Entertainment: '🎬', Investments: '📈', Transfers: '🔁', Others: '✨' };

export const TASK_FIELDS = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'description', label: 'Description', type: 'textarea' },
  { key: 'status', label: 'Status', type: 'select', options: ['Todo', 'Done', 'Cancelled'], default: 'Todo' },
  { key: 'priority', label: 'Priority', type: 'select', options: ['High', 'Medium', 'Low'], default: 'Medium' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES.task, default: 'Personal' },
  { key: 'due_date', label: 'Due date', type: 'date' },
  { key: 'recurring', label: 'Repeat', type: 'select', options: ['None', 'Daily', 'Weekly', 'Monthly'], default: 'None' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
];
export const NOTE_FIELDS = [
  { key: 'title', label: 'Title', type: 'text', required: true },
  { key: 'value', label: 'Value (link, ID, number, text…)', type: 'textarea', required: true },
  { key: 'tags', label: 'Tags', type: 'tags', options: CATEGORIES.note },
  { key: 'notes', label: 'Notes', type: 'textarea' },
  { key: 'pinned', label: 'Pin to top', type: 'checkbox' },
];
export const INVEST_FIELDS = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'type', label: 'Type', type: 'select', options: CATEGORIES.invest, default: 'Mutual Fund' },
  { key: 'platform', label: 'Platform', type: 'text' },
  { key: 'invested_amt', label: 'Invested (₹)', type: 'number', required: true },
  { key: 'current_value', label: 'Current value (₹)', type: 'number' },
  { key: 'units', label: 'Units', type: 'number' },
  { key: 'start_date', label: 'Start date', type: 'date' },
  { key: 'maturity_date', label: 'Maturity date', type: 'date' },
  { key: 'sip_amt', label: 'SIP amount (₹)', type: 'number' },
  { key: 'sip_day', label: 'SIP day of month', type: 'number' },
  { key: 'nominee', label: 'Nominee', type: 'text' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
];
// Card number + CVV are NOT here: they are encrypted in the browser (see modules/cards.js) and stored in `secure`.
export const CARD_FIELDS = [
  { key: 'nickname', label: 'Nickname', type: 'text', required: true },
  { key: 'bank', label: 'Bank', type: 'text' },
  { key: 'network', label: 'Network', type: 'select', options: ['Visa', 'Mastercard', 'RuPay', 'Amex', 'Other'], default: 'Visa' },
  { key: 'type', label: 'Type', type: 'select', options: ['Credit', 'Debit'], default: 'Credit' },
  { key: 'holder', label: 'Name on card', type: 'text' },
  { key: 'expiry', label: 'Expiry (MM/YY)', type: 'text' },
  { key: 'limit', label: 'Limit (₹)', type: 'number' },
  { key: 'bill_day', label: 'Bill day of month', type: 'number' },
  { key: 'due_day', label: 'Due day of month', type: 'number' },
  { key: 'annual_fee_date', label: 'Annual fee date', type: 'date' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
];
export const SPEND_FIELDS = [
  { key: 'datetime', label: 'Date & time', type: 'datetime', required: true },
  { key: 'amount', label: 'Amount (₹)', type: 'number', required: true },
  { key: 'type', label: 'Type', type: 'select', options: ['Debit', 'Credit'], default: 'Debit' },
  { key: 'merchant', label: 'Merchant', type: 'text' },
  { key: 'category', label: 'Category', type: 'select', options: CATEGORIES.spend, default: 'Others' },
  { key: 'account_or_card', label: 'Account / card (last 4)', type: 'text' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
  { key: 'reviewed', label: 'Reviewed', type: 'checkbox' },
];
