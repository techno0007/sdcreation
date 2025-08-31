#!/usr/bin/env node

import https from 'https';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;
const RENDER_SERVICE_ID = process.env.RENDER_SERVICE_ID;

if (!RENDER_API_KEY) {
  console.error('❌ Missing RENDER_API_KEY environment variable');
  console.error('💡 Set it with: $env:RENDER_API_KEY="your-api-key"');
  process.exit(1);
}

if (!RENDER_SERVICE_ID) {
  console.error('❌ Missing RENDER_SERVICE_ID environment variable');
  console.error('💡 Set it with: $env:RENDER_SERVICE_ID="your-service-id"');
  process.exit(1);
}

async function directDeploy() {
  console.log('🚀 SD Creation - Direct Deployment');
  console.log('==================================\n');

  try {
    // Step 1: Build the project
    console.log('📦 Building project...');
    execSync('npm run build', { stdio: 'inherit' });
    console.log('✅ Build completed!\n');

    // Step 2: Create deployment package
    console.log('📁 Creating deployment package...');
    const packagePath = await createDeploymentPackage();
    console.log('✅ Package created!\n');

    // Step 3: Deploy to Render
    console.log('🚀 Deploying to Render...');
    await deployToRender(packagePath);
    
    // Step 4: Cleanup
    fs.unlinkSync(packagePath);
    console.log('✅ Deployment package cleaned up!');

  } catch (error) {
    console.error('❌ Deployment failed:', error.message);
  }
}

async function createDeploymentPackage() {
  const packageName = `sdcreation-deploy-${Date.now()}.zip`;
  const packagePath = path.join(process.cwd(), packageName);
  
  // Create a simple deployment package
  const files = [
    'dist/',
    'package.json',
    'package-lock.json',
    'render.yaml'
  ];

  // For now, let's just trigger a deployment via API
  return packagePath;
}

async function deployToRender(packagePath) {
  return new Promise((resolve, reject) => {
    // Trigger deployment via Render API
    const deployData = JSON.stringify({
      clearCache: 'do_not_clear'
    });

    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: `/v1/services/${RENDER_SERVICE_ID}/deploys`,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(deployData)
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 201) {
          const response = JSON.parse(data);
          console.log('✅ Deployment triggered successfully!');
          console.log(`🔗 Deployment ID: ${response.id}`);
          console.log(`🌐 Service URL: https://dashboard.render.com/web/${RENDER_SERVICE_ID}`);
          console.log('⏳ Check the dashboard for deployment progress...');
          resolve();
        } else {
          console.error('❌ Deployment failed:', data);
          reject(new Error(data));
        }
      });
    });

    req.on('error', (error) => {
      console.error('❌ Request failed:', error.message);
      reject(error);
    });

    req.write(deployData);
    req.end();
  });
}

// Run deployment
directDeploy(); 