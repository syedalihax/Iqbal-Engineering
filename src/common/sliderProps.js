import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

export const sliderProps = {
  heroSlider: {
    modules: [Autoplay, Navigation, Pagination],
    slidesPerView: 1,
    spaceBetween: 0,
    speed: 800,
    autoplay: {
      delay: 5000
    },
    parallax: true,
    loop: true,
    navigation: {
      prevEl: ".swiper-nav-prev",
      nextEl: ".swiper-nav-next"
    }
  },
  projectsSlider: {
    modules: [Autoplay, Navigation, Pagination],
    slidesPerView: 1,
    spaceBetween: 16,
    speed: 800,
    autoplay: {
      delay: 4000
    },
    loop: true,
    pagination: {
      el: ".swiper-pagination",
      clickable: true
    },
    breakpoints: {
      768: {
        slidesPerView: 2,
        spaceBetween: 30
      }
    }
  },
  projDetailsSlider: {
    modules: [Autoplay, Navigation, Pagination],
    slidesPerView: 1,
    spaceBetween: 0,
    speed: 800,
    autoplay: {
      delay: 5000
    },
    loop: true,
    navigation: true,
    pagination: {
      el: ".swiper-pagination",
      clickable: true
    }
  }
};
