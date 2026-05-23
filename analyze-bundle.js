/**
 * Bundle Analysis Script
 * Run this to analyze bundle size and identify optimization opportunities
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Analyze bundle size
function analyzeBundleSize() {
  console.log('🔍 Analyzing bundle size...');
  
  try {
    // Build the project first
    console.log('📦 Building project...');
    execSync('npm run build', { stdio: 'inherit' });
    
    // Check if .next/static exists
    const staticDir = path.join(process.cwd(), '.next/static');
    if (!fs.existsSync(staticDir)) {
      console.error('❌ Build output not found. Make sure the build completed successfully.');
      return;
    }
    
    // Analyze chunks
    const chunksDir = path.join(staticDir, 'chunks');
    if (fs.existsSync(chunksDir)) {
      const chunks = fs.readdirSync(chunksDir);
      
      console.log('\n📊 Bundle Analysis:');
      console.log('==================');
      
      const chunkSizes = chunks
        .filter(file => file.endsWith('.js'))
        .map(file => {
          const filePath = path.join(chunksDir, file);
          const stats = fs.statSync(filePath);
          return {
            name: file,
            size: stats.size,
            sizeKB: Math.round(stats.size / 1024 * 100) / 100
          };
        })
        .sort((a, b) => b.size - a.size);
      
      // Show largest chunks
      console.log('\n🔥 Largest chunks:');
      chunkSizes.slice(0, 10).forEach((chunk, index) => {
        console.log(`${index + 1}. ${chunk.name}: ${chunk.sizeKB} KB`);
      });
      
      // Calculate total size
      const totalSize = chunkSizes.reduce((sum, chunk) => sum + chunk.size, 0);
      const totalSizeKB = Math.round(totalSize / 1024 * 100) / 100;
      
      console.log(`\n📦 Total bundle size: ${totalSizeKB} KB`);
      
      // Identify potential optimizations
      console.log('\n💡 Optimization suggestions:');
      
      if (chunkSizes.some(chunk => chunk.name.includes('vendor') && chunk.sizeKB > 500)) {
        console.log('- Consider splitting large vendor chunks');
      }
      
      if (chunkSizes.some(chunk => chunk.name.includes('page') && chunk.sizeKB > 200)) {
        console.log('- Consider lazy loading large page components');
      }
      
      if (chunkSizes.length > 50) {
        console.log('- Consider consolidating small chunks');
      }
      
    } else {
      console.log('❌ Chunks directory not found');
    }
    
  } catch (error) {
    console.error('❌ Bundle analysis failed:', error.message);
  }
}

// Find unused dependencies
function findUnusedDependencies() {
  console.log('\n🔍 Checking for unused dependencies...');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    const srcDir = path.join(process.cwd(), 'src');
    const unusedDeps = [];
    
    for (const dep of Object.keys(dependencies)) {
      // Skip Next.js and React core dependencies
      if (['next', 'react', 'react-dom'].includes(dep)) continue;
      
      try {
        // Simple check - look for import statements
        const result = execSync(`grep -r "from '${dep}'" src/ || grep -r "import '${dep}'" src/ || grep -r "require('${dep}')" src/`, 
          { encoding: 'utf8', stdio: 'pipe' });
        
        if (!result.trim()) {
          unusedDeps.push(dep);
        }
      } catch (error) {
        // grep returns non-zero exit code when no matches found
        unusedDeps.push(dep);
      }
    }
    
    if (unusedDeps.length > 0) {
      console.log('\n📦 Potentially unused dependencies:');
      unusedDeps.forEach(dep => {
        console.log(`- ${dep}`);
      });
      console.log('\n💡 Consider removing these dependencies to reduce bundle size');
    } else {
      console.log('✅ No obviously unused dependencies found');
    }
    
  } catch (error) {
    console.error('❌ Dependency analysis failed:', error.message);
  }
}

// Find large files
function findLargeFiles() {
  console.log('\n🔍 Finding large source files...');
  
  try {
    const srcDir = path.join(process.cwd(), 'src');
    const largeFiles = [];
    
    function scanDirectory(dir) {
      const files = fs.readdirSync(dir);
      
      for (const file of files) {
        const filePath = path.join(dir, file);
        const stats = fs.statSync(filePath);
        
        if (stats.isDirectory()) {
          scanDirectory(filePath);
        } else if (stats.isFile() && (file.endsWith('.ts') || file.endsWith('.tsx') || file.endsWith('.js') || file.endsWith('.jsx'))) {
          const sizeKB = Math.round(stats.size / 1024 * 100) / 100;
          
          if (sizeKB > 10) { // Files larger than 10KB
            largeFiles.push({
              path: path.relative(process.cwd(), filePath),
              size: sizeKB
            });
          }
        }
      }
    }
    
    scanDirectory(srcDir);
    
    if (largeFiles.length > 0) {
      largeFiles.sort((a, b) => b.size - a.size);
      
      console.log('\n📄 Large source files (>10KB):');
      largeFiles.forEach(file => {
        console.log(`- ${file.path}: ${file.size} KB`);
      });
      
      console.log('\n💡 Consider splitting large files or lazy loading them');
    } else {
      console.log('✅ No large source files found');
    }
    
  } catch (error) {
    console.error('❌ Large file analysis failed:', error.message);
  }
}

// Main analysis
function main() {
  console.log('🚀 Starting bundle optimization analysis...\n');
  
  analyzeBundleSize();
  findUnusedDependencies();
  findLargeFiles();
  
  console.log('\n✅ Analysis complete!');
  console.log('\n📝 Next steps:');
  console.log('1. Remove unused dependencies');
  console.log('2. Split large components');
  console.log('3. Implement lazy loading for non-critical components');
  console.log('4. Consider code splitting for large chunks');
}

if (require.main === module) {
  main();
}

module.exports = {
  analyzeBundleSize,
  findUnusedDependencies,
  findLargeFiles
};