const fs = require('fs');
const path = require('path');

const replacements = [
  { regex: /\bbg-white\b/g, rep: "bg-white dark:bg-gray-900" },
  { regex: /\bbg-gray-50\b/g, rep: "bg-gray-50 dark:bg-gray-900" },
  { regex: /\bbg-gray-100\b/g, rep: "bg-gray-100 dark:bg-gray-800" },
  { regex: /\bbg-gray-200\b/g, rep: "bg-gray-200 dark:bg-gray-700" },
  
  { regex: /\bhover:bg-gray-50\b/g, rep: "hover:bg-gray-50 dark:hover:bg-gray-800" },
  { regex: /\bhover:bg-gray-100\b/g, rep: "hover:bg-gray-100 dark:hover:bg-gray-800" },
  { regex: /\bhover:bg-gray-200\b/g, rep: "hover:bg-gray-200 dark:hover:bg-gray-700" },

  { regex: /\btext-gray-900\b/g, rep: "text-gray-900 dark:text-gray-100" },
  { regex: /\btext-gray-800\b/g, rep: "text-gray-800 dark:text-gray-200" },
  { regex: /\btext-gray-700\b/g, rep: "text-gray-700 dark:text-gray-300" },
  { regex: /\btext-gray-600\b/g, rep: "text-gray-600 dark:text-gray-400" },
  { regex: /\btext-gray-500\b/g, rep: "text-gray-500 dark:text-gray-400" },
  
  { regex: /\bborder-gray-100\b/g, rep: "border-gray-100 dark:border-gray-800" },
  { regex: /\bborder-gray-200\b/g, rep: "border-gray-200 dark:border-gray-800" },
  { regex: /\bborder-gray-300\b/g, rep: "border-gray-300 dark:border-gray-700" },

  { regex: /\bbg-teal-50\b/g, rep: "bg-teal-50 dark:bg-teal-900/30" },
  { regex: /\bbg-teal-100\b/g, rep: "bg-teal-100 dark:bg-teal-900/50" },
  { regex: /\btext-teal-700\b/g, rep: "text-teal-700 dark:text-teal-400" },
];

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(function(file) {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) { 
      results = results.concat(walk(file));
    } else { 
      if (file.endsWith('.tsx') && !file.includes('node_modules')) {
        results.push(file);
      }
    }
  });
  return results;
}

const files = [...walk('app'), ...walk('components')];

files.forEach(file => {
  // Skip layout.tsx and sidebar.tsx as we already manually updated them or they need specific logic
  if (file.includes('layout.tsx') || file.includes('sidebar.tsx')) return;
  
  let content = fs.readFileSync(file, 'utf8');
  let original = content;
  
  replacements.forEach(({regex, rep}) => {
    // Only replace if not already replaced
    content = content.replace(regex, (match, offset, str) => {
       // look ahead to see if it already has dark:
       const nextChars = str.slice(offset + match.length, offset + match.length + 6);
       if (nextChars.includes('dark:')) return match;
       return rep;
    });
  });
  
  if (content !== original) {
    fs.writeFileSync(file, content);
    console.log('Updated:', file);
  }
});
