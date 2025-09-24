import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { fetchNews } from '../services/api';

export default function NewsScreen() {
  const [symbol, setSymbol] = useState('AAPL');
  const [searchSymbol, setSearchSymbol] = useState('AAPL');
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadNews();
  }, [symbol]);

  const loadNews = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await fetchNews(symbol, 10);
      setNews(data.news || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load news');
      console.error('News error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleSearch = () => {
    if (searchSymbol.trim()) {
      setSymbol(searchSymbol.trim().toUpperCase());
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case 'bullish': return '#30D158';
      case 'bearish': return '#FF453A';
      case 'neutral': return '#8E8E93';
      default: return '#8E8E93';
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment?.toLowerCase()) {
      case 'bullish': return 'trending-up';
      case 'bearish': return 'trending-down';
      case 'neutral': return 'trending-flat';
      default: return 'trending-flat';
    }
  };

  const renderNewsItem = (item, index) => (
    <View key={item.id || index} style={styles.newsItem}>
      <View style={styles.newsHeader}>
        <View style={styles.sentimentContainer}>
          <Icon 
            name={getSentimentIcon(item.sentiment)} 
            size={16} 
            color={getSentimentColor(item.sentiment)} 
          />
          <Text style={[styles.sentimentText, { color: getSentimentColor(item.sentiment) }]}>
            {item.sentiment?.charAt(0).toUpperCase() + item.sentiment?.slice(1) || 'Neutral'}
          </Text>
        </View>
        <Text style={styles.publishedDate}>
          {item.published_at ? new Date(item.published_at).toLocaleDateString() : 'Today'}
        </Text>
      </View>
      
      <Text style={styles.newsTitle}>{item.title}</Text>
      <Text style={styles.newsSummary}>{item.summary}</Text>
      
      <View style={styles.newsFooter}>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreLabel}>Sentiment Score</Text>
          <Text style={[styles.scoreValue, { color: getSentimentColor(item.sentiment) }]}>
            {item.sentiment_score?.toFixed(2) || '0.00'}
          </Text>
        </View>
      </View>
    </View>
  );

  const renderLoadingState = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#00D4FF" />
      <Text style={styles.loadingText}>Loading news...</Text>
    </View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Icon name="article" size={64} color="#3A3A3C" />
      <Text style={styles.emptyTitle}>No News Available</Text>
      <Text style={styles.emptyDescription}>
        No recent news found for {symbol}. Try a different symbol or check back later.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search Header */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Icon name="search" size={20} color="#8E8E93" />
          <TextInput
            style={styles.searchInput}
            value={searchSymbol}
            onChangeText={setSearchSymbol}
            placeholder="Enter symbol (e.g., AAPL)"
            placeholderTextColor="#8E8E93"
            autoCapitalize="characters"
            onSubmitEditing={handleSearch}
          />
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {/* Current Symbol Display */}
      <View style={styles.symbolHeader}>
        <Text style={styles.currentSymbol}>{symbol} News</Text>
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={() => loadNews(true)}
          disabled={refreshing}
        >
          <Icon name="refresh" size={20} color="#00D4FF" />
        </TouchableOpacity>
      </View>

      {/* News List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          (loading || news.length === 0) && styles.centeredContent,
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadNews(true)}
            tintColor="#00D4FF"
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          renderLoadingState()
        ) : news.length > 0 ? (
          <>
            <View style={styles.newsHeader}>
              <Text style={styles.newsCount}>
                {news.length} article{news.length !== 1 ? 's' : ''}
              </Text>
            </View>
            {news.map((item, index) => renderNewsItem(item, index))}
          </>
        ) : (
          renderEmptyState()
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1C1C1E',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    marginLeft: 8,
  },
  searchButton: {
    backgroundColor: '#00D4FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  searchButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
  },
  symbolHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  currentSymbol: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
  },
  refreshButton: {
    padding: 8,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  centeredContent: {
    flex: 1,
    justifyContent: 'center',
  },
  newsHeader: {
    marginBottom: 16,
  },
  newsCount: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
  newsItem: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  newsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sentimentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sentimentText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  publishedDate: {
    color: '#8E8E93',
    fontSize: 12,
    fontWeight: '400',
  },
  newsTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    lineHeight: 22,
  },
  newsSummary: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '400',
    marginBottom: 12,
    lineHeight: 20,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  scoreContainer: {
    alignItems: 'flex-end',
  },
  scoreLabel: {
    color: '#8E8E93',
    fontSize: 11,
    fontWeight: '400',
  },
  scoreValue: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: '#8E8E93',
    fontSize: 16,
    marginTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyDescription: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '400',
    marginTop: 8,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});