import React, { useMemo, useCallback, useState, useEffect } from 'react';
import { 
  FlatList, 
  StyleSheet, 
  Text, 
  View, 
  Dimensions,
  RefreshControl,
  ActivityIndicator 
} from 'react-native';
import { Donut } from '../types';
import DonutCard, { getDonutCardLayout } from './DonutCard';

const { width: screenWidth } = Dimensions.get('window');

interface DonutListProps {
  donuts: Donut[];
  onRefresh?: () => Promise<void>;
}

const DonutList: React.FC<DonutListProps> = React.memo(({ donuts, onRefresh }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  
  const { numColumns, cardWidth } = useMemo(() => 
    getDonutCardLayout(screenWidth), 
  []);

  const onRefreshHandler = useCallback(async () => {
    if (!onRefresh) return;
    
    setRefreshing(true);
    try {
      await onRefresh();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh]);

  const loadMore = useCallback(() => {

    if (donuts.length < 20 && !loadingMore) {
      setLoadingMore(true);
      setTimeout(() => setLoadingMore(false), 1000);
    }
  }, [donuts.length, loadingMore]);

  const renderItem = useCallback(({ item, index }: { item: Donut; index: number }) => (
    <View style={[styles.cardContainer, { width: cardWidth }]}>
      <DonutCard donut={item} />
    </View>
  ), [cardWidth]);

  const keyExtractor = useCallback((item: Donut) => item.id, []);

  const memoizedDonuts = useMemo(() => donuts, [donuts]);

  const ListEmptyComponent = useCallback(() => (
    <View style={styles.empty}>
      <Text style={styles.emptyEmoji}>🍩</Text>
      <Text style={styles.emptyTitle}>No hay donas disponibles</Text>
      <Text style={styles.emptySubtitle}>
        Prueba a refrescar o vuelve más tarde
      </Text>
    </View>
  ), []);

  const ListFooterComponent = useCallback(() => (
    loadingMore ? (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#E91E63" />
        <Text style={styles.footerText}>Cargando más donas...</Text>
      </View>
    ) : null
  ), [loadingMore]);

  if (!memoizedDonuts.length) {
    return <ListEmptyComponent />;
  }

  return (
    <FlatList
      data={memoizedDonuts}
      renderItem={renderItem}
      keyExtractor={keyExtractor}
      numColumns={numColumns}
      showsVerticalScrollIndicator={false}
      initialNumToRender={8}
      maxToRenderPerBatch={10}
      windowSize={5}
      removeClippedSubviews={true}
      contentContainerStyle={styles.list}
      columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefreshHandler}
            colors={['#E91E63']}
            tintColor="#E91E63"
          />
        ) : undefined
      }
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      ListEmptyComponent={ListEmptyComponent}
      ListFooterComponent={ListFooterComponent}
      key={numColumns} 
    />
  );
});

const styles = StyleSheet.create({
  list: {
    padding: 16,
    paddingBottom: 32,
  },
  cardContainer: {
    padding: 8,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    minHeight: 300,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  footerText: {
    marginLeft: 12,
    fontSize: 14,
    color: '#666',
  },
});

export default DonutList;