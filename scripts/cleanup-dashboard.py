#!/usr/bin/env python3
"""Remove orphaned Butter Users tab content and apply dashboard metric changes."""

import re

import os
import glob

# Find the file dynamically
for root_dir in ["/vercel/share/v0-project", "/vercel/path0", os.getcwd()]:
    test_path = os.path.join(root_dir, "app", "dashboard", "page.tsx")
    if os.path.exists(test_path):
        candidates = [test_path]
        break
else:
    # Brute force search
    candidates = glob.glob("/**/app/dashboard/page.tsx", recursive=True)
if not candidates:
    # Print debug info
    print(f"CWD: {os.getcwd()}")
    print(f"CWD contents: {os.listdir(os.getcwd())}")
    raise FileNotFoundError("Cannot find app/dashboard/page.tsx")
filepath = candidates[0]
print(f"Using filepath: {filepath}")
print(f"File exists: {os.path.exists(filepath)}")

with open(filepath, "r") as f:
    lines = f.readlines()

print(f"Total lines before: {len(lines)}")

# 1. Find the orphaned block boundaries
marker_line = None
butta_ai_line = None

for i, line in enumerate(lines):
    if "users-tab-final-marker" in line:
        marker_line = i
    if "Butta AI Tab" in line and marker_line is not None and butta_ai_line is None:
        butta_ai_line = i

print(f"Marker at line {marker_line + 1}, Butta AI Tab at line {butta_ai_line + 1}")
print(f"Removing {butta_ai_line - marker_line} orphaned lines")

# Remove the orphaned lines (marker_line through butta_ai_line - 1)
clean_lines = lines[:marker_line] + ["\n"] + lines[butta_ai_line:]

print(f"Total lines after orphan removal: {len(clean_lines)}")

# Join for text operations
content = "".join(clean_lines)

# 2. Remove "Time Before Butter" and "Time After Butter" from User Behavior section
# Replace the metric array with only the ones we want to keep
content = content.replace(
    '''            {[
              { label: "Avg Session (overall)", value: "4m 12s", sub: "Aggregate across all users" },
              { label: "Time Before Butter", value: "2m 05s", sub: "Before extension opened" },
              { label: "Time After Butter", value: "1m 54s", sub: "After extension opened" },
              { label: "Avg Time: Rec to Action", value: "14.2s", sub: "From recommendation to action" },
            ].map''',
    '''            {[
              { label: "Avg Product Page Time", value: "4m 12s", sub: "Baseline browsing depth across all users" },
              { label: "Avg Time: Rec to Cart", value: "14.2s", sub: "From recommendation to add-to-cart" },
              { label: "Decision Speed Multiplier", value: "3.9x", sub: "Faster with Butter vs without" },
            ].map'''
)

# Update grid from 4 columns to 3 since we have 3 items now
content = content.replace(
    '<div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">\n            {[\n              { label: "Avg Product Page Time"',
    '<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">\n            {[\n              { label: "Avg Product Page Time"'
)

# 3. Remove Decision Speed Trend chart from User-Level Metrics section
# Find and remove the Decision Speed Trend card
old_user_metrics = '''          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Butter Usage / Session</span>
              <p className="mt-1.5 text-2xl font-bold text-card-foreground">1.8x</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Avg times Butter opened per session</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Repeat Usage Rate</span>
              <p className="mt-1.5 text-2xl font-bold text-card-foreground">68.4%</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Users who use Butter on multiple visits</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Decision Speed Trend</span>'''

new_user_metrics = '''          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Butter Usage / Session</span>
              <p className="mt-1.5 text-2xl font-bold text-card-foreground">1.8x</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Avg times Butter opened per session</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <span className="text-[10px] font-medium text-muted-foreground">Repeat Usage Rate</span>
              <p className="mt-1.5 text-2xl font-bold text-card-foreground">68.4%</p>
              <p className="mt-0.5 text-[10px] text-muted-foreground">Users who use Butter on multiple visits</p>
            </div>
          </div>'''

if old_user_metrics in content:
    # Find end of Decision Speed Trend card
    idx = content.index(old_user_metrics)
    # Find the closing of the grid after Decision Speed Trend
    # We need to find the 3rd closing </div> after "Decision Speed Trend"
    trend_start = content.index('<span className="text-[10px] font-medium text-muted-foreground">Decision Speed Trend</span>', idx)
    # Find the closing </div> for the trend card and the grid
    # Count from trend_start to find proper closing
    remaining = content[trend_start:]
    # Find the pattern that closes the trend card div, then the grid div
    # The trend card has: <div> ... </div> (innermost) then </div> (card) then </div> (grid)
    # We need to remove from "Decision Speed Trend" card start through </div></div> (grid close)
    
    content = content.replace(old_user_metrics, new_user_metrics)
    
    # Now we need to remove the remaining Decision Speed Trend content
    # Find and remove from the chart content through the closing divs
    # After our replacement, there should be orphaned chart content
    # Let's find it by looking for the chart data that follows
    chart_pattern = '''              <div className="mt-1 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={[
                    { week: "W1", time: 22 },
                    { week: "W2", time: 18 },
                    { week: "W3", time: 15 },
                    { week: "W4", time: 14 },
                    { week: "W5", time: 12 },
                    { week: "W6", time: 11 },
                  ]}>'''
    
    if chart_pattern in content:
        chart_idx = content.index(chart_pattern)
        # Find the closing from chart through "Getting faster over time" text
        end_marker = '<p className="mt-0.5 text-[10px] text-muted-foreground">Getting faster over time</p>'
        if end_marker in content:
            end_idx = content.index(end_marker, chart_idx) + len(end_marker)
            # Also remove closing </div> tags for the card
            # After the end marker, we expect: \n            </div>\n
            after = content[end_idx:]
            # Remove up to and including the next </div>
            close_div = "\n            </div>"
            if after.startswith(close_div):
                end_idx += len(close_div)
            content = content[:chart_idx] + content[end_idx:]
            print("Removed Decision Speed Trend chart")
        else:
            print("WARNING: Could not find end marker for Decision Speed Trend")
    else:
        print("WARNING: Could not find chart pattern")
else:
    print("WARNING: Could not find old user metrics block")

# 4. Remove the "users" type from activeTab state
content = content.replace(
    'useState<"dashboard" | "users" | "butta">("dashboard")',
    'useState<"dashboard" | "butta">("dashboard")'
)

# 5. Clean up unused user-related state and functions that are no longer referenced
# Remove allUsers data, UserProfile interface, and related helper functions
# But keep them if they're still referenced somewhere

# Check if allUsers is still referenced in the kept content
# After removing the users tab content, these should be unused

with open(filepath, "w") as f:
    f.write(content)

final_lines = content.count("\n") + 1
print(f"Final line count: {final_lines}")
print("Done!")
