import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Alert,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LineChart } from 'react-native-gifted-charts';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { fetchChartData } from '../services/api';

const { width: screenWidth } = Dimensions.get('window');
const chartWidth = screenWidth - 40;

const TIMEFRAMES = [
  { key: '1h', label: '1H' },
  { key: '1d', label: '1D' },
  { key: '1w', label: '1W' },
  { key: '1m', label: '1M' },
];

const INDICATORS = [
  { key: 'sma_20', label: 'SMA 20', color: '#00D4FF' },
  { key: 'rsi', label: 'RSI', color: '#FF9F0A' },
  { key: 'macd', label: 'MACD', color: '#32ADE6' },
];

export default function ChartsScreen() {
  const [symbol, setSymbol] = useState('AAPL');
  const [searchSymbol, setSearchSymbol] = useState('AAPL');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1d');
  const [selectedIndicators, setSelectedIndicators] = useState(['sma_20']);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadChartData();
  }, [symbol, selectedTimeframe]);

  const loadChartData = async () => {
    setLoading(true);
    try {
      const data = await fetchChartData(symbol, selectedTimeframe);
      setChartData(data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load chart data');
      console.error('Chart error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchSymbol.trim()) {
      setSymbol(searchSymbol.trim().toUpperCase());
    }
  };

  const toggleIndicator = (indicatorKey: string) => {
    setSelectedIndicators(prev => 
      prev.includes(indicatorKey)
        ? prev.filter(key => key !== indicatorKey)
        : [...prev, indicatorKey]
    );
  };

  const prepareChartData = () => {
    if (!chartData?.data) return [];
    
    return chartData.data.map((point, index) => ({
      value: point.price,
      dataPointText: point.price.toFixed(2),
      label: index % 5 === 0 ? new Date(point.date).toLocaleDateString() : '',
    }));
  };

  const prepareIndicatorData = (indicatorKey: string) => {
    if (!chartData?.indicators?.[indicatorKey]) return [];
    
    return chartData.indicators[indicatorKey].map((value, index) => ({
      value: value || 0,
      dataPointText: value ? value.toFixed(2) : '0',
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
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
          <Text style={styles.currentSymbol}>{symbol}</Text>
          <Text style={styles.timeframe}>{selectedTimeframe.toUpperCase()}</Text>
        </View>

        {/* Timeframe Selector */}
        <View style={styles.timeframeContainer}>
          <Text style={styles.sectionTitle}>Timeframe</Text>
          <View style={styles.timeframeButtons}>
            {TIMEFRAMES.map((timeframe) => (
              <TouchableOpacity
                key={timeframe.key}
                style={[
                  styles.timeframeButton,
                  selectedTimeframe === timeframe.key && styles.selectedTimeframeButton,
                ]}
                onPress={() => setSelectedTimeframe(timeframe.key)}
              >
                <Text
                  style={[
                    styles.timeframeButtonText,
                    selectedTimeframe === timeframe.key && styles.selectedTimeframeButtonText,
                  ]}
                >
                  {timeframe.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Chart Container */}
        <View style={styles.chartContainer}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading chart...</Text>
            </View>
          ) : chartData?.data ? (
            <LineChart
              data={prepareChartData()}
              width={chartWidth}
              height={300}
              color="#00D4FF"
              thickness={2}
              curved
              isAnimated
              animationDuration={1000}
              backgroundColor="#1C1C1E"
              hideRules
              hideAxesAndRules
              showVerticalLines
              verticalLinesColor="#2C2C2E"
              xAxisColor="#2C2C2E"
              yAxisColor="#2C2C2E"
              xAxisLabelTextStyle={{ color: '#8E8E93', fontSize: 10 }}
              yAxisLabelTextStyle={{ color: '#8E8E93', fontSize: 10 }}
              noOfSections={6}
              showDataPointOnFocus
              focusedDataPointColor="#00D4FF"
              focusedDataPointRadius={6}
              textShiftY={-8}
              textShiftX={-10}
              textColor="#FFFFFF"
              textFontSize={12}
            />
          ) : (
            <View style={styles.noDataContainer}>
              <Text style={styles.noDataText}>No chart data available</Text>
            </View>
          )}
        </View>

        {/* Technical Indicators */}
        <View style={styles.indicatorsContainer}>
          <Text style={styles.sectionTitle}>Technical Indicators</Text>
          <View style={styles.indicatorButtons}>
            {INDICATORS.map((indicator) => (
              <TouchableOpacity
                key={indicator.key}
                style={[
                  styles.indicatorButton,
                  selectedIndicators.includes(indicator.key) && {
                    backgroundColor: indicator.color + '20',
                    borderColor: indicator.color,
                  },
                ]}
                onPress={() => toggleIndicator(indicator.key)}
              >
                <View
                  style={[
                    styles.indicatorDot,
                    { backgroundColor: indicator.color },
                  ]}
                />
                <Text
                  style={[
                    styles.indicatorButtonText,
                    selectedIndicators.includes(indicator.key) && {
                      color: indicator.color,
                    },
                  ]}
                >
                  {indicator.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Additional Indicator Charts */}
        {selectedIndicators.includes('rsi') && chartData?.indicators?.rsi && (
          <View style={styles.indicatorChart}>
            <Text style={styles.indicatorChartTitle}>RSI</Text>
            <LineChart
              data={prepareIndicatorData('rsi')}
              width={chartWidth}
              height={150}
              color="#FF9F0A"
              thickness={2}
              curved
              backgroundColor="#1C1C1E"
              hideAxesAndRules
              hideRules
              noOfSections={4}
              maxValue={100}
              minValue={0}
              yAxisLabelTextStyle={{ color: '#8E8E93', fontSize: 10 }}
            />
          </View>
        )}

        {selectedIndicators.includes('macd') && chartData?.indicators?.macd && (
          <View style={styles.indicatorChart}>
            <Text style={styles.indicatorChartTitle}>MACD</Text>
            <LineChart
              data={prepareIndicatorData('macd')}
              width={chartWidth}
              height={150}
              color="#32ADE6"
              thickness={2}
              curved
              backgroundColor="#1C1C1E"
              hideAxesAndRules
              hideRules
              noOfSections={4}
              yAxisLabelTextStyle={{ color: '#8E8E93', fontSize: 10 }}
            />
          </View>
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
  scrollView: {
    flex: 1,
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
  },
  currentSymbol: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  timeframe: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
    backgroundColor: '#1C1C1E',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeframeContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 12,
  },
  timeframeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  timeframeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1C1C1E',
    minWidth: 60,
    alignItems: 'center',
  },
  selectedTimeframeButton: {
    backgroundColor: '#00D4FF',
  },
  timeframeButtonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedTimeframeButtonText: {
    color: '#000000',
  },
  chartContainer: {
    margin: 16,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  loadingContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#8E8E93',
    fontSize: 16,
  },
  noDataContainer: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    color: '#8E8E93',
    fontSize: 16,
  },
  indicatorsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  indicatorButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  indicatorButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1C1C1E',
    borderWidth: 1,
    borderColor: '#2C2C2E',
    marginRight: 8,
    marginBottom: 8,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  indicatorButtonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
  indicatorChart: {
    margin: 16,
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  indicatorChartTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
    alignSelf: 'flex-start',
  },
});