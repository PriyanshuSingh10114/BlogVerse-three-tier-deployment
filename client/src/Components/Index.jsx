import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';

import topic1 from '../assets/topic-1.png';
import topic2 from '../assets/topic-2.png';
import topic3 from '../assets/topic-3.png';
import topic4 from '../assets/topic-4.png';
import topic5 from '../assets/topic-5.png';
import topic6 from '../assets/topic-6.png';
import topic7 from '../assets/topic-7.png';
import topic8 from '../assets/topic-8.png';
import { formatBlogDate, getReadingTime } from '../utils/blogHelpers';

const TRENDING_TOPICS = [
  { name: 'Technology', icon: topic1, to: '/categories/Technology' },
  { name: 'AI', icon: topic6, to: '/categories/AI' },
  { name: 'Cybersecurity', icon: topic8, to: '/categories/Cybersecurity' },
  { name: 'Business', icon: topic4, to: '/categories/Business' },
  { name: 'Management', icon: topic5, to: '/categories/Management' },
  { name: 'Travel', icon: topic2, to: '/categories/Travel' },
  { name: 'Sports', icon: topic3, to: '/categories/Sports' },
  { name: 'Education', icon: topic7, to: '/categories/Education' },
];

function Index({ blogs = [] }) {
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const [prevEl, setPrevEl] = useState(null);
  const [nextEl, setNextEl] = useState(null);

  const slides = blogs.slice(0, 3);

  return (
    <>
      <div className="px-4 sm:px-[8%] lg:px-[12%] pt-6 sm:pt-10">
        {slides.length > 0 && (
          <div className="relative">
            <Swiper
              modules={[Navigation, Autoplay, Pagination]}
              autoplay={{
                delay: 4800,
                disableOnInteraction: false,
                pauseOnMouseEnter: true,
              }}
              pagination={{ clickable: true }}
              slidesPerView={1}
              spaceBetween={0}
              loop={slides.length > 1}
              navigation={{
                prevEl: prevEl || prevRef.current,
                nextEl: nextEl || nextRef.current,
              }}
              onBeforeInit={(swiper) => {
                swiper.params.navigation.prevEl = prevEl || prevRef.current;
                swiper.params.navigation.nextEl = nextEl || nextRef.current;
              }}
              className="hero-swiper rounded-xl overflow-hidden shadow-lg"
            >
              {slides.map((b, idx) => (
                <SwiperSlide key={b._id || b.slug || idx}>
                  <div className="hero-card flex flex-col justify-between p-7 sm:p-14 lg:p-16 text-white">
                    <img
                      className="absolute inset-0 w-full h-full object-cover"
                      src={b.image}
                      alt=""
                      fetchPriority={idx === 0 ? 'high' : 'auto'}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                    />
                    <div className="hero-overlay absolute inset-0" aria-hidden="true" />

                    <div className="relative flex justify-between items-start gap-3 flex-wrap">
                      <div className="flex gap-2.5 flex-wrap">
                        {(b.tags || []).slice(0, 3).map((t) => (
                          <Link
                            key={t}
                            className="rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-sm px-4 py-1.5 text-sm font-semibold transition text-white"
                            to={'/categories/' + encodeURIComponent(t)}
                          >
                            {t}
                          </Link>
                        ))}
                      </div>
                      <span className="rounded-full bg-black/55 backdrop-blur-sm px-4 py-1.5 text-sm font-semibold text-white whitespace-nowrap">
                        <i className="bi bi-clock-history mr-1"></i>
                        {getReadingTime(b)} min read
                      </span>
                    </div>

                    <div className="relative mt-10 pb-8 sm:pb-6">
                      <p className="text-sm sm:text-base text-gray-100">
                        <strong className="text-white">{b.author}</strong> &middot;{' '}
                        {formatBlogDate(b)}
                      </p>
                      <h1 className="font-bricolage text-3xl sm:text-5xl lg:text-6xl font-bold my-3 leading-tight break-words max-w-4xl">
                        {b.title}
                      </h1>
                      {b.excerpt && (
                        <p className="text-base sm:text-lg text-gray-100 max-w-2xl mb-6 line-clamp-2">
                          {b.excerpt}
                        </p>
                      )}
                      <Link
                        className="inline-block bg-white text-black font-bold rounded px-6 py-2.5 hover:bg-[#f4e005] transition"
                        to={'/blog/' + (b._id || b.slug)}
                      >
                        Discover More
                      </Link>
                    </div>
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Previous slide"
                  ref={(node) => {
                    prevRef.current = node;
                    setPrevEl(node);
                  }}
                  className="swiper-btn swiper-btn-prev"
                >
                  <i className="bi bi-arrow-left text-lg"></i>
                </button>
                <button
                  type="button"
                  aria-label="Next slide"
                  ref={(node) => {
                    nextRef.current = node;
                    setNextEl(node);
                  }}
                  className="swiper-btn swiper-btn-next"
                >
                  <i className="bi bi-arrow-right text-lg"></i>
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Explore Topics */}
      <div className="px-4 sm:px-[8%] lg:px-[12%] explore-topic py-10 flex flex-col justify-center items-center">
        <h2 className="text-sm uppercase text-center tracking-widest mb-6 font-bold text-black dark:text-white">
          Explore Trending Topics
        </h2>

        <div className="flex flex-wrap justify-center gap-3 sm:gap-4 w-full lg:w-[85%]">
          {TRENDING_TOPICS.map((topic) => (
            <Link
              key={topic.name}
              to={topic.to}
              className="topic-box flex items-center gap-2 px-4 sm:px-6 py-2 bg-gray-100 dark:bg-[#111] border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-gray-800 text-black dark:text-white rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
            >
              <img src={topic.icon} className="w-6 sm:w-7" alt="" />
              <span className="font-medium text-base sm:text-xl">{topic.name}</span>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export default Index;
