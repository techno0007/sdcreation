import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import type { OfferCard } from "@shared/schema";

export default function OffersSection() {
  const { data: offers, isLoading } = useQuery<OfferCard[]>({
    queryKey: ["/api/offers"],
  });

  const defaultOffers = [
    {
      id: 1,
      title: "Complete Wedding Package",
      description: "Pre-wedding + Wedding + Reception photography with premium editing",
      price: "Starting from ₹25,000",
      cloudinaryUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
    },
    {
      id: 2,
      title: "Pre-Wedding Special",
      description: "Beautiful outdoor and studio pre-wedding photography sessions",
      price: "Starting from ₹8,000",
      cloudinaryUrl: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
    },
    {
      id: 3,
      title: "Traditional Rituals",
      description: "Haldi, Mehendi, and all Bengali wedding rituals covered",
      price: "Starting from ₹12,000",
      cloudinaryUrl: "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&h=400"
    }
  ];

  const displayOffers = offers && offers.length > 0 ? offers : defaultOffers;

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
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayOffers.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="overflow-hidden shadow-lg hover-lift">
                <img 
                  src={offer.cloudinaryUrl || defaultOffers[index]?.cloudinaryUrl} 
                  alt={offer.title}
                  className="w-full h-48 object-cover"
                />
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{offer.title}</h3>
                  <p className="text-muted-foreground mb-4">{offer.description}</p>
                  {offer.price && (
                    <div className="text-primary font-bold text-lg">{offer.price}</div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
