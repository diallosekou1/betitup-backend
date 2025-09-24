import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';
import AssetCard from '../components/AssetCard';
import ScoreModal from '../components/ScoreModal';
import { fetchAssets, fetchAssetScore, addToWatchlist } from '../services/api';

const ASSET_TYPES = [
  { key: 'stocks', label: 'Stocks', icon: 'trending-up' },
  { key: 'crypto', label: 'Crypto', icon: 'currency-bitcoin' },
  { key: 'forex', label: 'Forex', icon: 'attach-money' },
];

export default function ScannerScreen() {
  const [selectedType, setSelectedType] = useState('stocks');
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [assetScore, setAssetScore] = useState(null);
  const [scoreLoading, setScoreLoading] = useState(false);

  useEffect(() => {
    loadAssets();
  }, [selectedType]);

  const loadAssets = async (showRefreshIndicator = false) => {
    if (showRefreshIndicator) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await fetchAssets(selectedType);
      setAssets(data.assets || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load assets');
      console.error('Load assets error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAssetPress = async (asset) => {
    setSelectedAsset(asset);
    setScoreLoading(true);
    
    try {
      const scoreData = await fetchAssetScore(asset.symbol, selectedType);
      setAssetScore(scoreData);
    } catch (error) {
      Alert.alert('Error', 'Failed to load asset score');
      console.error('Score error:', error);
    } finally {
      setScoreLoading(false);
    }
  };

  const handleAddToWatchlist = async (asset) => {
    try {
      await addToWatchlist({
        symbol: asset.symbol,
        asset_type: selectedType,
      });
      Alert.alert('Success', `${asset.symbol} added to watchlist`);
    } catch (error) {
      Alert.alert('Error', 'Failed to add to watchlist');
      console.error('Watchlist error:', error);
    }
  };

  const renderAsset = ({ item }) => (
    <AssetCard
      asset={item}
      onPress={() => handleAssetPress(item)}
      onAddToWatchlist={() => handleAddToWatchlist(item)}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Asset Type Selector */}
      <View style={styles.typeSelector}>
        {ASSET_TYPES.map((type) => (
          <TouchableOpacity
            key={type.key}
            style={[
              styles.typeButton,
              selectedType === type.key && styles.selectedTypeButton,
            ]}
            onPress={() => setSelectedType(type.key)}
          >
            <Text
              style={[
                styles.typeButtonText,
                selectedType === type.key && styles.selectedTypeButtonText,
              ]}
            >
              {type.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Assets List */}
      <FlatList
        data={assets}
        renderItem={renderAsset}
        keyExtractor={(item) => item.symbol}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadAssets(true)}
            tintColor="#00D4FF"
          />
        }
        showsVerticalScrollIndicator={false}
      />

      {/* Score Modal */}
      {selectedAsset && (
        <ScoreModal
          visible={!!selectedAsset}
          asset={selectedAsset}
          score={assetScore}
          loading={scoreLoading}
          onClose={() => {
            setSelectedAsset(null);
            setAssetScore(null);
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  typeSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: 'space-around',
  },
  typeButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#1C1C1E',
    minWidth: 80,
    alignItems: 'center',
  },
  selectedTypeButton: {
    backgroundColor: '#00D4FF',
  },
  typeButtonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: '500',
  },
  selectedTypeButtonText: {
    color: '#000000',
  },
  listContainer: {
    padding: 16,
  },
});