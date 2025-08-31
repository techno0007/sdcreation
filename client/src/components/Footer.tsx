import { Link } from "wouter";
import { Heart, Shield } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground py-8 mt-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold font-playfair mb-4">SD CREATION</h3>
            <p className="text-primary-foreground/80">
              Professional Bengali Wedding Photography capturing your special moments with elegance and tradition.
            </p>
            <div className="mt-4">
              <p className="text-sm">📞 8509969881 / 8013607920</p>
              <p className="text-sm">📧 contact@sdcreation.com</p>
            </div>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Our Services</h4>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>Pre-Wedding Photography</li>
              <li>Wedding Ceremonies</li>
              <li>Reception Coverage</li>
              <li>Haldi & Mehendi</li>
              <li>Traditional Rituals</li>
              <li>Candid Photography</li>
            </ul>
          </div>

          {/* Admin & Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <div className="space-y-3">
              <Link href="/admin">
                <div className="flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground transition-colors cursor-pointer text-sm">
                  <Shield className="h-4 w-4" />
                  <span data-testid="link-admin-footer">Admin Portal</span>
                </div>
              </Link>
              
              <a 
                href="https://wa.me/918509969881?text=Hi%20SD%20Creation,%20I%20saw%20your%20website%20and%20I%20am%20very%20much%20interested%20in%20your%20photography."
                className="flex items-center gap-2 text-primary-foreground/80 hover:text-primary-foreground transition-colors text-sm"
                target="_blank"
                rel="noopener noreferrer"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.890-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.097z"/>
                </svg>
                <span>WhatsApp Us</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center">
          <p className="text-primary-foreground/60 text-sm flex items-center justify-center gap-1">
            Made with <Heart className="h-4 w-4 text-red-400" /> for capturing beautiful moments
          </p>
          <p className="text-primary-foreground/60 text-xs mt-2">
            © 2025 SD Creation. All rights reserved. | Developed by DDKTECH (WhatsApp: 8820746227)
          </p>
        </div>
      </div>
    </footer>
  );
}