const fs = require('fs');
let content = fs.readFileSync('components/dashboard-client.tsx', 'utf8');

if (!content.includes('recordCashDrop')) {
  content = content.replace(
    "import { resetDashboard } from '@/app/actions/settings';",
    "import { resetDashboard } from '@/app/actions/settings';\nimport { recordCashDrop } from '@/app/actions/orders';"
  );
}

if (!content.includes('showCashDropModal')) {
  content = content.replace(
    "const [searchQuery, setSearchQuery] = useState('');",
    "const [searchQuery, setSearchQuery] = useState('');\n  const [showCashDropModal, setShowCashDropModal] = useState(false);\n  const [cashDropAmount, setCashDropAmount] = useState('');\n  const [cashDropReason, setCashDropReason] = useState('Bank Deposit');\n  const [isSubmittingCashDrop, setIsSubmittingCashDrop] = useState(false);"
  );
}

if (!content.includes('handleCashDropSubmit')) {
  const exportTarget = "XLSX.writeFile(wb, \EOD_Report_\.xlsx\);\n  };";
  const exportReplace = "XLSX.writeFile(wb, \EOD_Report_\.xlsx\);\n  };\n\n  const handleCashDropSubmit = async (e: React.FormEvent) => {\n    e.preventDefault();\n    const amount = parseFloat(cashDropAmount);\n    if (isNaN(amount) || amount <= 0) {\n      alert('Please enter a valid amount.');\n      return;\n    }\n    setIsSubmittingCashDrop(true);\n    const res = await recordCashDrop(amount, cashDropReason);\n    setIsSubmittingCashDrop(false);\n    \n    if (res.error) {\n      alert(res.error);\n    } else {\n      setShowCashDropModal(false);\n      setCashDropAmount('');\n      alert(\Successfully recorded a cash drop of Rs. \\);\n      window.location.reload();\n    }\n  };";
  content = content.replace(exportTarget, exportReplace);
}

if (!content.includes('Record Cash Drop')) {
  const btnTarget = "<Download size={14} /> Export Report\n            </button>";
  const btnReplace = "<Download size={14} /> Export Report\n            </button>\n            <button\n              onClick={() => setShowCashDropModal(true)}\n              className=\"px-4 py-2 bg-amber-500 text-white font-semibold text-sm rounded-lg hover:bg-amber-600 transition-all shadow flex items-center gap-2\"\n            >\n              <Banknote size={14} /> Record Cash Drop\n            </button>";
  content = content.replace(btnTarget, btnReplace);
}

if (!content.includes('Cash Drop Modal')) {
  const modalTarget = "    </div>\n  );\n}";
  const modalReplace = 
      {/* Cash Drop Modal */}
      {showCashDropModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-[440px] p-6 space-y-4">
            <h2 className="text-xl font-bold text-amber-600 flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
              <Banknote size={20} /> Record Cash Drop
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Use this to record cash taken out of the drawer during business hours.
            </p>
            <form onSubmit={handleCashDropSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Amount Taken (Rs.) *</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  autoFocus
                  className="w-full border border-gray-300 dark:border-gray-700 rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-mono font-bold"
                  value={cashDropAmount}
                  onChange={(e) => setCashDropAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Reason *</label>
                <select
                  required
                  value={cashDropReason}
                  onChange={(e) => setCashDropReason(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg p-2.5 text-sm focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
                >
                  <option value="Bank Deposit">Bank Deposit</option>
                  <option value="Owner Withdrew">Owner Withdrew</option>
                  <option value="Petty Cash Purchase">Petty Cash Purchase</option>
                  <option value="Change Exchange">Change Exchange</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCashDropModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCashDrop}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold shadow-md transition-all disabled:opacity-50"
                >
                  {isSubmittingCashDrop ? 'Recording...' : 'Confirm Drop'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
;
  content = content.replace(modalTarget, modalReplace);
}

fs.writeFileSync('components/dashboard-client.tsx', content);
console.log('done');
