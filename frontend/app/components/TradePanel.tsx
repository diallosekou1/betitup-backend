import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface TradePanelProps {
  asset: {
    symbol: string;
    name: string;
    price: number;
  };
}

export default function TradePanel({ asset }: TradePanelProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Icon name="info-outline" size={20} color="#FF9F0A" />
        <Text style={styles.headerText}>Execution Logic</Text>
      </View>
      
      <View style={styles.placeholder}>
        <Text style={styles.placeholderTitle}>TradeItUp Integration Required</Text>
        <Text style={styles.placeholderDescription}>
          Live trading execution for {asset.symbol} will be available in TradeItUp platform.
        </Text>
        
        <View style={styles.featureList}>
          <Text style={styles.featureItem}>• Portfolio Management</Text>
          <Text style={styles.featureItem}>• Broker API Integration</Text>
          <Text style={styles.featureItem}>• Paper Trading Mode</Text>
          <Text style={styles.featureItem}>• Trade Execution</Text>
        </View>
        
        <TouchableOpacity style={styles.comingSoonButton} disabled>
          <Text style={styles.comingSoonText}>Coming in TradeItUp</Text>
          <Icon name="launch" size={16} color="#8E8E93" />
        </TouchableOpacity>
      </View>
      
      <View style={styles.disclaimer}>
        <Text style={styles.disclaimerText}>
          BetItUp provides analysis only. No trading execution is performed in this platform.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1C1C1E',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#2C2C2E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    color: '#FF9F0A',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  placeholder: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  placeholderTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  placeholderDescription: {
    color: '#8E8E93',
    fontSize: 14,
    marginBottom: 16,
    textAlign: 'center',
    lineHeight: 20,
  },
  featureList: {
    marginBottom: 16,
  },
  featureItem: {
    color: '#8E8E93',
    fontSize: 13,
    marginBottom: 4,
    textAlign: 'center',
  },
  comingSoonButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#2C2C2E',
    borderRadius: 8,
    opacity: 0.7,
  },
  comingSoonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
    marginRight: 6,
  },
  disclaimer: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#2C2C2E',
  },
  disclaimerText: {
    color: '#8E8E93',
    fontSize: 11,
    textAlign: 'center',
    fontStyle: 'italic',
  },
});