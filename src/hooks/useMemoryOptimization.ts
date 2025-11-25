import { useEffect, useRef, useCallback, useMemo } from 'react';
import { AppState, AppStateStatus, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

interface MemoryOptimizationConfig {
  clearCacheOnBackground?: boolean;
  enableMemoryWarnings?: boolean;
  maxCacheSize?: number;
  enableAnalytics?: boolean;
  cacheStrategy?: 'lru' | 'fifo' | 'priority';
}

interface CacheEntry {
  data: any;
  timestamp: number;
  lastAccessed: number;
  size: number;
  priority: number;
  critical: boolean;
}

interface MemoryMetrics {
  cacheSize: number;
  memoryUsage: number;
  hitRate: number;
  missRate: number;
}

export const useMemoryOptimization = (config: MemoryOptimizationConfig = {}) => {
  const {
    clearCacheOnBackground = true,
    enableMemoryWarnings = true,
    maxCacheSize = 50,
    enableAnalytics = false,
    cacheStrategy = 'lru'
  } = config;

  const cacheRef = useRef<Map<string, CacheEntry>>(new Map());
  const appStateRef = useRef(AppState.currentState);
  const metricsRef = useRef({
    hits: 0,
    misses: 0,
    totalOperations: 0
  });


  useEffect(() => {
    if (!clearCacheOnBackground) return;

    const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === 'active') {

        clearOldCache();
      }
      
      if (nextAppState === 'background') {
       
        clearNonCriticalCache();
      }
      
      appStateRef.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [clearCacheOnBackground]);


  const clearOldCache = useCallback(() => {
    const now = Date.now();
    const entries = Array.from(cacheRef.current.entries());
    
    if (entries.length <= maxCacheSize) return;

    let entriesToKeep: [string, CacheEntry][];

    switch (cacheStrategy) {
      case 'lru': 
        entriesToKeep = entries
          .sort((a, b) => b[1].lastAccessed - a[1].lastAccessed)
          .slice(0, maxCacheSize);
        break;
      
      case 'fifo': 
        entriesToKeep = entries
          .sort((a, b) => b[1].timestamp - a[1].timestamp)
          .slice(0, maxCacheSize);
        break;
      
      case 'priority': 
        entriesToKeep = entries
          .sort((a, b) => b[1].priority - a[1].priority)
          .slice(0, maxCacheSize);
        break;
      
      default:
        entriesToKeep = entries.slice(0, maxCacheSize);
    }

    cacheRef.current = new Map(entriesToKeep);
  }, [maxCacheSize, cacheStrategy]);

  const clearNonCriticalCache = useCallback(() => {
    const entries = Array.from(cacheRef.current.entries());
    const criticalEntries = entries.filter(([_, value]) => value.critical);
    cacheRef.current = new Map(criticalEntries);
  }, []);

  const estimateSize = useCallback((data: any): number => {
    try {
      const jsonString = JSON.stringify(data);
      return new Blob([jsonString]).size / 1024; 
    } catch {
      return 1; 
    }
  }, []);

  const setCache = useCallback((key: string, value: any, options: {
    critical?: boolean;
    priority?: number;
    ttl?: number; 
  } = {}) => {
    const { critical = false, priority = 1, ttl } = options;
    
    const size = estimateSize(value);
    const now = Date.now();

    cacheRef.current.set(key, {
      data: value,
      timestamp: now,
      lastAccessed: now,
      size,
      priority,
      critical
    });

 
    if (cacheRef.current.size > maxCacheSize * 1.2) {
      clearOldCache();
    }


    if (ttl) {
      setTimeout(() => {
        if (cacheRef.current.has(key)) {
          const entry = cacheRef.current.get(key)!;
          if (entry.timestamp + ttl < Date.now()) {
            cacheRef.current.delete(key);
          }
        }
      }, ttl);
    }
  }, [maxCacheSize, clearOldCache, estimateSize]);

  const getCache = useCallback((key: string) => {
    metricsRef.current.totalOperations++;
    
    const cached = cacheRef.current.get(key);
    if (cached) {
      metricsRef.current.hits++;

      cached.lastAccessed = Date.now();
      return cached.data;
    }
    
    metricsRef.current.misses++;
    return null;
  }, []);

  const clearCache = useCallback((key?: string) => {
    if (key) {
      cacheRef.current.delete(key);
    } else {
      cacheRef.current.clear();
      metricsRef.current = { hits: 0, misses: 0, totalOperations: 0 };
    }
  }, []);


  const getMemoryInfo = useCallback((): MemoryMetrics => {
    const entries = Array.from(cacheRef.current.values());
    const totalSize = entries.reduce((sum, entry) => sum + entry.size, 0);
    
    const hitRate = metricsRef.current.totalOperations > 0 
      ? metricsRef.current.hits / metricsRef.current.totalOperations 
      : 0;
    
    const missRate = metricsRef.current.totalOperations > 0 
      ? metricsRef.current.misses / metricsRef.current.totalOperations 
      : 0;

    return {
      cacheSize: cacheRef.current.size,
      memoryUsage: totalSize,
      hitRate,
      missRate
    };
  }, []);

  const getCacheStats = useCallback(() => {
    const entries = Array.from(cacheRef.current.entries());
    return {
      totalEntries: entries.length,
      criticalEntries: entries.filter(([_, entry]) => entry.critical).length,
      averageSize: entries.reduce((sum, [_, entry]) => sum + entry.size, 0) / entries.length,
      oldestEntry: entries.length > 0 ? Math.min(...entries.map(([_, entry]) => entry.timestamp)) : 0,
      newestEntry: entries.length > 0 ? Math.max(...entries.map(([_, entry]) => entry.timestamp)) : 0
    };
  }, []);

  const screenSize = useMemo(() => {
    if (screenWidth >= 1024) return 'large';
    if (screenWidth >= 768) return 'medium';
    return 'small';
  }, []);

  const optimizedMaxCacheSize = useMemo(() => {
    switch (screenSize) {
      case 'large': return maxCacheSize * 2;
      case 'medium': return maxCacheSize * 1.5;
      default: return maxCacheSize;
    }
  }, [screenSize, maxCacheSize]);

  return {
    setCache,
    getCache,
    clearCache,
    getMemoryInfo,
    getCacheStats,
    clearOldCache,
    clearNonCriticalCache,
    screenSize,
    optimizedMaxCacheSize,
    metrics: metricsRef.current
  };
};


export const useListOptimization = <T>(
  data: T[], 
  config: {
    pageSize?: number;
    initialLoad?: number;
    bufferSize?: number;
    enableInfiniteScroll?: boolean;
  } = {}
) => {
  const {
    pageSize = 10,
    initialLoad = 8,
    bufferSize = 5,
    enableInfiniteScroll = true
  } = config;

  const [visibleRange, setVisibleRange] = useState({ 
    start: 0, 
    end: initialLoad 
  });
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  
  const visibleData = useMemo(() => {
    return data.slice(visibleRange.start, visibleRange.end);
  }, [data, visibleRange]);

  const loadMore = useCallback(async () => {
    if (!enableInfiniteScroll || isLoadingMore) return;
    
    setIsLoadingMore(true);
    

    await new Promise(resolve => setTimeout(resolve, 500));
    
    setVisibleRange(prev => ({
      start: 0,
      end: Math.min(prev.end + pageSize, data.length)
    }));
    
    setIsLoadingMore(false);
  }, [data.length, pageSize, enableInfiniteScroll, isLoadingMore]);

  const resetPagination = useCallback(() => {
    setVisibleRange({ start: 0, end: initialLoad });
  }, [initialLoad]);

  const jumpToIndex = useCallback((index: number) => {
    const start = Math.max(0, index - bufferSize);
    const end = Math.min(data.length, index + pageSize + bufferSize);
    setVisibleRange({ start, end });
  }, [data.length, pageSize, bufferSize]);

  return {
    visibleData,
    loadMore,
    resetPagination,
    jumpToIndex,
    hasMore: visibleRange.end < data.length,
    isLoadingMore,
    currentRange: visibleRange,
    totalItems: data.length,
    progress: data.length > 0 ? visibleRange.end / data.length : 0
  };
};


export const useImageMemoryManager = () => {
  const { setCache, getCache, clearCache, getMemoryInfo } = useMemoryOptimization({
    maxCacheSize: 30,
    cacheStrategy: 'lru'
  });

  const cacheImage = useCallback((key: string, imageData: any, isCritical: boolean = false) => {
    setCache(`image_${key}`, imageData, {
      critical: isCritical,
      priority: isCritical ? 10 : 1,
      ttl: 1000 * 60 * 30 
    });
  }, [setCache]);

  const getCachedImage = useCallback((key: string) => {
    return getCache(`image_${key}`);
  }, [getCache]);

  const preloadImages = useCallback(async (imageUrls: string[]) => {
    const results = await Promise.allSettled(
      imageUrls.map(async (url, index) => {
        try {
 
          await new Promise(resolve => setTimeout(resolve, 100));
          cacheImage(`preload_${index}`, { url, preloaded: true });
          return { url, success: true };
        } catch (error) {
          return { url, success: false, error };
        }
      })
    );
    return results;
  }, [cacheImage]);

  return {
    cacheImage,
    getCachedImage,
    preloadImages,
    clearImageCache: () => clearCache(),
    getImageMemoryInfo: getMemoryInfo
  };
};