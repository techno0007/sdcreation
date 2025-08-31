/**
 * Optimizes Cloudinary URLs for better performance and reduced bandwidth
 */

export function optimizeCloudinaryUrl(
  originalUrl: string, 
  width: number = 800, 
  height: number = 600, 
  quality: number = 80
): string {
  if (!originalUrl || !originalUrl.includes('cloudinary.com')) {
    return originalUrl;
  }

  // Parse the Cloudinary URL
  const urlParts = originalUrl.split('/upload/');
  if (urlParts.length !== 2) {
    return originalUrl;
  }

  const baseUrl = urlParts[0] + '/upload/';
  const imagePath = urlParts[1];

  // Build optimization parameters
  const optimizations = [
    `w_${width}`,
    `h_${height}`,
    'c_fill', // crop mode
    `q_${quality}`, // quality
    'f_auto', // automatic format selection (WebP, AVIF, etc.)
    'fl_progressive', // progressive JPEG
  ];

  // Insert optimizations before the version number
  const pathParts = imagePath.split('/');
  const versionIndex = pathParts.findIndex(part => part.startsWith('v'));
  
  if (versionIndex !== -1) {
    pathParts.splice(versionIndex, 0, ...optimizations);
  } else {
    pathParts.unshift(...optimizations);
  }

  return baseUrl + pathParts.join('/');
}

export function optimizeThumbnailUrl(
  originalUrl: string, 
  width: number = 300, 
  height: number = 200
): string {
  return optimizeCloudinaryUrl(originalUrl, width, height, 70);
}

export function optimizeLightboxUrl(
  originalUrl: string, 
  width: number = 1200, 
  height: number = 800
): string {
  return optimizeCloudinaryUrl(originalUrl, width, height, 90);
}

/**
 * Creates responsive image URLs for different screen sizes
 */
export function createResponsiveImageUrls(
  originalUrl: string,
  sizes: { width: number; height: number; quality?: number }[]
): string[] {
  return sizes.map(size => 
    optimizeCloudinaryUrl(
      originalUrl, 
      size.width, 
      size.height, 
      size.quality || 80
    )
  );
}

/**
 * Generates srcset for responsive images
 */
export function generateSrcSet(
  originalUrl: string,
  breakpoints: { width: number; height: number }[]
): string {
  return breakpoints
    .map(bp => {
      const optimizedUrl = optimizeCloudinaryUrl(originalUrl, bp.width, bp.height);
      return `${optimizedUrl} ${bp.width}w`;
    })
    .join(', ');
} 