import { ReactNode } from 'react';
import campusImage from '../assets/ds.jpg';

interface PublicPageBannerProps {
  title: ReactNode;
  description: ReactNode;
  compact?: boolean;
}

const PublicPageBanner = ({ title, description, compact = false }: PublicPageBannerProps) => {
  return (
    <section
      className={`relative w-full overflow-hidden text-white ${compact ? 'py-8 sm:py-10' : 'py-10 sm:py-12'}`}
      style={{ backgroundImage: `linear-gradient(90deg, rgba(23,103,77,.96) 0%, rgba(23,103,77,.78) 52%, rgba(23,103,77,.42) 100%), url(${campusImage})`, backgroundSize: 'cover', backgroundPosition: 'center 42%' }}
    >
      <div className="absolute inset-x-0 bottom-0 h-3 bg-[#f4cf16]" style={{ clipPath: 'polygon(0 55%, 68% 55%, 78% 100%, 100% 100%, 100% 100%, 0 100%)' }} />
      <div className="relative max-w-[1120px] mx-auto px-4 z-10">
        <h1 className="text-2xl sm:text-3xl lg:text-[38px] font-black mb-2">{title}</h1>
        <p className="text-sm sm:text-base lg:text-lg max-w-3xl text-white/95">{description}</p>
      </div>
    </section>
  );
};

export default PublicPageBanner;
