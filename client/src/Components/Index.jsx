import { Link } from 'react-router-dom';

import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

import topic1 from '../assets/topic-1.png';
import topic2 from '../assets/topic-2.png';
import topic3 from '../assets/topic-3.png';
import topic4 from '../assets/topic-4.png';
import topic5 from '../assets/topic-5.png';
import topic6 from '../assets/topic-6.png';
import topic7 from '../assets/topic-7.png';
import topic8 from '../assets/topic-8.png';

function Index({ blogs }) {
  return (
    <>
      <div className="relative px-[8%] lg:px-[12%] pt-[5%]">
        {blogs.length > 0 && (
          <Swiper
            modules={[Navigation, Autoplay]}
            autoplay={{
              delay: 2000,
            }}
            slidesPerView={1}
            spaceBetween={0}
            loop={blogs.length > 1}
            navigation
            className="mt-10 rounded-xl"
          >
            {blogs.slice(0, 3).map((b) => (
              <SwiperSlide key={b._id}>
                <div className="relative min-h-[380px] flex flex-col justify-between p-10 sm:p-16 text-white bg-black">
                  <img
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                    src={b.image}
                    alt=""
                  />
                  <div className="relative flex gap-3 flex-wrap">
                    {b.tags.map((t) => (
                      <Link
                        key={t}
                        className="rounded-full bg-black/50 px-4 py-2"
                        to={'/categories/' + encodeURIComponent(t)}
                      >
                        {t}
                      </Link>
                    ))}
                  </div>
                  <div className="relative mt-10">
                    <p>
                      {b.author} &middot; {new Date(b.publishedAt).toLocaleDateString()}
                    </p>
                    <h1 className="text-3xl md:text-5xl font-bold mb-6 break-words">{b.title}</h1>
                    <Link className="bg-white text-black rounded px-5 py-2" to={'/blog/' + b._id}>
                      Discover More
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>{' '}
      {/* Explore Topics */}
      <div className="px-[8%] lg:px-[12%] explore-topic py-10 flex flex-col justify-center items-center">
        <h2 className="text-sm uppercase text-center tracking-widest mb-6 font-bold">
          Explore Trending Topics
        </h2>

        <div className="flex flex-wrap justify-center gap-4 w-[100%] lg:w-[80%]">
          {/* Each topic item */}
          <Link
            to="/categories/Technology"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic1} className="w-7" alt="" />
            <span className="font-medium text-xl">Technology</span>
          </Link>
          <Link
            to="/categories/Travel"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic2} className="w-7" alt="" />
            <span className="font-medium text-xl">Travel</span>
          </Link>
          <Link
            to="/categories/Sports"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic3} className="w-7" alt="" />
            <span className="font-medium text-xl">Sport</span>
          </Link>
          <Link
            to="/categories/Business"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic4} className="w-7" alt="" />
            <span className="font-medium text-xl">Business</span>
          </Link>
          <Link
            to="/categories/Management"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic5} className="w-7" alt="" />
            <span className="font-medium text-xl">Management</span>
          </Link>
          <Link
            to="/categories/Trends"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic6} className="w-7" alt="" />
            <span className="font-medium text-xl">Trends</span>
          </Link>
          <Link
            to="/categories/Startups"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic7} className="w-7" alt="" />
            <span className="font-medium text-xl">Startups</span>
          </Link>
          <Link
            to="/categories/News"
            className="topic-box flex items-center gap-2 px-6 py-2  border border-gray-700 bg-gray-50/10 hover:bg-gray-50/15 rounded-full shadow-sm hover:shadow-md cursor-pointer transition"
          >
            <img src={topic8} className="w-7" alt="" />
            <span className="font-medium text-xl">News</span>
          </Link>
        </div>
      </div>
    </>
  );
}

export default Index;
