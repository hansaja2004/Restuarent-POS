const fs = require('fs');
let content = fs.readFileSync('components/dashboard-client.tsx', 'utf8');

// Normalize line endings to \n
content = content.replace(/\r\n/g, '\n');

// 1. Add Record Cash Drop button next to Export Report
if (!content.includes('Record Cash Drop')) {
  content = content.replace(
    /<Download size=\{14\} \/> Export Report\n\s*<\/button>/,
    `<Download size={14} /> Export Report
            </button>
            <button
              onClick={() => setShowCashDropModal(true)}
              className="px-4 py-2 bg-amber-500 text-white font-semibold text-sm rounded-lg hover:bg-amber-600 transition-all shadow flex items-center gap-2"
            >
              <Banknote size={14} /> Record Cash Drop
            </button>`
  );
}

// 2. Add Cash Drops tab content
if (!content.includes("activeTab === 'cash-drops'")) {
  const tabContent = `      {activeTab === 'cash-drops' && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <Banknote size={18} className="text-amber-600" /> Cash Drops History
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600">
              <thead className="bg-gray-50 border-b border-gray-100 text-gray-700">
                <tr>
                  <th className="px-5 py-4 font-bold">Time</th>
                  <th className="px-5 py-4 font-bold">Reason</th>
                  <th className="px-5 py-4 font-bold text-right text-amber-600">Amount (Rs.)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {s.cashDrops && s.cashDrops.length > 0 ? (
                  s.cashDrops.map((drop, idx) => (
                    <tr key={idx} className="hover:bg-amber-50 transition-colors">
                      <td className="px-5 py-3 font-mono text-gray-900">
                        {new Date(drop.createdAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3 text-gray-900 font-semibold">
                        {drop.reason}
                      </td>
                      <td className="px-5 py-3 font-bold text-right text-amber-600">
                        Rs. {Number(drop.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-5 py-8 text-center text-gray-500 font-medium">
                      No cash drops recorded today.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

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
`;
  content = content.replace(/\s*<\/div>\n\s*\);\n\}\s*$/, '\n' + tabContent);
}

fs.writeFileSync('components/dashboard-client.tsx', content);
console.log('done');
