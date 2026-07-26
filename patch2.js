const fs = require('fs');
let content = fs.readFileSync('components/dashboard-client.tsx', 'utf8');

// Fix mappedOrder
content = content.replace(
  /const mappedOrder = \{\s*orderNumber: o\.orderNumber \|\| \#\$\{o\.id\}\,\s*timestamp: o\.createdAt,\s*type: o\.orderType \|\| 'Takeaway',\s*total: parseFloat\(o\.totalAmount\),\s*items: o\.cartItems \|\| \[\],\s*paymentMethod: o\.paymentMethod \|\| 'Cash',\s*status: o\.status,\s*\};/g,
  'const mappedOrder = {\\n        orderNumber: o.orderNumber || #,\\n        timestamp: o.createdAt,\\n        type: o.orderType || \\'Takeaway\\',\\n        total: parseFloat(o.totalAmount),\\n        items: o.cartItems || [],\\n        paymentMethod: o.paymentMethod || \\'Cash\\',\\n        status: o.status,\\n        customerName: o.customerName,\\n      };\\n\\n      const printCashier = o.cashierName || session.username;'
);

// Fix print calls
content = content.replace(
  /printHTMLReceipt\(mappedOrder, config, session\.username, true\);/g,
  'printHTMLReceipt(mappedOrder, config, printCashier, true);'
);
content = content.replace(
  /compileReceiptESC\(mappedOrder, config, session\.username, true\);/g,
  'compileReceiptESC(mappedOrder, config, printCashier, true);'
);

// Fix flex shrinks
content = content.replace(
  /<div className="flex items-center gap-3">\\n\\s*<div className=\{\w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 \$\{bg\}\\}>\\n\\s*\{icon\}\\n\\s*<\/div>\\n\\s*<div>\\n\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">\{title\}<\/p>\\n\\s*<p className="text-xs text-gray-500 dark:text-gray-400">\{desc\}<\/p>\\n\\s*<\/div>\\n\\s*<\/div>\\n\\s*<div className="text-right">/g,
  '<div className="flex items-center gap-3 flex-1 min-w-0">\\n                          <div className={w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 }>\\n                            {icon}\\n                          </div>\\n                          <div className="min-w-0">\\n                            <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{title}</p>\\n                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{desc}</p>\\n                          </div>\\n                        </div>\\n                        <div className="text-right flex-shrink-0 ml-4">'
);

content = content.replace(
  /<div className="flex items-center gap-3">\\n\\s*<div className="w-10 h-10 rounded-full flex items-center justify-center bg-amber-100 dark:bg-amber-900\\/30 text-amber-600 dark:text-amber-400">\\n\\s*<Banknote size=\{20\} \/>\\n\\s*<\/div>\\n\\s*<div>\\n\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">Cash Deposited \\(Drops\\)<\/p>\\n\\s*<p className="text-xs text-gray-500 dark:text-gray-400">Removed from drawer<\/p>\\n\\s*<\/div>\\n\\s*<\/div>\\n\\s*<div className="text-right">/g,
  '<div className="flex items-center gap-3 flex-1 min-w-0">\\n                        <div className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">\\n                          <Banknote size={20} />\\n                        </div>\\n                        <div className="min-w-0">\\n                          <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">Cash Deposited (Drops)</p>\\n                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Removed from drawer</p>\\n                        </div>\\n                      </div>\\n                      <div className="text-right flex-shrink-0 ml-4">'
);

content = content.replace(
  /<div className="flex items-center gap-3">\\n\\s*<div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">\\n\\s*<Wallet size=\{20\} \/>\\n\\s*<\/div>\\n\\s*<div>\\n\\s*<p className="font-bold text-gray-900 dark:text-gray-100">Expected Cash In Drawer<\/p>\\n\\s*<p className="text-xs text-gray-500 dark:text-gray-400">Cash Payments minus Drops<\/p>\\n\\s*<\/div>\\n\\s*<\/div>\\n\\s*<div className="text-right">/g,
  '<div className="flex items-center gap-3 flex-1 min-w-0">\\n                        <div className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">\\n                          <Wallet size={20} />\\n                        </div>\\n                        <div className="min-w-0">\\n                          <p className="font-bold text-gray-900 dark:text-gray-100 truncate">Expected Cash In Drawer</p>\\n                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Cash Payments minus Drops</p>\\n                        </div>\\n                      </div>\\n                      <div className="text-right flex-shrink-0 ml-4">'
);

content = content.replace(
  /<div className="flex items-center justify-between mb-2">\\n\\s*<div className="flex items-center gap-3">\\n\\s*<div className=\{\w-10 h-10 rounded-full \$\{bgClass\} flex items-center justify-center transition-transform group-hover:scale-110\\}>\\n\\s*\{icon\}\\n\\s*<\/div>\\n\\s*<div>\\n\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">\{label\}<\/p>\\n\\s*<p className="text-xs text-gray-500 dark:text-gray-400">\{desc\}<\/p>\\n\\s*<\/div>\\n\\s*<\/div>\\n\\s*<div className="text-right">/g,
  '<div className="flex items-center justify-between mb-2">\\n                          <div className="flex items-center gap-3 flex-1 min-w-0">\\n                            <div className={w-10 h-10 flex-shrink-0 rounded-full  flex items-center justify-center transition-transform group-hover:scale-110}>\\n                              {icon}\\n                            </div>\\n                            <div className="min-w-0">\\n                              <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{label}</p>\\n                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{desc}</p>\\n                            </div>\\n                          </div>\\n                          <div className="text-right flex-shrink-0 ml-4">'
);

fs.writeFileSync('components/dashboard-client.tsx', content);
console.log('done');
