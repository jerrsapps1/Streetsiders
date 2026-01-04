import { Link } from "wouter";
import { useTranslation } from "react-i18next";
import { Facebook, Twitter, Instagram } from "lucide-react";

export function Footer() {
  const { t } = useTranslation();
  
  return (
    <footer className="bg-muted/50 border-t mt-auto">
      <div className="container px-4 py-12 max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link href="/">
              <a className="font-display text-xl font-bold tracking-tighter hover:opacity-80">
                StreetSiders
              </a>
            </Link>
            <p className="text-sm text-muted-foreground mt-2">
              {t('hero.subtitle')}
            </p>
          </div>
          
          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-sm">Product</h4>
            <Link href="/map-view"><a className="text-sm text-muted-foreground hover:text-foreground">{t('nav.map')}</a></Link>
            <Link href="/dashboard"><a className="text-sm text-muted-foreground hover:text-foreground">{t('nav.login')}</a></Link>
          </div>

          <div className="flex flex-col gap-2">
            <h4 className="font-bold text-sm">Legal</h4>
            <Link href="/terms"><a className="text-sm text-muted-foreground hover:text-foreground">{t('footer.terms')}</a></Link>
            <Link href="/privacy"><a className="text-sm text-muted-foreground hover:text-foreground">{t('footer.privacy')}</a></Link>
            <Link href="/cookies"><a className="text-sm text-muted-foreground hover:text-foreground">{t('footer.cookies')}</a></Link>
          </div>

          <div className="flex flex-col gap-2">
             <h4 className="font-bold text-sm">Social</h4>
             <div className="flex gap-4">
                <a href="#" className="text-muted-foreground hover:text-foreground"><Instagram className="h-5 w-5"/></a>
                <a href="#" className="text-muted-foreground hover:text-foreground"><Twitter className="h-5 w-5"/></a>
                <a href="#" className="text-muted-foreground hover:text-foreground"><Facebook className="h-5 w-5"/></a>
             </div>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} StreetSiders. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
