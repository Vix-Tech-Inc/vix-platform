// ─── Translation System ───────────────────────────────────────
// UI translations for supported languages

type TranslationKey =
  | 'hero.badge'
  | 'hero.title'
  | 'hero.subtitle'
  | 'hero.cta.primary'
  | 'hero.cta.secondary'
  | 'nav.solutions'
  | 'nav.about'
  | 'nav.contact'
  | 'nav.getStarted'
  | 'services.title'
  | 'services.subtitle'
  | 'chat.placeholder'
  | 'chat.online'
  | 'chat.typing'
  | 'contact.title'
  | 'contact.send'
  | 'contact.name'
  | 'contact.email'
  | 'contact.message'
  | 'footer.tagline'
  | 'common.learnMore'
  | 'common.getQuote'
  | 'common.bookCall';

type Translations = Record<TranslationKey, string>;

const translations: Record<string, Translations> = {
  en: {
    'hero.badge': 'Vision · Innovation · Excellence · Est. 2026',
    'hero.title': "Building Tomorrow's Digital Ecosystem",
    'hero.subtitle':
      'Vix Technologies delivers cutting-edge software development, data intelligence, and AI solutions for businesses across East Africa and beyond.',
    'hero.cta.primary': 'Start Your Project',
    'hero.cta.secondary': 'Explore Services',
    'nav.solutions': 'Solutions',
    'nav.about': 'About',
    'nav.contact': 'Contact',
    'nav.getStarted': 'Get Started',
    'services.title': 'Three Pillars of Digital Excellence',
    'services.subtitle':
      'From building robust software foundations to unlocking data intelligence and deploying AI.',
    'chat.placeholder': 'Ask about our services...',
    'chat.online': 'Online · Vix Technologies',
    'chat.typing': 'Typing...',
    'contact.title': 'Tell Us About Your Project',
    'contact.send': 'Send Message',
    'contact.name': 'Full Name',
    'contact.email': 'Email Address',
    'contact.message': 'Tell Us About Your Project',
    'footer.tagline':
      "Building tomorrow's digital ecosystem — one company at a time.",
    'common.learnMore': 'Learn More',
    'common.getQuote': 'Get a Quote',
    'common.bookCall': 'Book a Call',
  },

  sw: {
    'hero.badge': 'Maono · Uvumbuzi · Ubora · Est. 2026',
    'hero.title': 'Kujenga Mfumo wa Kidijitali wa Kesho',
    'hero.subtitle':
      'Vix Technologies inatoa suluhisho za hali ya juu za uendelezaji wa programu, akili ya data, na AI kwa biashara katika Afrika Mashariki na zaidi.',
    'hero.cta.primary': 'Anza Mradi Wako',
    'hero.cta.secondary': 'Chunguza Huduma',
    'nav.solutions': 'Suluhisho',
    'nav.about': 'Kuhusu',
    'nav.contact': 'Mawasiliano',
    'nav.getStarted': 'Anza',
    'services.title': 'Nguzo Tatu za Ubora wa Kidijitali',
    'services.subtitle':
      'Kutoka kujenga misingi ya programu imara hadi kufungua akili ya data na kupeleka AI.',
    'chat.placeholder': 'Uliza kuhusu huduma zetu...',
    'chat.online': 'Mtandaoni · Vix Technologies',
    'chat.typing': 'Inaandika...',
    'contact.title': 'Tuambie Kuhusu Mradi Wako',
    'contact.send': 'Tuma Ujumbe',
    'contact.name': 'Jina Kamili',
    'contact.email': 'Anwani ya Barua Pepe',
    'contact.message': 'Tuambie Kuhusu Mradi Wako',
    'footer.tagline':
      'Kujenga mfumo wa kidijitali wa kesho — kampuni moja kwa wakati mmoja.',
    'common.learnMore': 'Jifunze Zaidi',
    'common.getQuote': 'Pata Bei',
    'common.bookCall': 'Piga Simu',
  },

  fr: {
    'hero.badge': 'Vision · Innovation · Excellence · Est. 2026',
    'hero.title': "Construire l'Écosystème Numérique de Demain",
    'hero.subtitle':
      'Vix Technologies offre des solutions de développement logiciel, d\'intelligence des données et d\'IA pour les entreprises à travers l\'Afrique orientale et au-delà.',
    'hero.cta.primary': 'Démarrer Votre Projet',
    'hero.cta.secondary': 'Explorer les Services',
    'nav.solutions': 'Solutions',
    'nav.about': 'À Propos',
    'nav.contact': 'Contact',
    'nav.getStarted': 'Commencer',
    'services.title': 'Trois Piliers d\'Excellence Numérique',
    'services.subtitle':
      'De la construction de fondations logicielles solides au déploiement de l\'IA.',
    'chat.placeholder': 'Posez une question sur nos services...',
    'chat.online': 'En ligne · Vix Technologies',
    'chat.typing': 'En train d\'écrire...',
    'contact.title': 'Parlez-nous de Votre Projet',
    'contact.send': 'Envoyer le Message',
    'contact.name': 'Nom Complet',
    'contact.email': 'Adresse Email',
    'contact.message': 'Parlez-nous de Votre Projet',
    'footer.tagline':
      "Construire l'écosystème numérique de demain — une entreprise à la fois.",
    'common.learnMore': 'En Savoir Plus',
    'common.getQuote': 'Obtenir un Devis',
    'common.bookCall': 'Réserver un Appel',
  },

  de: {
    'hero.badge': 'Vision · Innovation · Exzellenz · Gegr. 2026',
    'hero.title': 'Das Digitale Ökosystem von Morgen Aufbauen',
    'hero.subtitle':
      'Vix Technologies liefert fortschrittliche Softwareentwicklung, Datenintelligenz und KI-Lösungen für Unternehmen in Ostafrika und darüber hinaus.',
    'hero.cta.primary': 'Projekt Starten',
    'hero.cta.secondary': 'Dienste Erkunden',
    'nav.solutions': 'Lösungen',
    'nav.about': 'Über Uns',
    'nav.contact': 'Kontakt',
    'nav.getStarted': 'Loslegen',
    'services.title': 'Drei Säulen Digitaler Exzellenz',
    'services.subtitle':
      'Von robusten Software-Grundlagen bis zur KI-Implementierung.',
    'chat.placeholder': 'Fragen Sie nach unseren Diensten...',
    'chat.online': 'Online · Vix Technologies',
    'chat.typing': 'Tippt...',
    'contact.title': 'Erzählen Sie Uns von Ihrem Projekt',
    'contact.send': 'Nachricht Senden',
    'contact.name': 'Vollständiger Name',
    'contact.email': 'E-Mail-Adresse',
    'contact.message': 'Erzählen Sie Uns von Ihrem Projekt',
    'footer.tagline':
      'Das digitale Ökosystem von morgen aufbauen — ein Unternehmen nach dem anderen.',
    'common.learnMore': 'Mehr Erfahren',
    'common.getQuote': 'Angebot Einholen',
    'common.bookCall': 'Anruf Buchen',
  },

  ar: {
    'hero.badge': 'رؤية · ابتكار · تميز · تأسست 2026',
    'hero.title': 'بناء النظام الرقمي للغد',
    'hero.subtitle':
      'تقدم Vix Technologies حلولاً متطورة لتطوير البرمجيات وذكاء البيانات والذكاء الاصطناعي للشركات عبر شرق أفريقيا وما بعدها.',
    'hero.cta.primary': 'ابدأ مشروعك',
    'hero.cta.secondary': 'استكشف الخدمات',
    'nav.solutions': 'الحلول',
    'nav.about': 'من نحن',
    'nav.contact': 'اتصل بنا',
    'nav.getStarted': 'ابدأ',
    'services.title': 'ثلاثة أعمدة للتميز الرقمي',
    'services.subtitle':
      'من بناء أسس برمجية قوية إلى نشر الذكاء الاصطناعي.',
    'chat.placeholder': 'اسأل عن خدماتنا...',
    'chat.online': 'متصل · Vix Technologies',
    'chat.typing': 'يكتب...',
    'contact.title': 'أخبرنا عن مشروعك',
    'contact.send': 'إرسال الرسالة',
    'contact.name': 'الاسم الكامل',
    'contact.email': 'البريد الإلكتروني',
    'contact.message': 'أخبرنا عن مشروعك',
    'footer.tagline': 'بناء النظام الرقمي للغد — شركة تلو الأخرى.',
    'common.learnMore': 'اعرف المزيد',
    'common.getQuote': 'احصل على عرض سعر',
    'common.bookCall': 'احجز مكالمة',
  },
};

// ─── Get translation ──────────────────────────────────────────
export function t(
  key: TranslationKey,
  language: string = 'en'
): string {
  const langTranslations = translations[language] || translations['en'];
  return langTranslations[key] || translations['en'][key] || key;
}

// ─── Get all translations for a language ─────────────────────
export function getTranslations(language: string): Translations {
  return translations[language] || translations['en'];
}

// ─── Detect language from browser ────────────────────────────
export function detectBrowserLanguage(): string {
  if (typeof window === 'undefined') return 'en';

  const browserLang = navigator.language.split('-')[0];
  const supported = Object.keys(translations);

  return supported.includes(browserLang) ? browserLang : 'en';
}