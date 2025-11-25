import { useState, useEffect, useCallback } from 'react';
import { Image, Dimensions } from 'react-native';

const { width: screenWidth } = Dimensions.get('window');

interface ImageLoadState {
  isLoading: boolean;
  error: string | null;
  width: number;
  height: number;
  aspectRatio: number;
}

interface ImageLoaderConfig {
  retryCount?: number;
  timeout?: number;
  enableCache?: boolean;
  optimizeForScreen?: boolean;
  maxWidth?: number;
}

export const useImageLoader = (
  source: any,
  config: ImageLoaderConfig = {}
) => {
  const {
    retryCount = 3,
    timeout = 15000,
    enableCache = true,
    optimizeForScreen = true,
    maxWidth = screenWidth
  } = config;

  const [loadState, setLoadState] = useState<ImageLoadState>({
    isLoading: true,
    error: null,
    width: 0,
    height: 0,
    aspectRatio: 1
  });

  const [retryAttempt, setRetryAttempt] = useState(0);

  const loadImage = useCallback(async () => {
    if (!source) {
      setLoadState(prev => ({
        ...prev,
        isLoading: false,
        error: 'No se proporcionó fuente de imagen'
      }));
      return;
    }

    try {
      setLoadState(prev => ({ 
        ...prev, 
        isLoading: true, 
        error: null 
      }));


      if (enableCache && typeof source !== 'number') {
        try {
          await Image.prefetch(typeof source === 'string' ? source : source.uri);
        } catch (prefetchError) {
          console.warn('Prefetch failed, continuing with normal load:', prefetchError);
        }
      }

      const loadPromise = new Promise<{ width: number; height: number }>(
        (resolve, reject) => {
          if (typeof source === 'number') {
           
            const { width, height } = Image.resolveAssetSource(source);
            resolve({ width, height });
          } else {
           
            Image.getSize(
              source.uri || source,
              (width, height) => resolve({ width, height }),
              (error) => reject(error)
            );
          }
        }
      );

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('Tiempo de carga de imagen agotado')), timeout);
      });

      const { width: originalWidth, height: originalHeight } = 
        await Promise.race([loadPromise, timeoutPromise]);


      let finalWidth = originalWidth;
      let finalHeight = originalHeight;

      if (optimizeForScreen && originalWidth > maxWidth) {
        const scale = maxWidth / originalWidth;
        finalWidth = maxWidth;
        finalHeight = originalHeight * scale;
      }

      const aspectRatio = finalWidth / finalHeight;

      setLoadState({
        isLoading: false,
        error: null,
        width: finalWidth,
        height: finalHeight,
        aspectRatio
      });

    } catch (error) {
      console.warn('Error cargando imagen:', error);

      if (retryAttempt < retryCount) {
        const delay = Math.min(1000 * Math.pow(2, retryAttempt), 10000); 
        setTimeout(() => {
          setRetryAttempt(prev => prev + 1);
        }, delay);
      } else {
        setLoadState(prev => ({
          ...prev,
          isLoading: false,
          error: error instanceof Error ? error.message : 'Error al cargar la imagen'
        }));
      }
    }
  }, [source, retryCount, timeout, enableCache, optimizeForScreen, maxWidth, retryAttempt]);

  useEffect(() => {
    loadImage();
  }, [loadImage]);

  useEffect(() => {
    setRetryAttempt(0);
    setLoadState({
      isLoading: true,
      error: null,
      width: 0,
      height: 0,
      aspectRatio: 1
    });
  }, [source]);

  const retry = useCallback(() => {
    setRetryAttempt(0);
    setLoadState(prev => ({ 
      ...prev, 
      isLoading: true, 
      error: null 
    }));
  }, []);

  const optimizedSize = useCallback((containerWidth: number) => {
    if (!loadState.width || !loadState.height) {
      return { width: containerWidth, height: containerWidth };
    }

    const aspectRatio = loadState.aspectRatio;
    return {
      width: containerWidth,
      height: containerWidth / aspectRatio
    };
  }, [loadState.aspectRatio, loadState.width, loadState.height]);

  return {
    ...loadState,
    retry,
    optimizedSize
  };
};


export const useImagePreloader = (imageSources: any[], config: ImageLoaderConfig = {}) => {
  const [loadedCount, setLoadedCount] = useState(0);
  const [errors, setErrors] = useState<Map<number, string>>(new Map());
  const [isComplete, setIsComplete] = useState(false);

  const preloadImages = useCallback(async () => {
    setLoadedCount(0);
    setErrors(new Map());
    setIsComplete(false);

    const results = await Promise.allSettled(
      imageSources.map(async (source, index) => {
        try {
          if (typeof source === 'number') {
     
            Image.resolveAssetSource(source);
            return { index, success: true };
          } else {
          
            await Image.prefetch(source.uri || source);
            return { index, success: true };
          }
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Error de precarga';
          return { index, success: false, error: errorMsg };
        }
      })
    );

    let successCount = 0;
    const newErrors = new Map();

    results.forEach((result, i) => {
      if (result.status === 'fulfilled' && result.value.success) {
        successCount++;
      } else {
        const error = result.status === 'fulfilled' 
          ? result.value.error 
          : 'Error desconocido';
        newErrors.set(i, error);
      }
      setLoadedCount(i + 1);
    });

    setErrors(newErrors);
    setIsComplete(true);

    return {
      successCount,
      errorCount: newErrors.size,
      total: imageSources.length
    };
  }, [imageSources]);

  useEffect(() => {
    if (imageSources.length > 0) {
      preloadImages();
    }
  }, [imageSources, preloadImages]);

  return {
    loadedCount,
    totalCount: imageSources.length,
    progress: imageSources.length > 0 ? loadedCount / imageSources.length : 0,
    errors: Array.from(errors.entries()),
    isComplete,
    successCount: loadedCount - errors.size,
    errorCount: errors.size
  };
};


export const useProgressiveImageLoad = (sources: { lowRes: any; highRes: any }) => {
  const lowRes = useImageLoader(sources.lowRes, { timeout: 5000 });
  const highRes = useImageLoader(sources.highRes, { timeout: 15000 });

  return {
    lowRes,
    highRes,
    isLowResLoaded: !lowRes.isLoading && !lowRes.error,
    isHighResLoaded: !highRes.isLoading && !highRes.error,
    currentSource: !highRes.isLoading && !highRes.error ? sources.highRes : sources.lowRes
  };
};