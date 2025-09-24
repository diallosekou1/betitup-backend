import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface Asset {
  symbol: string;
  name: string;
  price: number;
  change: number;
  change_percent: number;
}

interface AssetCardProps {
  asset: Asset;
  onPress: () => void;
  onAddToWatchlist: () => void;
}

export default function AssetCard({ asset, onPress, onAddToWatchlist }: AssetCardProps) {
  const isPositive = asset.change >= 0;
  const scaleValue = new Animated.Value(1);

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.container, { transform: [{ scale: scaleValue }] }]}>
      <TouchableOpacity
        style={styles.card}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.header}>
          <View style={styles.symbolContainer}>
            <Text style={styles.symbol}>{asset.symbol}</Text>
            <Text style={styles.name}>{asset.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.watchlistButton}
            onPress={onAddToWatchlist}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="favorite-border" size={20} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        <View style={styles.priceContainer}>
          <Text style={styles.price}>
            ${typeof asset.price === 'number' ? asset.price.toFixed(2) : '0.00'}
          </Text>
          <View style={[styles.changeContainer, isPositive ? styles.positive : styles.negative]}>
            <Icon 
              name={isPositive ? 'arrow-upward' : 'arrow-downward'} 
              size={16} 
              color={isPositive ? '#30D158' : '#FF453A'} 
            />
            <Text style={[styles.change, isPositive ? styles.positiveText : styles.negativeText]}>
              {isPositive ? '+' : ''}{asset.change?.toFixed(2) || '0.00'}
            </Text>
            <Text style={[styles.changePercent, isPositive ? styles.positiveText : styles.negativeText]}>
              ({isPositive ? '+' : ''}{asset.change_percent?.toFixed(2) || '0.00'}%)
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.analyzeButton} onPress={onPress}>
            <Text style={styles.analyzeButtonText}>Analyze Score</Text>
            <Icon name="trending-up" size={16} color="#00D4FF" />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  symbolContainer: {
    flex: 1,
  },
  symbol: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 2,
  },
  name: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '400',
  },
  watchlistButton: {
    padding: 4,
  },
  priceContainer: {
    marginBottom: 12,
  },
  price: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  positive: {
    backgroundColor: '#30D15810',
  },
  negative: {
    backgroundColor: '#FF453A10',
  },
  change: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  changePercent: {
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  positiveText: {
    color: '#30D158',
  },
  negativeText: {
    color: '#FF453A',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#00D4FF15',
    borderRadius: 8,
  },
  analyzeButtonText: {
    color: '#00D4FF',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 4,
  },
});