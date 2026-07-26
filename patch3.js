const fs = require('fs');
let lines = fs.readFileSync('components/dashboard-client.tsx', 'utf8').split('\n');

for (let i = 0; i < lines.length; i++) {
  // Fix 1: mappedOrder
  if (lines[i].includes('paymentMethod: o.paymentMethod || \\'Cash\\',')) {
    if (lines[i+1].includes('status: o.status,')) {
      if (!lines[i+2].includes('customerName')) {
        lines.splice(i+2, 0, '        customerName: o.customerName,');
      }
    }
  }
  
  if (lines[i].includes('if (config.printerType === \\'mock\\') {') && lines[i-1].includes('};')) {
    if (!lines[i-1].includes('printCashier')) {
      lines.splice(i, 0, '      const printCashier = o.cashierName || session.username;');
    }
  }

  // Fix print calls
  if (lines[i].includes('printHTMLReceipt(mappedOrder, config, session.username, true);')) {
    lines[i] = lines[i].replace('session.username', 'printCashier');
  }
  if (lines[i].includes('compileReceiptESC(mappedOrder, config, session.username, true);')) {
    lines[i] = lines[i].replace('session.username', 'printCashier');
  }

  // Fix flex alignments
  if (lines[i].includes('<div className="flex items-center gap-3">')) {
    // Payment breakdown
    if (lines[i+1] && lines[i+1].includes('rounded-full flex items-center justify-center transition-transform')) {
      lines[i] = lines[i].replace('<div className="flex items-center gap-3">', '<div className="flex items-center gap-3 flex-1 min-w-0">');
      lines[i+1] = lines[i+1].replace('rounded-full', 'flex-shrink-0 rounded-full');
      if (lines[i+4] && lines[i+4].includes('<div>')) {
        lines[i+4] = lines[i+4].replace('<div>', '<div className="min-w-0">');
        lines[i+5] = lines[i+5].replace('dark:text-gray-100">', 'dark:text-gray-100 truncate">');
        lines[i+6] = lines[i+6].replace('dark:text-gray-400">', 'dark:text-gray-400 truncate">');
      }
      if (lines[i+9] && lines[i+9].includes('<div className="text-right">')) {
        lines[i+9] = lines[i+9].replace('<div className="text-right">', '<div className="text-right flex-shrink-0 ml-4">');
      }
    }
    // Cash deposited
    else if (lines[i+1] && lines[i+1].includes('rounded-full flex items-center justify-center bg-amber-100')) {
      lines[i] = lines[i].replace('<div className="flex items-center gap-3">', '<div className="flex items-center gap-3 flex-1 min-w-0">');
      lines[i+1] = lines[i+1].replace('rounded-full', 'flex-shrink-0 rounded-full');
      if (lines[i+4] && lines[i+4].includes('<div>')) {
        lines[i+4] = lines[i+4].replace('<div>', '<div className="min-w-0">');
        lines[i+5] = lines[i+5].replace('dark:text-gray-100">', 'dark:text-gray-100 truncate">');
        lines[i+6] = lines[i+6].replace('dark:text-gray-400">', 'dark:text-gray-400 truncate">');
      }
      if (lines[i+9] && lines[i+9].includes('<div className="text-right">')) {
        lines[i+9] = lines[i+9].replace('<div className="text-right">', '<div className="text-right flex-shrink-0 ml-4">');
      }
    }
    // Expected cash
    else if (lines[i+1] && lines[i+1].includes('rounded-full flex items-center justify-center bg-gray-200')) {
      lines[i] = lines[i].replace('<div className="flex items-center gap-3">', '<div className="flex items-center gap-3 flex-1 min-w-0">');
      lines[i+1] = lines[i+1].replace('rounded-full', 'flex-shrink-0 rounded-full');
      if (lines[i+4] && lines[i+4].includes('<div>')) {
        lines[i+4] = lines[i+4].replace('<div>', '<div className="min-w-0">');
        lines[i+5] = lines[i+5].replace('dark:text-gray-100">', 'dark:text-gray-100 truncate">');
        lines[i+6] = lines[i+6].replace('dark:text-gray-400">', 'dark:text-gray-400 truncate">');
      }
      if (lines[i+9] && lines[i+9].includes('<div className="text-right">')) {
        lines[i+9] = lines[i+9].replace('<div className="text-right">', '<div className="text-right flex-shrink-0 ml-4">');
      }
    }
    // Order types
    else if (lines[i+1] && lines[i+1].includes('rounded-full ')) {
      lines[i] = lines[i].replace('<div className="flex items-center gap-3">', '<div className="flex items-center gap-3 flex-1 min-w-0">');
      lines[i+1] = lines[i+1].replace('rounded-full', 'flex-shrink-0 rounded-full');
      if (lines[i+4] && lines[i+4].includes('<div>')) {
        lines[i+4] = lines[i+4].replace('<div>', '<div className="min-w-0">');
        lines[i+5] = lines[i+5].replace('dark:text-gray-100">', 'dark:text-gray-100 truncate">');
        lines[i+6] = lines[i+6].replace('dark:text-gray-400">', 'dark:text-gray-400 truncate">');
      }
      if (lines[i+9] && lines[i+9].includes('<div className="text-right">')) {
        lines[i+9] = lines[i+9].replace('<div className="text-right">', '<div className="text-right flex-shrink-0 ml-4">');
      }
    }
  }
}

fs.writeFileSync('components/dashboard-client.tsx', lines.join('\\n'));
console.log('done');
