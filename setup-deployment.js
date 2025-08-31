#!/usr/bin/env node

import https from 'https';
import fs from 'fs';
import path from 'path';

// Configuration
const RENDER_API_KEY = process.env.RENDER_API_KEY;

if (!RENDER_API_KEY) {
  console.error('❌ Missing RENDER_API_KEY environment variable');
  console.error('💡 Set it with: $env:RENDER_API_KEY="your-api-key"');
  process.exit(1);
}

async function setupDeployment() {
  console.log('🚀 SD Creation - Direct Deployment Setup');
  console.log('========================================\n');

  try {
    // Step 1: Check if we have a service ID
    const serviceId = process.env.RENDER_SERVICE_ID;
    
    if (serviceId) {
      console.log(`✅ Found existing service ID: ${serviceId}`);
      console.log('📊 Dashboard: https://dashboard.render.com/web/' + serviceId);
      
      // Test the service
      await testService(serviceId);
      return;
    }

    // Step 2: List existing services
    console.log('📋 Checking existing services...');
    const services = await listServices();
    
    if (services.length > 0) {
      console.log('\n📋 Your existing services:');
      services.forEach((service, index) => {
        console.log(`${index + 1}. ${service.service.name} (${service.service.id})`);
        console.log(`   Status: ${service.service.status}`);
        console.log(`   URL: ${service.service.serviceUrl || 'N/A'}\n`);
      });
      
      console.log('💡 To use an existing service:');
      console.log('   $env:RENDER_SERVICE_ID="service-id"');
      console.log('   npm run deploy');
      return;
    }

    // Step 3: No services found - provide manual instructions
    console.log('📝 No services found. Let\'s create one manually:\n');
    console.log('🌐 Go to: https://dashboard.render.com/new/web-service');
    console.log('📋 Follow these steps:');
    console.log('   1. Click "Connect a repository"');
    console.log('   2. Choose "Build and deploy from a Git repository"');
    console.log('   3. Select "Other" (since we\'re not using GitHub)');
    console.log('   4. Name: sdcreation-website');
    console.log('   5. Environment: Node');
    console.log('   6. Build Command: npm install && npm run build');
    console.log('   7. Start Command: npm run start');
    console.log('   8. Plan: Free');
    console.log('   9. Click "Create Web Service"');
    console.log('\n🔗 After creation, you\'ll get a service ID from the URL');
    console.log('💡 Then run: $env:RENDER_SERVICE_ID="service-id" && npm run deploy');

  } catch (error) {
    console.error('❌ Setup error:', error.message);
  }
}

async function listServices() {
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: '/v1/services',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          resolve(JSON.parse(data));
        } else {
          resolve([]);
        }
      });
    });

    req.on('error', () => {
      resolve([]);
    });

    req.end();
  });
}

async function testService(serviceId) {
  console.log('\n🔍 Testing service...');
  
  return new Promise((resolve) => {
    const options = {
      hostname: 'api.render.com',
      port: 443,
      path: `/v1/services/${serviceId}`,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${RENDER_API_KEY}`,
        'Content-Type': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        if (res.statusCode === 200) {
          const service = JSON.parse(data);
          console.log('✅ Service is active!');
          console.log(`🌐 URL: ${service.service?.serviceUrl || 'N/A'}`);
          console.log(`📊 Status: ${service.service?.status || 'N/A'}`);
          console.log('\n🚀 Ready to deploy! Run: npm run deploy');
        } else {
          console.log('⚠️  Service might be suspended or inactive');
          console.log('💡 Check the dashboard or create a new service');
        }
        resolve();
      });
    });

    req.on('error', () => {
      console.log('⚠️  Could not test service');
      resolve();
    });

    req.end();
  });
}

// Run setup
setupDeployment(); 