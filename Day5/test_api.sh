#!/bin/bash

# Test script for Employee API

echo "=== Testing Employee API ==="
echo ""

echo "1. GET all employees:"
curl -s http://localhost:8000/api/employees/ | python3 -m json.tool
echo ""

echo "2. POST new employee:"
curl -s -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Alex Brown",
    "age": 29,
    "salary": 48000,
    "designation": "QA Engineer"
  }' | python3 -m json.tool
echo ""

echo "3. GET specific employee (ID 1):"
curl -s http://localhost:8000/api/employees/1/ | python3 -m json.tool
echo ""

echo "4. Test error - Missing required field:"
curl -s -X POST http://localhost:8000/api/employees/ \
  -H "Content-Type: application/json" \
  -d '{"name": "Incomplete"}' | python3 -m json.tool
echo ""

echo "5. Test error - Non-existent employee:"
curl -s http://localhost:8000/api/employees/999/ | python3 -m json.tool
echo ""

echo "=== All tests completed ==="
