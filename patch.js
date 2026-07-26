const fs = require('fs');
let text = fs.readFileSync('components/dashboard-client.tsx', 'utf8');

// Fix 1: mappedOrder
text = text.replace(
  /const mappedOrder = \{\s*orderNumber: o.orderNumber \|\| \#\$\{o.id\}\,\s*timestamp: o.createdAt,\s*type: o.orderType \|\| 'Takeaway',\s*total: parseFloat\(o.totalAmount\),\s*items: o.cartItems \|\| \[\],\s*paymentMethod: o.paymentMethod \|\| 'Cash',\s*status: o.status,\s*\};/g,
  const mappedOrder = {
        orderNumber: o.orderNumber || \#\\,
        timestamp: o.createdAt,
        type: o.orderType || 'Takeaway',
        total: parseFloat(o.totalAmount),
        items: o.cartItems || [],
        paymentMethod: o.paymentMethod || 'Cash',
        status: o.status,
        customerName: o.customerName,
      };
      const printCashier = o.cashierName || session.username;
);

// Fix 2: printHTMLReceipt call
text = text.replace(
  /printHTMLReceipt\(mappedOrder, config, session.username, true\);/g,
  printHTMLReceipt(mappedOrder, config, printCashier, true);
);

// Fix 3: compileReceiptESC call
text = text.replace(
  /const bytes = compileReceiptESC\(mappedOrder, config, session.username, true\);/g,
  const bytes = compileReceiptESC(mappedOrder, config, printCashier, true);
);

// Fix 4: Payment Breakdown Alignment
text = text.replace(
  /<div className="flex items-center gap-3">\\s*<div className=\{\w-10 h-10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 \$\{bg\}\\}>\\s*\{icon\}\\s*<\/div>\\s*<div>\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">\{title\}<\/p>\\s*<p className="text-xs text-gray-500 dark:text-gray-400">\{desc\}<\/p>\\s*<\/div>\\s*<\/div>\\s*<div className="text-right">/g,
  \<div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className={\\\w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center transition-transform group-hover:scale-110 \\\\}>
                            {icon}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{title}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{desc}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-4">\
);

// Fix 5: Cash Deposited Alignment
text = text.replace(
  /<div className="flex items-center gap-3">\\s*<div className="w-10 h-10 rounded-full flex items-center justify-center bg-amber-100 dark:bg-amber-900\/30 text-amber-600 dark:text-amber-400">\\s*<Banknote size=\{20\} \/>\\s*<\/div>\\s*<div>\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">Cash Deposited \(Drops\)<\/p>\\s*<p className="text-xs text-gray-500 dark:text-gray-400">Removed from drawer<\/p>\\s*<\/div>\\s*<\/div>\\s*<div className="text-right">/g,
  \<div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400">
                          <Banknote size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">Cash Deposited (Drops)</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Removed from drawer</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">\
);

// Fix 6: Expected Cash Alignment
text = text.replace(
  /<div className="flex items-center gap-3">\\s*<div className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">\\s*<Wallet size=\{20\} \/>\\s*<\/div>\\s*<div>\\s*<p className="font-bold text-gray-900 dark:text-gray-100">Expected Cash In Drawer<\/p>\\s*<p className="text-xs text-gray-500 dark:text-gray-400">Cash Payments minus Drops<\/p>\\s*<\/div>\\s*<\/div>\\s*<div className="text-right">/g,
  \<div className="flex items-center gap-3 flex-1 min-w-0">
                        <div className="w-10 h-10 flex-shrink-0 rounded-full flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                          <Wallet size={20} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-900 dark:text-gray-100 truncate">Expected Cash In Drawer</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Cash Payments minus Drops</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-4">\
);

// Fix 7: Order Types Alignment
text = text.replace(
  /<div className="flex items-center justify-between mb-2">\\s*<div className="flex items-center gap-3">\\s*<div className=\{\w-10 h-10 rounded-full \$\{bgClass\} flex items-center justify-center transition-transform group-hover:scale-110\\}>\\s*\{icon\}\\s*<\/div>\\s*<div>\\s*<p className="font-semibold text-gray-900 dark:text-gray-100">\{label\}<\/p>\\s*<p className="text-xs text-gray-500 dark:text-gray-400">\{desc\}<\/p>\\s*<\/div>\\s*<\/div>\\s*<div className="text-right">/g,
  \<div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className={\\\w-10 h-10 flex-shrink-0 rounded-full \ flex items-center justify-center transition-transform group-hover:scale-110\\\}>
                              {icon}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-gray-900 dark:text-gray-100 truncate">{label}</p>
                              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{desc}</p>
                            </div>
                          </div>
                          <div className="text-right flex-shrink-0 ml-4">\
);

fs.writeFileSync('components/dashboard-client.tsx', text);
console.log('done');
