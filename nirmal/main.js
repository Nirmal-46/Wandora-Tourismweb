/**
 * WANDERLUST TOURISM - MAIN JAVASCRIPT
 * Complete interactive suite:
 * - Floating animations & particles
 * - Navbar scroll glassmorphism & auto-collapse
 * - Scroll reveal animations
 * - Destination search & live filtering
 * - Gallery category filter & full Lightbox modal
 * - Interactive Booking Backend Simulation with LocalStorage & confirmation modal
 * - "My Bookings" manager
 */

document.addEventListener('DOMContentLoaded', () => {
  // ================= 1. NAVBAR SCROLL & BACK TO TOP =================
  const navbar = document.querySelector('.custom-navbar');
  const backToTopBtn = document.getElementById('backToTopBtn');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) {
      navbar?.classList.add('scrolled');
      backToTopBtn?.classList.add('visible');
    } else {
      navbar?.classList.remove('scrolled');
      backToTopBtn?.classList.remove('visible');
    }
  });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Mobile menu auto collapse
  const navLinks = document.querySelectorAll('.navbar-nav .nav-link, .nav-btn-book');
  const navbarCollapse = document.getElementById('navbarNav');
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navbarCollapse && navbarCollapse.classList.contains('show')) {
        const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
        if (bsCollapse) {
          bsCollapse.hide();
        } else {
          navbarCollapse.classList.remove('show');
        }
      }
    });
  });

  // ================= 2. SCROLL REVEAL ANIMATIONS =================
  const fadeElements = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          obs.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });

    fadeElements.forEach(el => observer.observe(el));
  } else {
    fadeElements.forEach(el => el.classList.add('in-view'));
  }

  // ================= 3. DESTINATION SEARCH / FILTER =================
  const destinationSearchInput = document.getElementById('destinationSearchInput');
  const destinationCards = document.querySelectorAll('.destination-filter-item');
  const noResultsMsg = document.getElementById('noResultsMsg');

  if (destinationSearchInput && destinationCards.length > 0) {
    destinationSearchInput.addEventListener('input', (e) => {
      const query = e.target.value.toLowerCase().trim();
      let matchCount = 0;

      destinationCards.forEach(card => {
        const name = card.getAttribute('data-name')?.toLowerCase() || '';
        const country = card.getAttribute('data-country')?.toLowerCase() || '';
        const tags = card.getAttribute('data-tags')?.toLowerCase() || '';
        const text = card.textContent.toLowerCase();

        if (name.includes(query) || country.includes(query) || tags.includes(query) || text.includes(query)) {
          card.style.display = '';
          matchCount++;
        } else {
          card.style.display = 'none';
        }
      });

      if (noResultsMsg) {
        noResultsMsg.style.display = matchCount === 0 ? 'block' : 'none';
      }
    });
  }

  // ================= 4. GALLERY FILTER & LIGHTBOX =================
  const filterBtns = document.querySelectorAll('.gallery-filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('customLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  if (filterBtns.length > 0 && galleryItems.length > 0) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filterValue = btn.getAttribute('data-filter');

        galleryItems.forEach(item => {
          const category = item.getAttribute('data-category');
          if (filterValue === 'all' || category === filterValue) {
            item.parentElement.style.display = 'block';
          } else {
            item.parentElement.style.display = 'none';
          }
        });
      });
    });

    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const title = item.querySelector('h5')?.innerText || '';
        const subtitle = item.querySelector('p')?.innerText || '';

        if (lightbox && lightboxImg && img) {
          lightboxImg.src = img.src;
          if (lightboxCaption) {
            lightboxCaption.innerHTML = `<strong>${title}</strong>${subtitle ? ' &mdash; ' + subtitle : ''}`;
          }
          lightbox.classList.add('active');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    if (lightboxClose && lightbox) {
      lightboxClose.addEventListener('click', () => {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
      });

      lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
          lightbox.classList.remove('active');
          document.body.style.overflow = '';
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
          lightbox.classList.remove('active');
          document.body.style.overflow = '';
        }
      });
    }
  }

  // ================= 5. BOOKING BACKEND & LOCAL STORAGE =================
  const bookingForm = document.getElementById('bookingForm');
  const destinationSelect = document.getElementById('bookingDestination');
  const travelersSelect = document.getElementById('bookingTravelers');
  const packageSelect = document.getElementById('bookingPackage');
  const summaryDest = document.getElementById('summaryDestination');
  const summaryTravelers = document.getElementById('summaryTravelers');
  const summaryPackage = document.getElementById('summaryPackage');
  const summaryPrice = document.getElementById('summaryPrice');
  const bookingSuccessModal = document.getElementById('bookingSuccessModal');

  const destinationPrices = {
    'Paris, France': 899,
    'Maldives': 1299,
    'Tokyo, Japan': 1099,
    'Santorini, Greece': 950,
    'Bali, Indonesia': 750,
    'New York, USA': 850,
    'Swiss Alps': 1150,
    'Phuket, Thailand': 680,
    'Mount Everest': 1800,
    'Maui, Hawaii': 1200,
    'Bahamas': 1150,
    'Seychelles': 1350,
    'The Andes': 1320,
    'Kilimanjaro': 1650,
    'Rocky Mountains': 990
  };

  const packageMultipliers = {
    'Standard': 1,
    'Premium': 1.35,
    'Luxury VIP': 1.8
  };

  function calculateTotalPrice() {
    const dest = destinationSelect?.value || 'Paris, France';
    const numTravelers = parseInt(travelersSelect?.value || '1', 10);
    const pkg = packageSelect?.value || 'Standard';

    const basePrice = destinationPrices[dest] || 899;
    const multiplier = packageMultipliers[pkg] || 1;
    return Math.round(basePrice * numTravelers * multiplier);
  }

  function updateBookingSummary() {
    const dest = destinationSelect?.value || 'Paris, France';
    const numTravelers = parseInt(travelersSelect?.value || '1', 10);
    const pkg = packageSelect?.value || 'Standard';
    const totalPrice = calculateTotalPrice();

    if (summaryDest) summaryDest.textContent = dest;
    if (summaryTravelers) summaryTravelers.textContent = `${numTravelers} ${numTravelers > 1 ? 'Guests' : 'Guest'}`;
    if (summaryPackage) summaryPackage.textContent = pkg;
    if (summaryPrice) summaryPrice.textContent = `$${totalPrice.toLocaleString()}`;
  }

  // URL Parameter auto-fill (e.g. booking.html?destination=Paris)
  if (destinationSelect) {
    const urlParams = new URLSearchParams(window.location.search);
    const destParam = urlParams.get('destination');
    if (destParam) {
      for (let i = 0; i < destinationSelect.options.length; i++) {
        if (destinationSelect.options[i].text.toLowerCase().includes(destParam.toLowerCase()) || 
            destinationSelect.options[i].value.toLowerCase().includes(destParam.toLowerCase())) {
          destinationSelect.selectedIndex = i;
          break;
        }
      }
    }

    destinationSelect.addEventListener('change', updateBookingSummary);
    if (travelersSelect) travelersSelect.addEventListener('change', updateBookingSummary);
    if (packageSelect) packageSelect.addEventListener('change', updateBookingSummary);

    updateBookingSummary();
  }

  // Persistent Booking Backend in LocalStorage
  function saveBookingToStorage(bookingData) {
    try {
      const existing = JSON.parse(localStorage.getItem('wanderlust_bookings') || '[]');
      existing.unshift(bookingData);
      localStorage.setItem('wanderlust_bookings', JSON.stringify(existing));
    } catch (err) {
      console.warn('LocalStorage error:', err);
    }
  }

  function getStoredBookings() {
    try {
      return JSON.parse(localStorage.getItem('wanderlust_bookings') || '[]');
    } catch (err) {
      return [];
    }
  }

  function renderBookingsList() {
    const container = document.getElementById('bookingsListContainer');
    if (!container) return;

    const bookings = getStoredBookings();
    if (bookings.length === 0) {
      container.innerHTML = `
        <div class="text-center py-4">
          <i class="bi bi-calendar-x fs-1 text-muted"></i>
          <h5 class="text-muted mt-2">No active bookings found</h5>
          <p class="small text-muted mb-0">Select a destination and reserve your first tour package above!</p>
        </div>
      `;
      return;
    }

    container.innerHTML = bookings.map((b, index) => `
      <div class="card border rounded-3 p-3 shadow-sm">
        <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
          <div>
            <span class="badge bg-primary me-2">${b.id}</span>
            <strong class="text-dark fs-5">${b.destination}</strong>
          </div>
          <span class="badge bg-success">${b.status || 'Confirmed'}</span>
        </div>
        <div class="row g-2 small text-muted mb-2">
          <div class="col-sm-6"><i class="bi bi-person me-1"></i> <strong>Name:</strong> ${b.name}</div>
          <div class="col-sm-6"><i class="bi bi-envelope me-1"></i> <strong>Email:</strong> ${b.email}</div>
          <div class="col-sm-6"><i class="bi bi-calendar me-1"></i> <strong>Date:</strong> ${b.date}</div>
          <div class="col-sm-6"><i class="bi bi-people me-1"></i> <strong>Guests:</strong> ${b.travelers} (${b.package})</div>
        </div>
        <div class="d-flex justify-content-between align-items-center pt-2 border-top">
          <span class="fw-bold text-primary fs-5">${b.total}</span>
          <button type="button" class="btn btn-outline-danger btn-sm cancel-booking-btn" data-index="${index}">
            <i class="bi bi-trash"></i> Cancel Reservation
          </button>
        </div>
      </div>
    `).join('');

    // Attach cancellation handlers
    container.querySelectorAll('.cancel-booking-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.getAttribute('data-index'), 10);
        const current = getStoredBookings();
        if (confirm(`Are you sure you want to cancel booking ${current[idx]?.id}?`)) {
          current.splice(idx, 1);
          localStorage.setItem('wanderlust_bookings', JSON.stringify(current));
          renderBookingsList();
        }
      });
    });
  }

  // Hook up My Bookings modal trigger
  const viewBookingsBtn = document.getElementById('viewBookingsBtn');
  if (viewBookingsBtn) {
    viewBookingsBtn.addEventListener('click', renderBookingsList);
  }

  // Booking Form Submission & Validation
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!bookingForm.checkValidity()) {
        e.stopPropagation();
        bookingForm.classList.add('was-validated');
        return;
      }

      bookingForm.classList.add('was-validated');

      const bookingId = 'WL-' + Math.floor(100000 + Math.random() * 900000);
      const nameVal = document.getElementById('bookingName')?.value || 'Traveler';
      const emailVal = document.getElementById('bookingEmail')?.value || '';
      const phoneVal = document.getElementById('bookingPhone')?.value || '';
      const destVal = destinationSelect?.value || 'Selected Destination';
      const travelersVal = travelersSelect?.value || '1';
      const dateVal = document.getElementById('bookingDate')?.value || 'Upcoming';
      const pkgVal = packageSelect?.value || 'Standard';
      const priceVal = summaryPrice?.textContent || `$${calculateTotalPrice()}`;
      const requestsVal = document.getElementById('bookingRequests')?.value || '';

      const bookingRecord = {
        id: bookingId,
        name: nameVal,
        email: emailVal,
        phone: phoneVal,
        destination: destVal,
        travelers: travelersVal,
        date: dateVal,
        package: pkgVal,
        total: priceVal,
        requests: requestsVal,
        createdAt: new Date().toLocaleDateString(),
        status: 'Confirmed'
      };

      // Save to localStorage backend
      saveBookingToStorage(bookingRecord);

      // Populate confirmation modal
      const modalBookingId = document.getElementById('modalBookingId');
      const modalConfirmName = document.getElementById('modalConfirmName');
      const modalConfirmDest = document.getElementById('modalConfirmDest');
      const modalConfirmDate = document.getElementById('modalConfirmDate');
      const modalConfirmTotal = document.getElementById('modalConfirmTotal');

      if (modalBookingId) modalBookingId.textContent = bookingId;
      if (modalConfirmName) modalConfirmName.textContent = nameVal;
      if (modalConfirmDest) modalConfirmDest.textContent = destVal;
      if (modalConfirmDate) modalConfirmDate.textContent = dateVal;
      if (modalConfirmTotal) modalConfirmTotal.textContent = priceVal;

      if (bookingSuccessModal && typeof bootstrap !== 'undefined') {
        const modalInstance = new bootstrap.Modal(bookingSuccessModal);
        modalInstance.show();
        bookingForm.reset();
        bookingForm.classList.remove('was-validated');
        updateBookingSummary();
      } else {
        alert(`🎉 Booking Confirmed! Ref: ${bookingId}\nName: ${nameVal}\nDestination: ${destVal}\nTotal: ${priceVal}\nConfirmation email sent to: ${emailVal}`);
        bookingForm.reset();
        bookingForm.classList.remove('was-validated');
        updateBookingSummary();
      }
    });
  }

  // ================= 6. CONTACT FORM =================
  const contactForm = document.getElementById('contactForm');
  const contactAlert = document.getElementById('contactSuccessAlert');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!contactForm.checkValidity()) {
        e.stopPropagation();
        contactForm.classList.add('was-validated');
        return;
      }

      contactForm.classList.add('was-validated');

      if (contactAlert) {
        contactAlert.classList.remove('d-none');
        contactAlert.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        alert('Thank you for contacting Wanderlust! Our travel team will get back to you within 24 hours.');
      }

      contactForm.reset();
      contactForm.classList.remove('was-validated');
    });
  }

  // ================= 7. NEWSLETTER SUBSCRIPTION =================
  const newsletterForms = document.querySelectorAll('.newsletter-form');
  newsletterForms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (input && input.value.trim() !== '') {
        alert(`✨ Thank you for subscribing! Exclusive secret travel discounts will be sent to ${input.value}.`);
        input.value = '';
      }
    });
  });
});
