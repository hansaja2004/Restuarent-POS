const fs = require('fs');
let content = fs.readFileSync('components/dashboard-client.tsx', 'utf8');

// 1. Add recordCashDrop to imports if not there
if (!content.includes('recordCashDrop')) {
  content = content.replace(
    /import \{ resetDashboard \} from '@\/app\/actions\/settings';/,
    "import { resetDashboard } from '@/app/actions/settings';\nimport { recordCashDrop } from '@/app/actions/orders';"
  );
}

// 2. Add state variables inside DashboardClient
if (!content.includes('showCashDropModal')) {
  content = content.replace(
    /const \[searchQuery, setSearchQuery\] = useState\(''\);/,
    "const [searchQuery, setSearchQuery] = useState('');\n  const [showCashDropModal, setShowCashDropModal] = useState(false);\n  const [cashDropAmount, setCashDropAmount] = useState('');\n  const [cashDropReason, setCashDropReason] = useState('Bank Deposit');\n  const [isSubmittingCashDrop, setIsSubmittingCashDrop] = useState(false);"
  );
}

// 3. Add handleCashDropSubmit after handleExportExcel
if (!content.includes('handleCashDropSubmit')) {
  content = content.replace(
    /XLSX\.writeFile\(wb, \EOD_Report_\$\{new Date\(\)\.toISOString\(\)\.split\('T'\)\[0\]\}\.xlsx\\);\n  \};\n/,
    "XLSX.writeFile(wb, \Daily_Report_\.xlsx\);\n  };\n\n  const handleCashDropSubmit = async (e: React.FormEvent) => {\n    e.preventDefault();\n    const amount = parseFloat(cashDropAmount);\n    if (isNaN(amount) || amount <= 0) {\n      alert('Please enter a valid amount.');\n      return;\n    }\n    setIsSubmittingCashDrop(true);\n    const res = await recordCashDrop(amount, cashDropReason);\n    setIsSubmittingCashDrop(false);\n    \n    if (res.error) {\n      alert(res.error);\n    } else {\n      setShowCashDropModal(false);\n      setCashDropAmount('');\n      alert(\Successfully recorded a cash drop of Rs. \\);\n      window.location.reload();\n    }\n  };\n"
  );
}

// 4. Add the button next to Export Report
if (!content.includes('Record Cash Drop')) {
  content = content.replace(
    /<Download size=\{14\} \/> Export Report\n\s*<\/button>/,
    "<Download size={14} /> Export Report\n              </button>\n              <button\n                onClick={() => setShowCashDropModal(true)}\n                className=\"px-4 py-2 bg-amber-500 text-white font-semibold text-sm rounded-lg hover:bg-amber-600 transition-all shadow flex items-center gap-2\"\n              >\n                <Banknote size={14} /> Record Cash Drop\n              </button>"
  );
}

// 5. Add the modal at the very end of the component (before the final closing div)
if (!content.includes('Cash Drop Modal')) {
  // Find the last closing div of the component
  const modalJSX = \n      {/* Cash Drop Modal */}\n      {showCashDropModal && (\n        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">\n          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-[440px] p-6 space-y-4">\n            <h2 className="text-xl font-bold text-amber-600 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">\n              <Banknote size={20} /> Record Cash Drop\n            </h2>\n            <p className="text-sm text-gray-500 dark:text-gray-400">\n              Use this to record cash taken out of the drawer during business hours.\n            </p>\n            <form onSubmit={handleCashDropSubmit} className="space-y-4">\n              <div>\n                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Amount Taken (Rs.) *</label>\n                <input\n                  type="number"\n                  step="0.01"\n                  required\n                  autoFocus\n                  className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-mono font-bold"\n                  value={cashDropAmount}\n                  onChange={(e) => setCashDropAmount(e.target.value)}\n                />\n              </div>\n              <div>\n                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Reason *</label>\n                <select\n                  required\n                  value={cashDropReason}\n                  onChange={(e) => setCashDropReason(e.target.value)}\n                  className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"\n                >\n                  <option value="Bank Deposit">Bank Deposit</option>\n                  <option value="Owner Withdrew">Owner Withdrew</option>\n                  <option value="Petty Cash Purchase">Petty Cash Purchase</option>\n                  <option value="Change Exchange">Change Exchange</option>\n                  <option value="Other">Other</option>\n                </select>\n              </div>\n              <div className="flex gap-3 pt-2">\n                <button\n                  type="button"\n                  onClick={() => setShowCashDropModal(false)}\n                  className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold transition-all"\n                >\n                  Cancel\n                </button>\n                <button\n                  type="submit"\n                  disabled={isSubmittingCashDrop}\n                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md transition-all disabled:opacity-50"\n                >\n                  {isSubmittingCashDrop ? 'Recording...' : 'Confirm Drop'}\n                </button>\n              </div>\n            </form>\n          </div>\n        </div>\n      )}\n    </div>\n  );\n}\n;

  content = content.replace(/\s*<\/div>\n\s*\);\n\}\s*$/, modalJSX);
}

fs.writeFileSync('components/dashboard-client.tsx', content);
console.log('done');
