import { Link } from "wouter";
import { Camera, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Navigation() {
  return (
    <nav className="bg-card shadow-lg border-b border-border sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-3 cursor-pointer">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                <Camera className="text-primary-foreground text-xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold font-playfair text-primary">SD CREATION</h1>
                <p className="text-sm text-muted-foreground">Bengali Wedding Photography</p>
              </div>
            </div>
          </Link>
          
          <Link href="/admin">
            <Button variant="ghost" size="sm" data-testid="link-admin">
              <Settings className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
