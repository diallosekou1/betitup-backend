import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import TradePanel from './TradePanel';

interface ScoreModalProps {
  visible: boolean;
  asset: any;
  score: any;
  loading: boolean;
  onClose: () => void;
}

export default function ScoreModal({ visible, asset, score, loading, onClose }: ScoreModalProps) {
  const getRationaleText = (score: any) => {
    if (!score) return '';
    
    const factors = [];
    
    // Volatility analysis
    if (score.volatility_score >= 2) {
      factors.push('High volatility detected');
    }
    
    // Volume analysis
    if (score.volume_score >= 2) {
      factors.push('Strong volume activity');
    }
    
    // Momentum analysis
    const rsi = score.technical_indicators?.rsi;
    const macd = score.technical_indicators?.macd;
    
    if (rsi && rsi < 30) {
      factors.push('RSI indicates oversold conditions');
    } else if (rsi && rsi > 70) {
      factors.push('RSI indicates overbought conditions');
    }
    
    if (macd && macd > 0) {
      factors.push('MACD shows bullish momentum');
    } else if (macd && macd < 0) {
      factors.push('MACD shows bearish momentum');
    }
    
    // Sentiment analysis
    if (score.sentiment_score >= 2) {
      factors.push('Positive market sentiment');
    } else if (score.sentiment_score < 1) {
      factors.push('Negative market sentiment');
    }
    
    // Generate recommendation rationale
    let rationale = '';
    if (score.rating === 'Strong Buy') {
      rationale = 'Strong Buy: Multiple bullish indicators align. ';
    } else if (score.rating === 'Buy') {
      rationale = 'Buy: Favorable conditions with manageable risk. ';
    } else if (score.rating === 'Hold') {
      rationale = 'Hold: Mixed signals suggest cautious approach. ';
    } else if (score.rating === 'Sell') {
      rationale = 'Sell: Multiple bearish indicators present. ';
    } else {
      rationale = 'Strong Sell: Significant risk factors identified. ';
    }
    
    if (factors.length > 0) {
      rationale += factors.join(', ') + '.';
    }
    
    return rationale;
  };

  const getRatingColor = (rating: string) => {
    switch (rating) {
      case 'Strong Buy': return '#30D158';
      case 'Buy': return '#32ADE6';
      case 'Hold': return '#FF9F0A';
      case 'Sell': return '#FF8A00';
      case 'Strong Sell': return '#FF453A';
      default: return '#8E8E93';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 10) return '#30D158';
    if (score >= 8) return '#32ADE6';
    if (score >= 6) return '#FF9F0A';
    if (score >= 4) return '#FF8A00';
    return '#FF453A';
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.symbol}>{asset?.symbol}</Text>
            <Text style={styles.name}>{asset?.name}</Text>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Icon name="close" size={24} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#00D4FF" />
              <Text style={styles.loadingText}>Analyzing asset...</Text>
            </View>
          ) : score ? (
            <>
              {/* Main Score */}
              <View style={styles.scoreContainer}>
                <View style={[styles.scoreCircle, { borderColor: getScoreColor(score.score) }]}>
                  <Text style={[styles.scoreValue, { color: getScoreColor(score.score) }]}>
                    {score.score}
                  </Text>
                  <Text style={styles.scoreLabel}>SCORE</Text>
                </View>
                <View style={styles.ratingContainer}>
                  <Text style={[styles.rating, { color: getRatingColor(score.rating) }]}>
                    {score.rating}
                  </Text>
                </View>
              </View>

              {/* Score Rationale */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Score Rationale</Text>
                <View style={styles.rationaleContainer}>
                  <Text style={styles.rationaleText}>
                    {getRationaleText(score)}
                  </Text>
                </View>
              </View>

              {/* Score Breakdown */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Score Breakdown</Text>
                
                <View style={styles.scoreItem}>
                  <View style={styles.scoreItemHeader}>
                    <Text style={styles.scoreItemLabel}>Volatility Score</Text>
                    <Text style={styles.scoreItemValue}>{score.volatility_score}/3</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progress, 
                        { 
                          width: `${(score.volatility_score / 3) * 100}%`,
                          backgroundColor: '#00D4FF'
                        }
                      ]} 
                    />
                  </View>
                </View>

                <View style={styles.scoreItem}>
                  <View style={styles.scoreItemHeader}>
                    <Text style={styles.scoreItemLabel}>Volume Score</Text>
                    <Text style={styles.scoreItemValue}>{score.volume_score}/3</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progress, 
                        { 
                          width: `${(score.volume_score / 3) * 100}%`,
                          backgroundColor: '#32ADE6'
                        }
                      ]} 
                    />
                  </View>
                </View>

                <View style={styles.scoreItem}>
                  <View style={styles.scoreItemHeader}>
                    <Text style={styles.scoreItemLabel}>Momentum Score</Text>
                    <Text style={styles.scoreItemValue}>{score.momentum_score}/3</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progress, 
                        { 
                          width: `${(score.momentum_score / 3) * 100}%`,
                          backgroundColor: '#30D158'
                        }
                      ]} 
                    />
                  </View>
                </View>

                <View style={styles.scoreItem}>
                  <View style={styles.scoreItemHeader}>
                    <Text style={styles.scoreItemLabel}>Sentiment Score</Text>
                    <Text style={styles.scoreItemValue}>{score.sentiment_score.toFixed(1)}/3</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View 
                      style={[
                        styles.progress, 
                        { 
                          width: `${(score.sentiment_score / 3) * 100}%`,
                          backgroundColor: '#FF9F0A'
                        }
                      ]} 
                    />
                  </View>
                </View>
              </View>

              {/* Technical Indicators */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Technical Indicators</Text>
                
                <View style={styles.indicatorGrid}>
                  <View style={styles.indicatorItem}>
                    <Text style={styles.indicatorLabel}>RSI</Text>
                    <Text style={styles.indicatorValue}>
                      {score.technical_indicators?.rsi?.toFixed(1) || 'N/A'}
                    </Text>
                  </View>
                  
                  <View style={styles.indicatorItem}>
                    <Text style={styles.indicatorLabel}>MACD</Text>
                    <Text style={styles.indicatorValue}>
                      {score.technical_indicators?.macd?.toFixed(2) || 'N/A'}
                    </Text>
                  </View>
                  
                  <View style={styles.indicatorItem}>
                    <Text style={styles.indicatorLabel}>Volatility</Text>
                    <Text style={styles.indicatorValue}>
                      {((score.technical_indicators?.volatility || 0) * 100).toFixed(1)}%
                    </Text>
                  </View>
                  
                  <View style={styles.indicatorItem}>
                    <Text style={styles.indicatorLabel}>Volume</Text>
                    <Text style={styles.indicatorValue}>
                      {score.technical_indicators?.volume_multiplier?.toFixed(1)}x
                    </Text>
                  </View>
                </View>
              </View>

              {/* Trade Panel Placeholder */}
              <TradePanel asset={asset} />
            </>
          ) : (
            <View style={styles.errorContainer}>
              <Icon name="error-outline" size={48} color="#FF453A" />
              <Text style={styles.errorText}>Failed to load asset score</Text>
              <TouchableOpacity style={styles.retryButton} onPress={onClose}>
                <Text style={styles.retryButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1C1C1E',
  },
  headerContent: {
    flex: 1,
  },
  symbol: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  name: {
    color: '#8E8E93',
    fontSize: 16,
    fontWeight: '400',
    marginTop: 2,
  },
  closeButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  loadingText: {
    color: '#8E8E93',
    fontSize: 16,
    marginTop: 16,
  },
  scoreContainer: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: '700',
  },
  scoreLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 4,
  },
  ratingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#1C1C1E',
    borderRadius: 20,
  },
  rating: {
    fontSize: 18,
    fontWeight: '600',
  },
  rationaleContainer: {
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#00D4FF',
  },
  rationaleText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400',
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  scoreItem: {
    marginBottom: 16,
  },
  scoreItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  scoreItemLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '500',
  },
  scoreItemValue: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '600',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#1C1C1E',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progress: {
    height: '100%',
    borderRadius: 4,
  },
  indicatorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  indicatorItem: {
    width: '48%',
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  indicatorLabel: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  indicatorValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  errorText: {
    color: '#FF453A',
    fontSize: 18,
    fontWeight: '500',
    marginTop: 16,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#1C1C1E',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#00D4FF',
    fontSize: 16,
    fontWeight: '600',
  },
});