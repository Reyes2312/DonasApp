import React, { useMemo, useCallback, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Animated,
  Dimensions,
  FlatList,
  StatusBar,
  Platform
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import DonutList from '../components/DonutList';
import CartIcon from '../components/CartIcon';
import { mockDonuts, categories, getDonutsByCategory, searchDonuts } from '../data/mockData';
import { RootStackParamList } from '../../App';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth >= 768;
const isSmallDevice = screenHeight < 700;


const STATUS_BAR_HEIGHT = Platform.OS === 'ios' ? (screenHeight >= 812 ? 44 : 20) : StatusBar.currentHeight || 24;
const HEADER_TOP_PADDING = Platform.OS === 'ios' ? (screenHeight >= 812 ? 10 : 15) : 10;

type NavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen: React.FC = React.memo(() => {
  const navigation = useNavigation<NavigationProp>();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchAnim = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const memoizedDonuts = useMemo(() => {
    let filteredDonuts = getDonutsByCategory(selectedCategory);
    
    if (searchQuery.trim()) {
      filteredDonuts = searchDonuts(searchQuery);
    }
    
    return filteredDonuts;
  }, [selectedCategory, searchQuery]);

  const handleCartPress = useCallback(() => {
    navigation.navigate('Cart');
  }, [navigation]);

  const handleSearchFocus = useCallback(() => {
    setIsSearchFocused(true);
    Animated.timing(searchAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [searchAnim]);

  const handleSearchBlur = useCallback(() => {
    setIsSearchFocused(false);
    Animated.timing(searchAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [searchAnim]);

  const clearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  const searchScale = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.02]
  });

  const searchElevation = searchAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 8]
  });


  const renderHeader = useCallback(() => (
    <View style={[
      styles.header,
      isSmallDevice && styles.headerSmall
    ]}>
      <View style={[
        styles.headerTop,
        isSmallDevice && styles.headerTopSmall
      ]}>
        <View style={styles.titleContainer}>
          <Text style={[
            styles.title,
            isSmallDevice && styles.titleSmall,
            isTablet && styles.titleTablet
          ]}>🍩 Donas Deliciosas</Text>
          <Text style={[
            styles.subtitle,
            isSmallDevice && styles.subtitleSmall,
            isTablet && styles.subtitleTablet
          ]}>Las más frescas y esponjosas de la ciudad</Text>
        </View>
        <CartIcon onPress={handleCartPress} />
      </View>

      {/* Barra de búsqueda */}
      <Animated.View 
        style={[
          styles.searchContainer,
          isSmallDevice && styles.searchContainerSmall,
          isTablet && styles.searchContainerTablet,
          {
            transform: [{ scale: searchScale }],
            elevation: searchElevation
          }
        ]}
      >
        <TextInput
          style={[
            styles.searchInput,
            isSmallDevice && styles.searchInputSmall,
            isTablet && styles.searchInputTablet
          ]}
          placeholder="🔍 Buscar donas..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onFocus={handleSearchFocus}
          onBlur={handleSearchBlur}
        />
        {searchQuery ? (
          <TouchableOpacity 
            style={[
              styles.clearButton,
              isSmallDevice && styles.clearButtonSmall
            ]} 
            onPress={clearSearch}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </Animated.View>

      {/* Estadísticas */}
      <View style={[
        styles.stats,
        isSmallDevice && styles.statsSmall,
        isTablet && styles.statsTablet
      ]}>
        <View style={styles.statItem}>
          <Text style={[
            styles.statNumber,
            isSmallDevice && styles.statNumberSmall,
            isTablet && styles.statNumberTablet
          ]}>{memoizedDonuts.length}</Text>
          <Text style={[
            styles.statLabel,
            isSmallDevice && styles.statLabelSmall
          ]}>Donas</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[
            styles.statNumber,
            isSmallDevice && styles.statNumberSmall,
            isTablet && styles.statNumberTablet
          ]}>⭐ 4.7</Text>
          <Text style={[
            styles.statLabel,
            isSmallDevice && styles.statLabelSmall
          ]}>Rating</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[
            styles.statNumber,
            isSmallDevice && styles.statNumberSmall,
            isTablet && styles.statNumberTablet
          ]}>🚚 30min</Text>
          <Text style={[
            styles.statLabel,
            isSmallDevice && styles.statLabelSmall
          ]}>Envío</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={[
            styles.statNumber,
            isSmallDevice && styles.statNumberSmall,
            isTablet && styles.statNumberTablet
          ]}>🔥</Text>
          <Text style={[
            styles.statLabel,
            isSmallDevice && styles.statLabelSmall
          ]}>Frescas</Text>
        </View>
      </View>
    </View>
  ), [memoizedDonuts.length, searchQuery, searchScale, searchElevation, handleCartPress, handleSearchFocus, handleSearchBlur, clearSearch]);


  const renderCategories = useCallback(() => (
    <View style={[
      styles.categoriesSection,
      isSmallDevice && styles.categoriesSectionSmall
    ]}>
      <Text style={[
        styles.sectionTitle,
        isSmallDevice && styles.sectionTitleSmall,
        isTablet && styles.sectionTitleTablet
      ]}>Categorías</Text>
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.categoriesContainer,
          isTablet && styles.categoriesContainerTablet
        ]}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.categoryButton,
              isSmallDevice && styles.categoryButtonSmall,
              isTablet && styles.categoryButtonTablet,
              selectedCategory === item.id && styles.categoryButtonActive
            ]}
            onPress={() => setSelectedCategory(item.id)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                isSmallDevice && styles.categoryButtonTextSmall,
                isTablet && styles.categoryButtonTextTablet,
                selectedCategory === item.id && styles.categoryButtonTextActive
              ]}
            >
              {item.name}
            </Text>
            <View style={[
              styles.categoryCount,
              isSmallDevice && styles.categoryCountSmall
            ]}>
              <Text style={[
                styles.categoryCountText,
                isSmallDevice && styles.categoryCountTextSmall
              ]}>
                {item.count}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  ), [selectedCategory]);

  const renderResultsInfo = useCallback(() => (
    <View style={[
      styles.resultsInfo,
      isSmallDevice && styles.resultsInfoSmall
    ]}>
      <Text style={[
        styles.resultsText,
        isSmallDevice && styles.resultsTextSmall,
        isTablet && styles.resultsTextTablet
      ]}>
        {searchQuery ? (
          <>
            {memoizedDonuts.length} resultado{memoizedDonuts.length !== 1 ? 's' : ''} para "
            <Text style={styles.searchQueryText}>"{searchQuery}"</Text>
          </>
        ) : (
          `${memoizedDonuts.length} dona${memoizedDonuts.length !== 1 ? 's' : ''} disponible${memoizedDonuts.length !== 1 ? 's' : ''}`
        )}
      </Text>
      
      {(selectedCategory !== 'all' || searchQuery) && (
        <TouchableOpacity 
          style={[
            styles.clearFiltersButton,
            isSmallDevice && styles.clearFiltersButtonSmall
          ]}
          onPress={() => {
            setSelectedCategory('all');
            setSearchQuery('');
          }}
        >
          <Text style={[
            styles.clearFiltersText,
            isSmallDevice && styles.clearFiltersTextSmall
          ]}>Limpiar filtros</Text>
        </TouchableOpacity>
      )}
    </View>
  ), [memoizedDonuts.length, searchQuery, selectedCategory]);


  const renderListHeader = useCallback(() => (
    <View style={[
      styles.listHeader,
      isSmallDevice && styles.listHeaderSmall
    ]}>
      {renderHeader()}
      {renderCategories()}
      {renderResultsInfo()}
    </View>
  ), [renderHeader, renderCategories, renderResultsInfo]);

 
  const renderDonutList = useCallback(() => (
    <View style={[
      styles.donutListContainer,
      isSmallDevice && styles.donutListContainerSmall
    ]}>
      <DonutList 
        donuts={memoizedDonuts}
        onRefresh={() => new Promise(resolve => setTimeout(resolve, 1000))}
      />
    </View>
  ), [memoizedDonuts]);

  const renderItemSeparator = useCallback(() => (
    <View style={styles.separator} />
  ), []);


  const renderListFooter = useCallback(() => (
    <View style={[
      styles.footer,
      isSmallDevice && styles.footerSmall
    ]}>
      <Text style={[
        styles.footerText,
        isSmallDevice && styles.footerTextSmall,
        isTablet && styles.footerTextTablet
      ]}>
        🍩 ¡Disfruta de nuestras deliciosas donas!
      </Text>
    </View>
  ), []);

  const flatListData = useMemo(() => [
    { type: 'header', id: 'header' },
    { type: 'donuts', id: 'donuts' }
  ], []);

  const renderItem = useCallback(({ item }: { item: { type: string; id: string } }) => {
    switch (item.type) {
      case 'header':
        return renderListHeader();
      case 'donuts':
        return renderDonutList();
      default:
        return null;
    }
  }, [renderListHeader, renderDonutList]);

  const keyExtractor = useCallback((item: { type: string; id: string }) => item.id, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />
      <FlatList
        ref={flatListRef}
        data={flatListData}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        showsVerticalScrollIndicator={false}
        stickyHeaderIndices={[0]}
        ListFooterComponent={renderListFooter}
        ItemSeparatorComponent={renderItemSeparator}
        contentContainerStyle={[
          styles.flatListContent,
          isSmallDevice && styles.flatListContentSmall
        ]}
        initialNumToRender={2}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews={true}
        updateCellsBatchingPeriod={50}
      />
    </SafeAreaView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  flatListContent: {
    flexGrow: 1,
  },
  flatListContentSmall: {

  },
  listHeader: {
    backgroundColor: 'white',
    paddingTop: HEADER_TOP_PADDING, 
  },
  listHeaderSmall: {
    paddingTop: HEADER_TOP_PADDING - 4,
  },
  header: {
    backgroundColor: 'white',
    paddingBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  headerSmall: {
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    marginTop: 25
  },
  headerTopSmall: {
    paddingTop: 6,
    paddingBottom: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  titleSmall: {
    fontSize: 24,
    marginBottom: 2,
  },
  titleTablet: {
    fontSize: 32,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  subtitleSmall: {
    fontSize: 12,
  },
  subtitleTablet: {
    fontSize: 16,
  },
  searchContainer: {
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchContainerSmall: {
    marginBottom: 12,
    borderRadius: 12,
  },
  searchContainerTablet: {
    marginHorizontal: 40,
    borderRadius: 20,
  },
  searchInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  searchInputSmall: {
    paddingVertical: 12,
    fontSize: 14,
  },
  searchInputTablet: {
    paddingVertical: 16,
    fontSize: 18,
  },
  clearButton: {
    padding: 8,
    marginRight: 8,
  },
  clearButtonSmall: {
    padding: 6,
    marginRight: 6,
  },
  clearButtonText: {
    fontSize: 16,
    color: '#999',
    fontWeight: 'bold',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  statsSmall: {
    paddingHorizontal: 16,
  },
  statsTablet: {
    paddingHorizontal: 40,
  },
  statItem: {
    alignItems: 'center',
    padding: 8,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#E91E63',
    marginBottom: 4,
  },
  statNumberSmall: {
    fontSize: 14,
    marginBottom: 2,
  },
  statNumberTablet: {
    fontSize: 18,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  statLabelSmall: {
    fontSize: 10,
  },
  categoriesSection: {
    backgroundColor: 'white',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  categoriesSectionSmall: {
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 12,
    marginHorizontal: 20,
  },
  sectionTitleSmall: {
    fontSize: 16,
    marginBottom: 8,
  },
  sectionTitleTablet: {
    fontSize: 22,
    marginHorizontal: 40,
  },
  categoriesContainer: {
    paddingHorizontal: 16,
  },
  categoriesContainerTablet: {
    paddingHorizontal: 36,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryButtonSmall: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  categoryButtonTablet: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
  },
  categoryButtonActive: {
    backgroundColor: '#E91E63',
    borderColor: '#E91E63',
  },
  categoryButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginRight: 8,
  },
  categoryButtonTextSmall: {
    fontSize: 12,
    marginRight: 6,
  },
  categoryButtonTextTablet: {
    fontSize: 16,
    marginRight: 10,
  },
  categoryButtonTextActive: {
    color: 'white',
  },
  categoryCount: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  categoryCountSmall: {
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 6,
  },
  categoryCountText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  categoryCountTextSmall: {
    fontSize: 10,
  },
  resultsInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  resultsInfoSmall: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resultsText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  resultsTextSmall: {
    fontSize: 12,
  },
  resultsTextTablet: {
    fontSize: 16,
  },
  searchQueryText: {
    color: '#E91E63',
    fontWeight: 'bold',
  },
  clearFiltersButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#ffebee',
    borderRadius: 8,
  },
  clearFiltersButtonSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  clearFiltersText: {
    fontSize: 12,
    color: '#E91E63',
    fontWeight: '600',
  },
  clearFiltersTextSmall: {
    fontSize: 10,
  },
  donutListContainer: {
    backgroundColor: 'white',
    minHeight: 400,
  },
  donutListContainerSmall: {
    minHeight: 300,
  },
  separator: {
    height: 1,
    backgroundColor: '#f0f0f0',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'white',
  },
  footerSmall: {
    padding: 16,
  },
  footerText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  footerTextSmall: {
    fontSize: 14,
  },
  footerTextTablet: {
    fontSize: 18,
  },
});

export default HomeScreen;