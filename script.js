/**
 * NEELKANTH HOMESTAY - CLIENT-SIDE SCRIPT
 * Functionalities: Immersive effects, sliders, date-picker, simulated weather, light/dark mode.
 * Author: Pair Programming AI
 */

document.addEventListener('DOMContentLoaded', () => {
  // === 1. LOADING SCREEN CONTROL ===
  const loader = document.getElementById('loader');
  
  // Ensure loader fades out after document is loaded
  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('loaded');
      document.body.classList.add('custom-cursor-active');
    }, 1000); // 1s visual grace period
  });

  // Fallback in case window load event is delayed
  setTimeout(() => {
    if (!loader.classList.contains('loaded')) {
      loader.classList.add('loaded');
      document.body.classList.add('custom-cursor-active');
    }
  }, 3000);


  // === 2. THEME MODE SWITCHER (DARK MODE) ===
  const themeToggle = document.querySelector('.theme-toggle');
  
  // Check local storage or system preference
  const currentTheme = localStorage.getItem('theme') || 
                       (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  
  if (currentTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  themeToggle.addEventListener('click', () => {
    let theme = document.documentElement.getAttribute('data-theme');
    if (theme === 'dark') {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
    }
  });


  // === 3. STICKY NAVBAR & NAVIGATION HIGHLIGHT ===
  const navbar = document.querySelector('.navbar');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-links a');
  const burgerMenu = document.querySelector('.burger-menu');
  const navLinksList = document.querySelector('.nav-links');

  // Sticky header scroll behavior
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
    
    // Highlight active link on scroll
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 120)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  });

  // Mobile menu burger click
  burgerMenu.addEventListener('click', () => {
    const isExpanded = burgerMenu.getAttribute('aria-expanded') === 'true';
    burgerMenu.setAttribute('aria-expanded', !isExpanded);
    burgerMenu.classList.toggle('open');
    navLinksList.classList.toggle('open');
  });

  // Close mobile navigation on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burgerMenu.setAttribute('aria-expanded', 'false');
      burgerMenu.classList.remove('open');
      navLinksList.classList.remove('open');
    });
  });


  // === 4. CUSTOM CURSOR TRACKING (DESKTOP ONLY) ===
  const cursor = document.getElementById('cursor');
  const cursorFollower = document.getElementById('cursor-follower');
  let mouseX = 0, mouseY = 0;
  let followerX = 0, followerY = 0;

  // Track mouse coordinates
  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Move primary dot instantly
    cursor.style.left = mouseX + 'px';
    cursor.style.top = mouseY + 'px';
  });

  // Animate follower circle with a slight lag (LERP)
  function animateFollower() {
    followerX += (mouseX - followerX) * 0.12;
    followerY += (mouseY - followerY) * 0.12;
    
    cursorFollower.style.left = followerX + 'px';
    cursorFollower.style.top = followerY + 'px';
    
    requestAnimationFrame(animateFollower);
  }
  requestAnimationFrame(animateFollower);

  // Add hover effects on cursor for interactive elements
  const clickables = document.querySelectorAll('.clickable, a, button, select, input, textarea, .room-card, .exp-card, .gallery-item');
  clickables.forEach(elem => {
    elem.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
      cursorFollower.classList.add('hovered');
    });
    elem.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
      cursorFollower.classList.remove('hovered');
    });
  });


  // === 5. HERO PARALLAX & MOUSE PARALLAX ===
  const heroSection = document.getElementById('hero');
  const clouds = document.querySelectorAll('.hero-cloud');
  const birds = document.querySelector('.birds-container');
  const heroContent = document.querySelector('.hero-content');

  // Mouse move parallax on hero contents
  if (heroSection) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;

      // Translate layers slightly relative to cursor position
      clouds.forEach((cloud, index) => {
        const speed = (index + 1) * 0.03;
        cloud.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
      });

      if (birds) {
        birds.style.transform = `translate(${x * 0.015}px, ${y * 0.015}px)`;
      }

      if (heroContent) {
        heroContent.style.transform = `translate(${x * -0.01}px, ${y * -0.01}px)`;
      }
    });

    // Fallback Scroll Parallax for browsers without scroll-driven timelines (Firefox)
    if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) {
      const heroParallaxBg = document.querySelector('.hero-parallax-bg');
      if (heroParallaxBg) {
        window.addEventListener('scroll', () => {
          if (window.scrollY <= window.innerHeight) {
            const scrollPercentage = window.scrollY / window.innerHeight;
            heroParallaxBg.style.transform = `translateY(${scrollPercentage * 15}%)`;
          }
        });
      }
    }
  }


  // === 6. INTERACTIVE DATE-PICKER CALENDAR WIDGET ===
  const datesInput = document.getElementById('form-dates');
  const calendarWidget = document.getElementById('calendar-widget');
  const calPrevBtn = document.getElementById('cal-prev');
  const calNextBtn = document.getElementById('cal-next');
  const calMonthYearLabel = document.getElementById('cal-month-year');
  const calDaysGrid = document.getElementById('calendar-days-grid');
  
  let currentDate = new Date();
  let selectedStartDate = null;
  let selectedEndDate = null;

  // Toggle calendar popup
  if (datesInput) {
    datesInput.addEventListener('click', (e) => {
      e.stopPropagation();
      calendarWidget.style.display = calendarWidget.style.display === 'none' ? 'block' : 'none';
      renderCalendar();
    });
    
    // Hide calendar when clicking outside
    document.addEventListener('click', (e) => {
      if (calendarWidget && !calendarWidget.contains(e.target) && e.target !== datesInput) {
        calendarWidget.style.display = 'none';
      }
    });
  }

  function renderCalendar() {
    if (!calDaysGrid) return;
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Set Month Year Label
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    calMonthYearLabel.innerText = `${months[month]} ${year}`;
    
    // Clear days
    calDaysGrid.innerHTML = '';
    
    // First day of month (0 = Sunday, 1 = Monday, etc.)
    const firstDayIndex = new Date(year, month, 1).getDay();
    // Last day of month
    const totalDays = new Date(year, month + 1, 0).getDate();
    // Today's Date
    const today = new Date();
    today.setHours(0,0,0,0);

    // Padding empty cells for previous month
    for (let i = 0; i < firstDayIndex; i++) {
      const emptyCell = document.createElement('div');
      emptyCell.classList.add('calendar-cell', 'disabled');
      calDaysGrid.appendChild(emptyCell);
    }
    
    // Render current month days
    for (let day = 1; day <= totalDays; day++) {
      const cell = document.createElement('div');
      cell.classList.add('calendar-cell', 'clickable');
      cell.innerText = day;
      
      const thisCellDate = new Date(year, month, day);
      thisCellDate.setHours(0,0,0,0);
      
      // Disable past days
      if (thisCellDate < today) {
        cell.classList.add('disabled');
      } else {
        // Highlight states
        if (selectedStartDate && thisCellDate.getTime() === selectedStartDate.getTime()) {
          cell.classList.add('selected');
        } else if (selectedEndDate && thisCellDate.getTime() === selectedEndDate.getTime()) {
          cell.classList.add('selected');
        } else if (selectedStartDate && selectedEndDate && thisCellDate > selectedStartDate && thisCellDate < selectedEndDate) {
          cell.classList.add('selected-range'); // Range highlighting
          cell.style.backgroundColor = 'rgba(223, 168, 90, 0.2)';
        }
        
        // Handle Date Click selection
        cell.addEventListener('click', (e) => {
          e.stopPropagation();
          handleDateSelection(thisCellDate);
        });
      }
      calDaysGrid.appendChild(cell);
    }
  }

  function handleDateSelection(date) {
    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
      selectedStartDate = date;
      selectedEndDate = null;
      datesInput.value = formatDateString(selectedStartDate);
    } else if (selectedStartDate && !selectedEndDate) {
      if (date < selectedStartDate) {
        selectedStartDate = date;
        datesInput.value = formatDateString(selectedStartDate);
      } else {
        selectedEndDate = date;
        datesInput.value = `${formatDateString(selectedStartDate)} - ${formatDateString(selectedEndDate)}`;
        calendarWidget.style.display = 'none'; // Close calendar once range is fully selected
      }
    }
    renderCalendar();
  }

  function formatDateString(date) {
    const options = { month: 'short', day: 'numeric', year: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  }

  // Calendar month shifting buttons
  if (calPrevBtn) {
    calPrevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentDate.setMonth(currentDate.getMonth() - 1);
      renderCalendar();
    });
  }

  if (calNextBtn) {
    calNextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      currentDate.setMonth(currentDate.getMonth() + 1);
      renderCalendar();
    });
  }

  // Populate form room selection dynamically when booking click comes from room cards
  const roomButtons = document.querySelectorAll('.room-btn');
  const formRoomSelect = document.getElementById('form-room');

  roomButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const roomName = btn.getAttribute('data-room');
      if (formRoomSelect) {
        Array.from(formRoomSelect.options).forEach(option => {
          if (option.text.includes(roomName)) {
            formRoomSelect.value = option.value;
          }
        });
      }
    });
  });


  // === 7. GALLERY CATEGORY FILTERS & LIGHTBOX MASONRY ===
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');
  
  let activeGalleryList = [...galleryItems];
  let currentLightboxIndex = 0;

  // Filtering category logic
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle active states
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      const filterValue = btn.getAttribute('data-filter');
      activeGalleryList = [];

      galleryItems.forEach(item => {
        const itemCategory = item.getAttribute('data-category');
        if (filterValue === 'all' || itemCategory === filterValue) {
          item.style.display = 'block';
          activeGalleryList.push(item);
        } else {
          item.style.display = 'none';
        }
      });
    });
  });

  // Lightbox click trigger
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      currentLightboxIndex = activeGalleryList.indexOf(item);
      openLightbox(activeGalleryList[currentLightboxIndex]);
    });
  });

  function openLightbox(item) {
    const imgSrc = item.querySelector('img').src;
    const imgAlt = item.querySelector('img').alt;
    
    lightboxImg.src = imgSrc;
    lightboxImg.alt = imgAlt;
    lightbox.classList.add('active');
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  // Next / Prev functions
  function showNextImage() {
    if (activeGalleryList.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex + 1) % activeGalleryList.length;
    openLightbox(activeGalleryList[currentLightboxIndex]);
  }

  function showPrevImage() {
    if (activeGalleryList.length === 0) return;
    currentLightboxIndex = (currentLightboxIndex - 1 + activeGalleryList.length) % activeGalleryList.length;
    openLightbox(activeGalleryList[currentLightboxIndex]);
  }

  if (lightboxNext) lightboxNext.addEventListener('click', showNextImage);
  if (lightboxPrev) lightboxPrev.addEventListener('click', showPrevImage);

  // Keyboard navigation within Lightbox
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'ArrowRight') showNextImage();
    if (e.key === 'ArrowLeft') showPrevImage();
    if (e.key === 'Escape') closeLightbox();
  });


  // === 8. LUXURY TESTIMONIALS SLIDER ===
  const track = document.getElementById('testimonial-track');
  const slides = document.querySelectorAll('.testimonial-slide');
  const prevBtn = document.getElementById('slider-prev');
  const nextBtn = document.getElementById('slider-next');
  const dotsContainer = document.getElementById('slider-dots');
  
  let slideIndex = 0;
  let autoplayInterval;

  if (track && slides.length > 0) {
    // Generate navigation dots
    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.classList.add('slider-dot', 'clickable');
      if (idx === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', `Go to testimonial slide ${idx + 1}`);
      dot.addEventListener('click', () => goToSlide(idx));
      dotsContainer.appendChild(dot);
    });

    const dots = document.querySelectorAll('.slider-dot');

    function updateSlider() {
      track.style.transform = `translateX(-${slideIndex * 100}%)`;
      dots.forEach((dot, idx) => {
        dot.classList.toggle('active', idx === slideIndex);
      });
    }

    function nextSlide() {
      slideIndex = (slideIndex + 1) % slides.length;
      updateSlider();
    }

    function prevSlide() {
      slideIndex = (slideIndex - 1 + slides.length) % slides.length;
      updateSlider();
    }

    function goToSlide(idx) {
      slideIndex = idx;
      updateSlider();
      resetAutoplay();
    }

    if (nextBtn) nextBtn.addEventListener('click', () => { nextSlide(); resetAutoplay(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prevSlide(); resetAutoplay(); });

    // Autoplay feature
    function startAutoplay() {
      autoplayInterval = setInterval(nextSlide, 7000); // 7 seconds slide duration
    }

    function resetAutoplay() {
      clearInterval(autoplayInterval);
      startAutoplay();
    }

    startAutoplay();
  }


  // === 9. MOCK WEATHER WIDGET & TREKKING ADVISORY ===
  const weatherTempEl = document.getElementById('weather-temp');
  const weatherStatusEl = document.getElementById('weather-status');
  const weatherAdviceEl = document.getElementById('weather-advice');
  const weatherTimeEl = document.getElementById('weather-time');

  function updateMockWeather() {
    if (!weatherTempEl) return;
    
    const now = new Date();
    const hour = now.getHours();
    
    // Set time info
    weatherTimeEl.innerText = `Live at ${now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
    
    let temp = 14;
    let status = "Clear Sky";
    let advice = "Trekking route is dry and safe. Enjoy views of Trishul peak!";
    
    if (hour >= 5 && hour < 9) {
      temp = 10;
      status = "Chilly Sunrise, Dew";
      advice = "Beautiful morning glow. Perfect time to set out for your nature walks.";
    } else if (hour >= 9 && hour < 16) {
      temp = 18;
      status = "Warm & Sunny";
      advice = "Sun is pleasant. Make sure to wear caps and sunscreen on the trekking route.";
    } else if (hour >= 16 && hour < 19) {
      temp = 15;
      status = "Cool Sunset Fog";
      advice = "Fog rolling in. Keep sweaters ready. Great conditions for evening tea in the yard.";
    } else {
      temp = 8;
      status = "Cold Mountain Starry Night";
      advice = "Temp is dropping to 8°C. Perfect for basecamp campfire gathering under the stars.";
    }
    
    weatherTempEl.innerText = `${temp}°C`;
    weatherStatusEl.innerText = status;
    weatherAdviceEl.innerText = `Trek Conditions: ${advice}`;
  }

  updateMockWeather();
  setInterval(updateMockWeather, 60000); // Update every minute


  // === 10. SECTION REVEAL ANIMATIONS (INTERSECTION OBSERVER) ===
  const reveals = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
  
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        // Unobserve once revealed for performance
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(elem => {
    revealObserver.observe(elem);
  });


  // === 11. INQUIRY FORM SUBMISSION SIMULATION ===
  const inquiryForm = document.getElementById('inquiry-form');
  if (inquiryForm) {
    inquiryForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value;
      const phone = document.getElementById('form-phone').value;
      const dates = document.getElementById('form-dates').value;
      const roomOption = document.getElementById('form-room').options[document.getElementById('form-room').selectedIndex].text;
      
      // Simulate submission API latency
      const btn = inquiryForm.querySelector('button[type="submit"]');
      const originalText = btn.innerText;
      btn.disabled = true;
      btn.innerText = "Transmitting to base camp...";

      setTimeout(() => {
        btn.innerText = "Booking request received!";
        btn.style.backgroundColor = "#F9703E";
        
        // Show personalized confirmation alert
        alert(`Dhanyawad (Thank you), ${name}!\n\nAkshay Bisht and the Neelkanth Homestay family have received your booking request for the "${roomOption}" from ${dates}.\n\nWe will reach out to you at ${phone} or via WhatsApp within 2 hours to confirm your dates and arrange travel directions.`);
        
        // Reset form
        inquiryForm.reset();
        selectedStartDate = null;
        selectedEndDate = null;
        btn.disabled = false;
        btn.innerText = originalText;
        btn.style.backgroundColor = "";
      }, 1500);
    });
  }

  // Newsletter form submission
  const newsletterForm = document.getElementById('newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = newsletterForm.querySelector('.newsletter-input').value;
      
      alert(`Thank you for subscribing!\n\nWe will send Himalayan stories and seasonal trekking safety advises to: ${email}`);
      newsletterForm.reset();
    });
  }


  // === 12. BACK-TO-TOP BUTTON ===
  const backToTopBtn = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 400) {
      backToTopBtn.classList.add('visible');
    } else {
      backToTopBtn.classList.remove('visible');
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
});
