import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import type { OfferCard } from "@shared/schema";
import { optimizeLightboxUrl } from "@/lib/cloudinaryUtils";

interface OfferLightboxProps {
  offer: OfferCard | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function OfferLightbox({ offer, isOpen, onClose }: OfferLightboxProps) {
  if (!offer) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative max-w-4xl w-full mx-4 max-h-[90vh] overflow-hidden rounded-lg bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>

            {/* Offer Content */}
            <div className="flex flex-col lg:flex-row h-full">
              {/* Image Section */}
              <div className="lg:w-2/3 relative">
                {offer.image_url && (
                  <img
                    src={optimizeLightboxUrl(offer.image_url)}
                    alt={offer.title}
                    className="w-full h-64 lg:h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent lg:hidden"></div>
              </div>

              {/* Details Section */}
              <div className="lg:w-1/3 p-6 lg:p-8 flex flex-col justify-center bg-white">
                <div className="space-y-4">
                  <h2 className="text-3xl lg:text-4xl font-bold font-playfair text-primary">
                    {offer.title}
                  </h2>
                  
                  {offer.description && (
                    <p className="text-gray-600 text-lg leading-relaxed">
                      {offer.description}
                    </p>
                  )}

                  <div className="flex items-center space-x-2">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      offer.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {offer.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  {offer.link_url && (
                    <a
                      href={offer.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-6 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      View Details
                    </a>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
} 