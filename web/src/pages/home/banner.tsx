import { useTranslation } from 'react-i18next';
import { BannerCarousel } from './banner-carousel';

export function NextBanner() {
  const { t, i18n } = useTranslation();

  return (
    <div className="space-y-5">
      <h1
        className="break-words text-start text-2xl font-medium tracking-tight text-text-primary sm:text-3xl lg:text-4xl"
        dir={i18n.language?.startsWith('ar') ? 'rtl' : 'ltr'}
      >
        {t('header.welcome')}{' '}
        <span className="font-semibold text-brand-accent">RAGFlow</span>
      </h1>
      <BannerCarousel />
    </div>
  );
}
