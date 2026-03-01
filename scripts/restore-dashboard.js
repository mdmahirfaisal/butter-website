import { execSync } from 'child_process';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

// Get the last committed version of the dashboard file
try {
  const cwd = process.cwd();
  console.log("CWD:", cwd);
  
  // List recent commits
  const log = execSync('git log --oneline -5', { encoding: 'utf-8' });
  console.log("Recent commits:", log);
  
  // Restore from the commit before my broken edits
  // The commit "fix: guard against missing Supabase env vars" was the last good state
  const content = execSync('git show HEAD~1:app/dashboard/page.tsx', { encoding: 'utf-8' });
  console.log("File length:", content.length, "lines:", content.split('\n').length);
  
  const filepath = resolve(cwd, 'app/dashboard/page.tsx');
  writeFileSync(filepath, content, 'utf-8');
  console.log("Restored successfully to:", filepath);
} catch (e) {
  console.error("Error:", e.message);
  
  // Try alternative: just show git status
  try {
    const status = execSync('git status --short', { encoding: 'utf-8' });
    console.log("Git status:", status);
    const diff = execSync('git diff --stat HEAD', { encoding: 'utf-8' });
    console.log("Diff stat:", diff);
  } catch (e2) {
    console.error("Git not available:", e2.message);
  }
}
