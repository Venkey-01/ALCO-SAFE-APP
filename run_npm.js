const { execSync } = require('child_process');
console.log("Starting install...");
try {
  execSync('npm install --legacy-peer-deps --force', { stdio: 'inherit' });
  execSync('npm i --save-dev @types/node --legacy-peer-deps', { stdio: 'inherit' });
  console.log("Install completed completely.");
} catch (err) {
  console.error("Install failed.", err);
  process.exit(1);
}
