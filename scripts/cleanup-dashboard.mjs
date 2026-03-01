import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Try multiple paths
const possiblePaths = [
  path.resolve('app/dashboard/page.tsx'),
  '/vercel/share/v0-project/app/dashboard/page.tsx',
  '/vercel/path0/app/dashboard/page.tsx',
];

let filepath;
for (const p of possiblePaths) {
  if (fs.existsSync(p)) {
    filepath = p;
    break;
  }
}

if (!filepath) {
  console.log('CWD:', process.cwd());
  console.log('CWD contents:', fs.readdirSync(process.cwd()));
  throw new Error('Cannot find app/dashboard/page.tsx');
}

console.log('Using filepath:', filepath);

let lines = fs.readFileSync(filepath, 'utf-8').split('\n');
console.log('Total lines before:', lines.length);

// 1. Find and remove orphaned users tab block
let markerLine = -1;
let buttaAILine = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('users-tab-final-marker')) {
    markerLine = i;
  }
  if (lines[i].includes('Butta AI Tab') && markerLine >= 0 && buttaAILine < 0) {
    buttaAILine = i;
  }
}

if (markerLine >= 0 && buttaAILine >= 0) {
  console.log(`Marker at line ${markerLine + 1}, Butta AI at line ${buttaAILine + 1}`);
  console.log(`Removing ${buttaAILine - markerLine} orphaned lines`);
  lines = [...lines.slice(0, markerLine), '', ...lines.slice(buttaAILine)];
} else {
  console.log('WARNING: Could not find orphan block markers. markerLine:', markerLine, 'buttaAILine:', buttaAILine);
}

let content = lines.join('\n');
console.log('Lines after orphan removal:', content.split('\n').length);

// 2. Remove "Time Before Butter" and "Time After Butter" - replace the metric array
const oldMetrics = `            {[
              { label: "Avg Session (overall)", value: "4m 12s", sub: "Aggregate across all users" },
              { label: "Time Before Butter", value: "2m 05s", sub: "Before extension opened" },
              { label: "Time After Butter", value: "1m 54s", sub: "After extension opened" },
              { label: "Avg Time: Rec to Action", value: "14.2s", sub: "From recommendation to action" },
            ].map`;

const newMetrics = `            {[
              { label: "Avg Product Page Time", value: "4m 12s", sub: "Baseline browsing depth across all users" },
              { label: "Avg Time: Rec to Cart", value: "14.2s", sub: "From recommendation to add-to-cart" },
              { label: "Decision Speed Multiplier", value: "3.9x", sub: "Faster with Butter vs without" },
            ].map`;

if (content.includes(oldMetrics)) {
  content = content.replace(oldMetrics, newMetrics);
  console.log('Replaced session timing metrics');
} else {
  console.log('WARNING: Could not find old session timing metrics');
}

// 3. Remove Decision Speed Trend from User-Level Metrics
// Replace the 3-col grid with 2-col and remove the Decision Speed Trend card
const trendMarker = `<span className="text-[10px] font-medium text-muted-foreground">Decision Speed Trend</span>`;
if (content.includes(trendMarker)) {
  // Find the Decision Speed Trend card start (its parent <div>)
  const trendIdx = content.indexOf(trendMarker);
  
  // Go backwards to find the opening <div of this card
  const beforeTrend = content.substring(0, trendIdx);
  const cardStart = beforeTrend.lastIndexOf('<div className="rounded-xl border border-border bg-card p-4">');
  
  // Find "Getting faster over time" which is near the end of this card
  const endTextMarker = 'Getting faster over time';
  const endTextIdx = content.indexOf(endTextMarker, trendIdx);
  
  if (cardStart >= 0 && endTextIdx >= 0) {
    // Find the closing </div> of the card after the end text
    let searchFrom = endTextIdx;
    // The pattern is: </p>\n            </div>\n          </div>
    // We need to find the card's closing </div>
    const afterEnd = content.substring(searchFrom);
    // Find 2 closing divs after "Getting faster over time</p>"
    const closingPattern = '</p>\n            </div>';
    const closeIdx = afterEnd.indexOf(closingPattern);
    
    if (closeIdx >= 0) {
      const cardEnd = searchFrom + closeIdx + closingPattern.length;
      // Also remove the preceding newline before the card
      let actualStart = cardStart;
      if (content[cardStart - 1] === '\n') actualStart--;
      
      content = content.substring(0, actualStart) + content.substring(cardEnd);
      console.log('Removed Decision Speed Trend card');
    }
  }
  
  // Update grid from 3-col to 2-col
  content = content.replace(
    'grid grid-cols-2 gap-3 lg:grid-cols-3',
    'grid grid-cols-1 gap-3 sm:grid-cols-2'
  );
} else {
  console.log('WARNING: Could not find Decision Speed Trend');
}

// 4. Update grid for session metrics from 4-col to 3-col
content = content.replace(
  'grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4',
  'grid grid-cols-1 gap-3 sm:grid-cols-3'
);

// 5. Remove "users" from activeTab type
content = content.replace(
  'useState<"dashboard" | "users" | "butta">("dashboard")',
  'useState<"dashboard" | "butta">("dashboard")'
);

// Write back
fs.writeFileSync(filepath, content, 'utf-8');
console.log('Final line count:', content.split('\n').length);
console.log('Done!');
