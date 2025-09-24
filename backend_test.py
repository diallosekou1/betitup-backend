#!/usr/bin/env python3
"""
BetItUp Backend API Testing Suite
Tests all core API endpoints for the financial trading analysis app
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get backend URL from frontend .env file
def get_backend_url():
    try:
        with open('/app/frontend/.env', 'r') as f:
            for line in f:
                if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    except:
        pass
    return "https://market-pulse-250.preview.emergentagent.com"

BASE_URL = get_backend_url()
API_URL = f"{BASE_URL}/api"

class BetItUpTester:
    def __init__(self):
        self.passed = 0
        self.failed = 0
        self.errors = []
        
    def log_result(self, test_name, success, message=""):
        if success:
            print(f"✅ {test_name}")
            self.passed += 1
        else:
            print(f"❌ {test_name}: {message}")
            self.failed += 1
            self.errors.append(f"{test_name}: {message}")
    
    def test_get_assets(self):
        """Test GET /api/assets/{asset_type} endpoint"""
        print("\n🔍 Testing Asset Retrieval Endpoints...")
        
        asset_types = ['stocks', 'crypto', 'forex']
        
        for asset_type in asset_types:
            try:
                response = requests.get(f"{API_URL}/assets/{asset_type}", timeout=10)
                
                if response.status_code == 200:
                    data = response.json()
                    if 'assets' in data and len(data['assets']) > 0:
                        # Verify asset structure
                        asset = data['assets'][0]
                        required_fields = ['symbol', 'name', 'price', 'change', 'change_percent']
                        if all(field in asset for field in required_fields):
                            self.log_result(f"GET /assets/{asset_type}", True)
                        else:
                            self.log_result(f"GET /assets/{asset_type}", False, "Missing required asset fields")
                    else:
                        self.log_result(f"GET /assets/{asset_type}", False, "No assets returned")
                else:
                    self.log_result(f"GET /assets/{asset_type}", False, f"HTTP {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"GET /assets/{asset_type}", False, f"Request failed: {str(e)}")
    
    def test_asset_scoring(self):
        """Test GET /api/assets/{symbol}/score endpoint"""
        print("\n📊 Testing Asset Scoring Engine...")
        
        test_symbols = [
            ('AAPL', 'stocks'),
            ('BTC', 'crypto'), 
            ('EURUSD', 'forex')
        ]
        
        for symbol, asset_type in test_symbols:
            try:
                response = requests.get(f"{API_URL}/assets/{symbol}/score?asset_type={asset_type}", timeout=15)
                
                if response.status_code == 200:
                    data = response.json()
                    required_fields = ['symbol', 'score', 'rating', 'volatility_score', 'volume_score', 
                                     'momentum_score', 'sentiment_score', 'technical_indicators']
                    
                    if all(field in data for field in required_fields):
                        # Verify score is reasonable
                        if 0 <= data['score'] <= 12 and data['rating'] in ['Strong Buy', 'Buy', 'Hold', 'Sell', 'Strong Sell']:
                            self.log_result(f"GET /assets/{symbol}/score", True)
                        else:
                            self.log_result(f"GET /assets/{symbol}/score", False, "Invalid score or rating values")
                    else:
                        self.log_result(f"GET /assets/{symbol}/score", False, "Missing required scoring fields")
                else:
                    self.log_result(f"GET /assets/{symbol}/score", False, f"HTTP {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"GET /assets/{symbol}/score", False, f"Request failed: {str(e)}")
    
    def test_chart_data(self):
        """Test GET /api/assets/{symbol}/chart endpoint"""
        print("\n📈 Testing Chart Data Endpoints...")
        
        test_cases = [
            ('AAPL', '1h'),
            ('BTC', '1d'),
            ('EURUSD', '1w'),
            ('TSLA', '1m')
        ]
        
        for symbol, timeframe in test_cases:
            try:
                response = requests.get(f"{API_URL}/assets/{symbol}/chart?timeframe={timeframe}", timeout=10)
                
                if response.status_code == 200:
                    data = response.json()
                    required_fields = ['symbol', 'timeframe', 'data', 'indicators']
                    
                    if all(field in data for field in required_fields):
                        # Verify data structure
                        if len(data['data']) > 0 and 'indicators' in data:
                            chart_point = data['data'][0]
                            if all(field in chart_point for field in ['date', 'price', 'volume']):
                                self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", True)
                            else:
                                self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", False, "Invalid chart data structure")
                        else:
                            self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", False, "Empty chart data")
                    else:
                        self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", False, "Missing required chart fields")
                else:
                    self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", False, f"HTTP {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"GET /assets/{symbol}/chart ({timeframe})", False, f"Request failed: {str(e)}")
    
    def test_watchlist_operations(self):
        """Test watchlist CRUD operations"""
        print("\n⭐ Testing Watchlist Operations...")
        
        # Test GET watchlist (should work even if empty)
        try:
            response = requests.get(f"{API_URL}/watchlist", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if 'watchlist' in data:
                    self.log_result("GET /watchlist", True)
                else:
                    self.log_result("GET /watchlist", False, "Missing watchlist field")
            else:
                self.log_result("GET /watchlist", False, f"HTTP {response.status_code}")
        except Exception as e:
            self.log_result("GET /watchlist", False, f"Request failed: {str(e)}")
        
        # Test POST watchlist (add item)
        test_item = {
            "symbol": "AAPL",
            "asset_type": "stocks"
        }
        
        try:
            response = requests.post(f"{API_URL}/watchlist", json=test_item, timeout=10)
            if response.status_code == 200:
                data = response.json()
                if 'message' in data and 'item' in data:
                    self.log_result("POST /watchlist", True)
                    
                    # Test DELETE watchlist (remove item)
                    try:
                        delete_response = requests.delete(f"{API_URL}/watchlist/AAPL", timeout=10)
                        if delete_response.status_code == 200:
                            delete_data = delete_response.json()
                            if 'message' in delete_data:
                                self.log_result("DELETE /watchlist/{symbol}", True)
                            else:
                                self.log_result("DELETE /watchlist/{symbol}", False, "Missing message field")
                        else:
                            self.log_result("DELETE /watchlist/{symbol}", False, f"HTTP {delete_response.status_code}")
                    except Exception as e:
                        self.log_result("DELETE /watchlist/{symbol}", False, f"Request failed: {str(e)}")
                else:
                    self.log_result("POST /watchlist", False, "Missing response fields")
            else:
                self.log_result("POST /watchlist", False, f"HTTP {response.status_code}")
        except Exception as e:
            self.log_result("POST /watchlist", False, f"Request failed: {str(e)}")
    
    def test_news_generation(self):
        """Test GET /api/news/{symbol} endpoint"""
        print("\n📰 Testing AI News Generation...")
        
        test_symbols = ['AAPL', 'BTC', 'EURUSD']
        
        for symbol in test_symbols:
            try:
                response = requests.get(f"{API_URL}/news/{symbol}?limit=3", timeout=20)
                
                if response.status_code == 200:
                    data = response.json()
                    if 'news' in data:
                        if len(data['news']) > 0:
                            # Check news item structure
                            news_item = data['news'][0]
                            if isinstance(news_item, dict):
                                self.log_result(f"GET /news/{symbol}", True)
                            else:
                                self.log_result(f"GET /news/{symbol}", False, "Invalid news item structure")
                        else:
                            # Empty news is acceptable (fallback behavior)
                            self.log_result(f"GET /news/{symbol}", True, "Empty news (acceptable)")
                    else:
                        self.log_result(f"GET /news/{symbol}", False, "Missing news field")
                else:
                    self.log_result(f"GET /news/{symbol}", False, f"HTTP {response.status_code}")
                    
            except Exception as e:
                self.log_result(f"GET /news/{symbol}", False, f"Request failed: {str(e)}")
    
    def test_error_handling(self):
        """Test error handling for invalid requests"""
        print("\n🚫 Testing Error Handling...")
        
        # Test invalid asset type
        try:
            response = requests.get(f"{API_URL}/assets/invalid_type", timeout=10)
            if response.status_code == 400:
                self.log_result("Invalid asset type handling", True)
            else:
                self.log_result("Invalid asset type handling", False, f"Expected 400, got {response.status_code}")
        except Exception as e:
            self.log_result("Invalid asset type handling", False, f"Request failed: {str(e)}")
        
        # Test non-existent symbol
        try:
            response = requests.get(f"{API_URL}/assets/NONEXISTENT/score", timeout=10)
            if response.status_code == 404:
                self.log_result("Non-existent symbol handling", True)
            else:
                self.log_result("Non-existent symbol handling", False, f"Expected 404, got {response.status_code}")
        except Exception as e:
            self.log_result("Non-existent symbol handling", False, f"Request failed: {str(e)}")
    
    def run_all_tests(self):
        """Run all test suites"""
        print(f"🚀 Starting BetItUp Backend API Tests")
        print(f"📍 Testing against: {API_URL}")
        print("=" * 60)
        
        self.test_get_assets()
        self.test_asset_scoring()
        self.test_chart_data()
        self.test_watchlist_operations()
        self.test_news_generation()
        self.test_error_handling()
        
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.passed} passed, {self.failed} failed")
        
        if self.failed > 0:
            print("\n❌ Failed Tests:")
            for error in self.errors:
                print(f"  • {error}")
        
        return self.failed == 0

if __name__ == "__main__":
    tester = BetItUpTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)