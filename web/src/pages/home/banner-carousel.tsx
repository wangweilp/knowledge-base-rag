import { Button } from '@/components/ui/button';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import Autoplay from 'embla-carousel-autoplay';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildHomeBannerAssetUrl, useBannerSlides } from './use-banner-slides';

const BannerAutoplayDelay = 5000;

enum BannerLanguage {
  Chinese = 'zh',
  English = 'en',
}

type BannerSlideProps = {
  image?: string;
  title: string;
  description: string;
  showControls: boolean;
};

function BannerSlide({
  image,
  title,
  description,
  showControls,
}: BannerSlideProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = image ? buildHomeBannerAssetUrl(image) : undefined;
  const showImage = Boolean(imageUrl) && !imageFailed;

  const handleImageError = useCallback(() => {
    setImageFailed(true);
  }, []);

  return (
    <div
      className={cn(
        'grid h-full min-h-[210px] min-w-0 sm:min-h-[250px]',
        showImage && 'sm:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]',
      )}
    >
      <div
        className={cn(
          'relative z-10 flex min-w-0 flex-col justify-center gap-3 px-5 py-7 sm:px-8 lg:px-10',
          showControls && 'pb-14 sm:pb-16',
        )}
      >
        <h2 className="line-clamp-3 break-words text-xl font-semibold leading-tight tracking-tight text-brand-panel-text sm:text-2xl xl:text-4xl">
          {title}
        </h2>
        <p className="line-clamp-3 max-w-md break-words text-sm leading-relaxed text-brand-panel-muted sm:text-base">
          {description}
        </p>
      </div>
      {showImage && (
        <div className="relative hidden min-w-0 sm:block">
          <img
            src={imageUrl!}
            alt={title}
            className="absolute inset-y-0 left-1/2 aspect-square h-full max-w-full -translate-x-1/2 scale-125 object-cover [mask-image:radial-gradient(closest-side,black_68%,transparent)]"
            onError={handleImageError}
          />
        </div>
      )}
    </div>
  );
}

type BannerDotProps = {
  index: number;
  label: string;
  selected: boolean;
  onSelect: (index: number) => void;
};

function BannerDot({ index, label, selected, onSelect }: BannerDotProps) {
  const handleClick = useCallback(() => {
    onSelect(index);
  }, [index, onSelect]);

  return (
    <Button
      type="button"
      variant="static"
      size="auto"
      className="size-7 rounded-full p-0 hover:bg-brand-highlight/10 focus-visible:ring-2 focus-visible:ring-brand-highlight"
      aria-label={label}
      aria-pressed={selected}
      onClick={handleClick}
    >
      <span
        className={cn(
          'block h-1.5 rounded-full transition-all',
          selected ? 'w-5 bg-brand-highlight' : 'w-1.5 bg-brand-panel-muted',
        )}
      />
    </Button>
  );
}

export function BannerCarousel() {
  const slides = useBannerSlides();
  const { t, i18n } = useTranslation();
  const [carouselApi, setCarouselApi] = useState<CarouselApi>();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hasMultipleSlides = slides.length > 1;
  const language = i18n.resolvedLanguage ?? i18n.language;
  const textLanguage = language
    ?.toLowerCase()
    .startsWith(BannerLanguage.Chinese)
    ? BannerLanguage.Chinese
    : BannerLanguage.English;

  const carouselOptions = useMemo(
    () => ({ loop: hasMultipleSlides }),
    [hasMultipleSlides],
  );
  const autoplayPlugins = useMemo(
    () =>
      hasMultipleSlides
        ? [
            Autoplay({
              delay: BannerAutoplayDelay,
              stopOnInteraction: false,
              stopOnMouseEnter: true,
            }),
          ]
        : [],
    [hasMultipleSlides],
  );

  useEffect(() => {
    if (!carouselApi) return;

    const updateSelectedSlide = () => {
      setSelectedIndex(carouselApi.selectedScrollSnap());
    };

    updateSelectedSlide();
    carouselApi.on('select', updateSelectedSlide);
    carouselApi.on('reInit', updateSelectedSlide);

    return () => {
      carouselApi.off('select', updateSelectedSlide);
      carouselApi.off('reInit', updateSelectedSlide);
    };
  }, [carouselApi]);

  const handleDotSelect = useCallback(
    (index: number) => {
      carouselApi?.scrollTo(index);
    },
    [carouselApi],
  );

  if (slides.length === 0) return null;

  return (
    <Carousel
      opts={carouselOptions}
      plugins={autoplayPlugins}
      setApi={setCarouselApi}
      className="w-full overflow-hidden rounded-2xl border border-brand-highlight/15 bg-brand-panel"
      aria-label={t('home.banner')}
    >
      <CarouselContent className="ml-0">
        {slides.map((slide, index) => (
          <CarouselItem
            key={slide.id}
            className="pl-0"
            aria-label={t('home.slide', { number: index + 1 })}
          >
            <BannerSlide
              image={slide.image}
              title={slide.title[textLanguage]}
              description={slide.description[textLanguage]}
              showControls={hasMultipleSlides}
            />
          </CarouselItem>
        ))}
      </CarouselContent>
      {hasMultipleSlides && (
        <div className="absolute bottom-4 start-5 z-10 flex items-center gap-0.5 sm:start-8 lg:start-10">
          {slides.map((slide, index) => (
            <BannerDot
              key={slide.id}
              index={index}
              label={t('home.slide', { number: index + 1 })}
              selected={selectedIndex === index}
              onSelect={handleDotSelect}
            />
          ))}
        </div>
      )}
    </Carousel>
  );
}
