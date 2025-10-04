#!/usr/bin/env node

// Simple test script to verify connection and query logging functionality

const http = require('http');

// Test data
const testData = {
  model: "claude-3-5-sonnet",
  messages: [
    {
      role: "user",
      content: "This is a test message to verify logging functionality"
    }
  ],
  metadata: {
    user_id: "test_user_session_12345"
  }
};

// Send a test request to the router
const options = {
  hostname: 'localhost',
  port: 3456,
  path: '/v1/messages',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer test-key'
  }
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  console.log(`HEADERS: ${JSON.stringify(res.headers)}`);
  res.setEncoding('utf8');
  res.on('data', (chunk) => {
    console.log(`BODY: ${chunk}`);
  });
  res.on('end', () => {
    console.log('Test request completed');

    // Now check the logs
    console.log('\n--- Checking logs ---');
    const logOptions = {
      hostname: 'localhost',
      port: 3456,
      path: '/api/connection-logs',
      method: 'GET'
    };

    const logReq = http.request(logOptions, (logRes) => {
      console.log(`LOG STATUS: ${logRes.statusCode}`);
      logRes.setEncoding('utf8');
      logRes.on('data', (chunk) => {
        console.log(`LOGS: ${chunk}`);
      });
    });

    logReq.on('error', (e) => {
      console.error(`LOG REQUEST ERROR: ${e.message}`);
    });

    logReq.end();
  });
});

req.on('error', (e) => {
  console.error(`REQUEST ERROR: ${e.message}`);
});

// Write data to request body
req.write(JSON.stringify(testData));
req.end();

console.log('Test request sent to Claude Code Router');