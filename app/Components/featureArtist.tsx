'use client'
import { Swiper, SwiperSlide } from 'swiper/react'
import { Autoplay } from 'swiper/modules'
import 'swiper/css'
import 'swiper/css/navigation'
import Image from 'next/image'

const artistNames = ['The Fat Rat', 'Charlie Puth', 'The Weeknd', 'Shawn Mendes', 'Max Ozao', 'Alan Walker']
const avatars = ['/a1.jpeg', '/a2.jpg', '/a3.jpg', '/a4.jpg', '/a5.jpg', '/a6.jpg']

export default function FeatureArtist() {
  return (
    <section className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
      <div className="mb-8 flex items-end justify-between">
        <div>
          <p className="mb-2 text-sm text-[#f16b42]">From the community</p>
          <h2 className="text-3xl font-semibold tracking-[-0.02em] text-white sm:text-4xl">Featured artists</h2>
        </div>
      </div>
      <div className="w-full">
        <Swiper
          modules={[Autoplay]}
          autoplay={{ delay: 3200, disableOnInteraction: false, pauseOnMouseEnter: true }}
          loop={false}
          slidesPerView={2}
          spaceBetween={16}
          breakpoints={{ 640: { slidesPerView: 3, spaceBetween: 20 }, 1024: { slidesPerView: 6, spaceBetween: 24 } }}
        >
          {avatars.map((src, i) => (
            <SwiperSlide key={i}>
              <div className="group flex flex-col items-center">
                <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-white/8">
                  <Image src={src} alt={artistNames[i]} fill className="object-cover transition-transform duration-500 group-hover:scale-[1.02]" />
                </div>
                <div className="mt-3 text-sm font-medium text-white">{artistNames[i]}</div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  )
}
