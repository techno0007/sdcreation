import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Photo } from "@shared/schema";

interface LightboxProps {
  photos: (Photo | { id: number; title: string; category: string; cloudinary_url: string; thumbnail_url?: string })[];
  isOpen: boolean;
  onClose: () => void;
  currentIndex: number;
  onIndexChange: (index: number) => void;
}

export default function Lightbox({ photos, isOpen, onClose, currentIndex, onIndexChange }: LightboxProps) {
  const showPrevious = () => {
    onIndexChange((currentIndex - 1 + photos.length) % photos.length);
  };

  const showNext = () => {
    onIndexChange((currentIndex + 1) % photos.length);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowLeft':
          showPrevious();
          break;
        case 'ArrowRight':
          showNext();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen || photos.length === 0) return null;

  const currentPhoto = photos[currentIndex];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
      >
        {/* Overlay */}
        <div 
          className="lightbox-overlay absolute inset-0"
          onClick={onClose}
          data-testid="lightbox-overlay"
        />
        
        {/* Navigation Buttons */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white hover:bg-black/70 transition-colors z-10 h-12 w-12"
          onClick={showPrevious}
          data-testid="button-previous"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>
        
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white hover:bg-black/70 transition-colors z-10 h-12 w-12"
          onClick={showNext}
          data-testid="button-next"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>
        
        {/* Close Button */}
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 right-4 bg-black/50 text-white hover:bg-black/70 transition-colors z-10 h-12 w-12"
          onClick={onClose}
          data-testid="button-close"
        >
          <X className="h-6 w-6" />
        </Button>
        
        {/* Image Container */}
        <motion.div 
          className="relative max-w-5xl max-h-full p-4"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          exit={{ scale: 0.8 }}
          transition={{ duration: 0.3 }}
        >
          <img 
            src={currentPhoto.cloudinary_url} 
            alt={currentPhoto.title}
            className="max-w-full max-h-full object-contain"
            data-testid="lightbox-image"
          />
        </motion.div>
        
        {/* Image Info */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-lg">
          <div className="text-center text-sm" data-testid="image-counter">
            {currentIndex + 1} / {photos.length}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
