import React from 'react';
import { Globe, Instagram, Phone, MapPin } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import appFlowerIcon from '@/assets/app-flower-icon.png';

const LOGO_LIGHT = 'https://static.wixstatic.com/media/575677_ce0c369dcc2848eab2911000d392c7db~mv2.png/v1/fill/w_600,h_241,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/Logos%20-%20Instituto%20e%20Confer%C3%AAncia%20(60)_edited.png';
const LOGO_DARK = 'https://static.wixstatic.com/media/575677_305a065d5eb1476d92ab62bc1035cd7e~mv2.png/v1/crop/x_0,y_884,w_2400,h_594/fill/w_223,h_55,al_c,q_85,usm_0.66_1.00_0.01,enc_avif,quality_auto/4.png';

export const AppFooter: React.FC = () => {
  const { theme } = useTheme();
  const logo = theme === 'light' ? LOGO_LIGHT : LOGO_DARK;

  return (
    <footer className="border-t border-border bg-card/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {/* Logo */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <img
                src={appFlowerIcon}
                alt="Ícone Game da Felicidade"
                className="h-10 w-10 object-contain"
                loading="lazy"
              />
              <img
                src={logo}
                alt="Instituto Felicidade para Todos"
                className="h-12 w-auto object-contain object-left"
                loading="lazy"
              />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-xs">
              Ativando e animando ecossistemas sustentáveis de felicidade humana, socioambiental e organizacional.
            </p>
          </div>

          {/* Address */}
          <div className="space-y-2 text-xs text-muted-foreground">
            <div className="flex items-start gap-2">
              <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-primary" />
              <p>Impact HUB Brasília - SGAN 601, Lote H Edifício Íon, Ala Amarela<br/>Asa Norte Brasília/DF - Brasil</p>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>(61) 3550-8779</span>
            </div>
          </div>

          {/* Links */}
          <div className="space-y-2">
            <a
              href="https://www.felicidadeparatodos.com.br"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Globe className="h-3.5 w-3.5" />
              www.felicidadeparatodos.com.br
            </a>
            <a
              href="https://instagram.com/felicidadeparatodosbr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              <Instagram className="h-3.5 w-3.5" />
              @felicidadeparatodosbr
            </a>
          </div>
        </div>

        <div className="pt-4 border-t border-border text-center">
          <p className="text-[10px] text-muted-foreground">
            © 2025 - Instituto Felicidade para Todos. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
};
