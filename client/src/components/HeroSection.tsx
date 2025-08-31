import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useCallback } from "react";
import type { Banner } from "@shared/schema";
import { optimizeCloudinaryUrl } from "@/lib/cloudinaryUtils";

export default function HeroSection() {
  const [currentBannerIndex, setCurrentBannerIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const { data: banners = [], isLoading } = useQuery<Banner[]>({
    queryKey: ["/api/banners/active-all"],
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (replaced cacheTime with gcTime)
  });



  // Auto-rotate banners every 5 seconds
  useEffect(() => {
    if (!Array.isArray(banners) || banners.length <= 1) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentBannerIndex((prev) => (prev + 1) % banners.length);
        setIsTransitioning(false);
      }, 300); // Transition duration
    }, 5000);

    return () => clearInterval(interval);
  }, [banners]);

  // Manual navigation
  const goToBanner = useCallback((index: number) => {
    if (index === currentBannerIndex) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentBannerIndex(index);
      setIsTransitioning(false);
    }, 300);
  }, [currentBannerIndex]);

  const currentBanner = banners[currentBannerIndex] || null;

  // Optimize banner image for hero section
  const imageUrl = currentBanner?.image_url 
    ? optimizeCloudinaryUrl(currentBanner.image_url, 1920, 800, 85)
    : '';

  // Preload next image for smooth transitions
  useEffect(() => {
    if (Array.isArray(banners) && banners.length > 1) {
      const nextIndex = (currentBannerIndex + 1) % banners.length;
      const nextBanner = banners[nextIndex];
      if (nextBanner?.image_url) {
        const img = new Image();
        img.src = optimizeCloudinaryUrl(nextBanner.image_url, 1920, 800, 85);
      }
    }
  }, [currentBannerIndex, banners]);

  return (
    <section className="relative overflow-hidden">
      <div className="bengali-pattern">
        <div className="relative h-96 lg:h-[500px] bg-cover bg-center">
          {/* Background Image with Optimization */}
          {imageUrl && (
            <div 
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
              style={{
                backgroundImage: `linear-gradient(rgba(139, 21, 56, 0.3), rgba(139, 21, 56, 0.3)), url('${imageUrl}')`,
                opacity: isTransitioning ? 0.8 : 1
              }}
            />
          )}
          
          {/* Fallback gradient when no image */}
          {!imageUrl && (
            <div 
              className="absolute inset-0"
              style={{
                background: 'linear-gradient(rgba(139, 21, 56, 0.8), rgba(139, 21, 56, 0.8))'
              }}
            />
          )}

          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-primary/20">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
            </div>
          )}

          {/* Content */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-white px-4 z-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentBanner?.id || 'default'}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -30 }}
                  transition={{ duration: 0.5 }}
                >
                  <motion.h2 
                    className="text-4xl lg:text-6xl font-bold font-playfair mb-4 drop-shadow-lg"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                  >
                    {currentBanner?.title || "Capture Your Special Moments"}
                  </motion.h2>
                  
                  <motion.p 
                    className="text-xl lg:text-2xl mb-8 font-dancing drop-shadow-md"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                  >
                    {currentBanner?.description || "Professional Bengali Wedding Photography"}
                  </motion.p>
                  
                  <motion.div 
                    className="flex flex-col sm:flex-row gap-4 justify-center"
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                  >
                    <Button
                      asChild
                      className="bg-secondary hover:bg-secondary/90 text-secondary-foreground px-8 py-3 rounded-lg font-semibold hover-lift"
                      data-testid="button-book-now"
                    >
                      <a 
                        href="https://wa.me/918509969881?text=Hi%20SD%20Creation,%20I%20saw%20your%20website%20and%20I%20am%20very%20much%20interested%20in%20your%20photography."
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.097z"/>
                        </svg>
                        Book Now
                      </a>
                    </Button>
                    
                    <Button
                      asChild
                      variant="outline"
                      className="bg-transparent border-2 border-white text-white hover:bg-white hover:text-primary px-8 py-3 rounded-lg font-semibold hover-lift"
                      data-testid="button-contact-now"
                    >
                      <a 
                        href="https://wa.me/918013607920?text=Hi%20SD%20Creation,%20I%20saw%20your%20website%20and%20I%20am%20very%20much%20interested%20in%20your%20photography."
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M6.62 10.79c1.44 2.83 3.76 5.15 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                        </svg>
                        Contact Now
                      </a>
                    </Button>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Banner Navigation Dots */}
          {Array.isArray(banners) && banners.length > 1 && (
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2 z-20">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => goToBanner(index)}
                  className={`w-3 h-3 rounded-full transition-all duration-300 ${
                    index === currentBannerIndex 
                      ? 'bg-white scale-110' 
                      : 'bg-white/50 hover:bg-white/75'
                  }`}
                  aria-label={`Go to banner ${index + 1}`}
                />
              ))}
            </div>
          )}

          {/* Navigation Arrows */}
          {Array.isArray(banners) && banners.length > 1 && (
            <>
              <button
                onClick={() => goToBanner((currentBannerIndex - 1 + banners.length) % banners.length)}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all duration-300 z-20"
                aria-label="Previous banner"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <button
                onClick={() => goToBanner((currentBannerIndex + 1) % banners.length)}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 rounded-full transition-all duration-300 z-20"
                aria-label="Next banner"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
