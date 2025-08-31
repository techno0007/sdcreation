import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import type { OfferCard } from "@shared/schema";
import OfferLightbox from "./OfferLightbox";
import { optimizeCloudinaryUrl } from "@/lib/cloudinaryUtils";

export default function OffersSection() {
  const { data: offers, isLoading } = useQuery<OfferCard[]>({
    queryKey: ["/api/offers"],
  });

  const [selectedOffer, setSelectedOffer] = useState<OfferCard | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const displayOffers = (offers || []).slice(0, 3); // Limit to maximum 3 offers

  const handleOfferClick = (offer: OfferCard) => {
    setSelectedOffer(offer);
    setIsLightboxOpen(true);
  };

  const handleCloseLightbox = () => {
    setIsLightboxOpen(false);
    setSelectedOffer(null);
  };

  return (
    <section className="py-16 bg-muted">
      <div className="container mx-auto px-4">
        <motion.div 
          className="text-center mb-12"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl lg:text-4xl font-bold font-playfair text-primary mb-4">
            Special Offers
          </h2>
          <div className="w-24 h-1 bg-secondary mx-auto"></div>
        </motion.div>
        
        {displayOffers.length > 0 ? (
          <div className={`grid gap-8 ${
            displayOffers.length === 1 
              ? 'justify-center max-w-md mx-auto' 
              : displayOffers.length === 2 
              ? 'md:grid-cols-2 max-w-4xl mx-auto' 
              : 'md:grid-cols-2 lg:grid-cols-3'
          }`}>
            {displayOffers.map((offer, index) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className={displayOffers.length === 1 ? 'w-full' : ''}
              >
                <Card 
                  className="overflow-hidden shadow-lg hover-lift group cursor-pointer"
                  onClick={() => handleOfferClick(offer)}
                >
                  <div className="relative">
                    <img 
                      src={offer.image_url ? optimizeCloudinaryUrl(offer.image_url, 800, 600) : ''} 
                      alt={offer.title}
                      className="w-full h-80 object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-white text-lg font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform scale-90 group-hover:scale-100">
                        Click to view →
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No offers available at the moment.</p>
          </div>
        )}
      </div>

      {/* Offer Lightbox */}
      <OfferLightbox
        offer={selectedOffer}
        isOpen={isLightboxOpen}
        onClose={handleCloseLightbox}
      />
    </section>
  );
}
