/**
 * USAirTickets - Interactive Behavior (Vanilla JavaScript)
 * Handles mobile navigation, trip type switching, flight form validation,
 * phone dialer invocation (tel:+12096546500), and accessible FAQ accordion.
 */

(function () {
  'use strict';

  var PHONE_HREF = 'tel:+12096546500';
  var PHONE_DISPLAY = '(209) 654-6500';

  // 1. Dynamic current year in footer
  var yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Mobile navigation drawer toggle
  var menuToggle = document.getElementById('mobile-menu-toggle');
  var mobileDrawer = document.getElementById('mobile-drawer');

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', function () {
      var expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.classList.toggle('is-open', !expanded);
    });

    var drawerLinks = mobileDrawer.querySelectorAll('a');
    drawerLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        menuToggle.setAttribute('aria-expanded', 'false');
        mobileDrawer.classList.remove('is-open');
      });
    });
  }

  // 3. Flight search form logic & validation
  var flightForm = document.getElementById('flight-search-form');
  var tripButtons = document.querySelectorAll('.trip-type-btn');
  var tripTypeInput = document.getElementById('trip-type');
  var fromInput = document.getElementById('from-city');
  var toInput = document.getElementById('to-city');
  var swapBtn = document.getElementById('swap-cities');
  var departInput = document.getElementById('depart-date');
  var returnInput = document.getElementById('return-date');
  var passengersSelect = document.getElementById('passengers');
  var cabinSelect = document.getElementById('cabin-class');
  var feedbackBox = document.getElementById('form-feedback');

  function formatDateISO(date) {
    var year = date.getFullYear();
    var month = String(date.getMonth() + 1).padStart(2, '0');
    var day = String(date.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
  }

  // Initialize sensible default travel dates (today min, +7 days depart, +14 days return)
  if (departInput && returnInput) {
    var today = new Date();
    var departDefault = new Date(today.getTime());
    departDefault.setDate(today.getDate() + 7);
    var returnDefault = new Date(today.getTime());
    returnDefault.setDate(today.getDate() + 14);

    var minDateStr = formatDateISO(today);
    departInput.min = minDateStr;
    returnInput.min = minDateStr;
    departInput.value = formatDateISO(departDefault);
    returnInput.value = formatDateISO(returnDefault);

    departInput.addEventListener('change', function () {
      if (departInput.value) {
        returnInput.min = departInput.value;
        if (returnInput.value && returnInput.value < departInput.value) {
          returnInput.value = departInput.value;
        }
      }
    });
  }

  // Trip type toggle (Round Trip vs One Way)
  tripButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var selectedType = btn.getAttribute('data-trip-type');
      tripButtons.forEach(function (b) {
        var isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });

      if (tripTypeInput) {
        tripTypeInput.value = selectedType;
      }

      if (returnInput) {
        var isOneWay = selectedType === 'one-way';
        returnInput.disabled = isOneWay;
        returnInput.required = !isOneWay;
        if (isOneWay) {
          returnInput.classList.remove('is-invalid');
        }
      }

      clearFeedback();
    });
  });

  // Swap departure and destination cities
  if (swapBtn && fromInput && toInput) {
    swapBtn.addEventListener('click', function () {
      var temp = fromInput.value;
      fromInput.value = toInput.value;
      toInput.value = temp;
      clearFeedback();
    });
  }

  function clearFieldErrors() {
    [fromInput, toInput, departInput, returnInput].forEach(function (el) {
      if (el) {
        el.classList.remove('is-invalid');
      }
    });
  }

  function clearFeedback() {
    if (!feedbackBox) return;
    feedbackBox.className = 'form-feedback';
    feedbackBox.innerHTML = '';
  }

  function showError(message, invalidFields) {
    clearFieldErrors();
    invalidFields.forEach(function (field) {
      if (field) {
        field.classList.add('is-invalid');
      }
    });

    if (!feedbackBox) return;
    feedbackBox.className = 'form-feedback is-error';
    feedbackBox.innerHTML = '';

    var textWrap = document.createElement('span');
    textWrap.className = 'feedback-text';
    textWrap.textContent = 'Notice: ' + message;
    feedbackBox.appendChild(textWrap);

    if (invalidFields[0]) {
      invalidFields[0].focus();
    }
  }

  function showCallReadyBanner(summaryText) {
    if (!feedbackBox) return;
    feedbackBox.className = 'form-feedback is-success';
    feedbackBox.innerHTML = '';

    var textWrap = document.createElement('span');
    textWrap.className = 'feedback-text';
    textWrap.textContent = summaryText;

    var callLink = document.createElement('a');
    callLink.href = PHONE_HREF;
    callLink.className = 'btn btn-navy';
    callLink.textContent = 'Call ' + PHONE_DISPLAY;

    feedbackBox.appendChild(textWrap);
    feedbackBox.appendChild(callLink);
  }

  if (flightForm) {
    [fromInput, toInput, departInput, returnInput].forEach(function (input) {
      if (input) {
        input.addEventListener('input', function () {
          input.classList.remove('is-invalid');
        });
      }
    });

    flightForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearFieldErrors();

      var fromVal = fromInput ? fromInput.value.trim() : '';
      var toVal = toInput ? toInput.value.trim() : '';
      var departVal = departInput ? departInput.value : '';
      var returnVal = returnInput ? returnInput.value : '';
      var tripVal = tripTypeInput ? tripTypeInput.value : 'round-trip';
      var passengerVal = passengersSelect ? passengersSelect.value : '1 Passenger';
      var cabinVal = cabinSelect ? cabinSelect.value : 'Economy';

      if (!fromVal) {
        showError('Please enter a departure city or airport.', [fromInput]);
        return;
      }

      if (!toVal) {
        showError('Please enter a destination city or airport.', [toInput]);
        return;
      }

      if (fromVal.toLowerCase() === toVal.toLowerCase()) {
        showError('Departure and destination cities must be different.', [fromInput, toInput]);
        return;
      }

      if (!departVal) {
        showError('Please select a departure date.', [departInput]);
        return;
      }

      if (tripVal === 'round-trip') {
        if (!returnVal) {
          showError('Please select a return date for your round-trip flight.', [returnInput]);
          return;
        }
        if (returnVal < departVal) {
          showError('Return date cannot be earlier than your departure date.', [returnInput]);
          return;
        }
      }

      var tripLabel = tripVal === 'one-way' ? 'One Way' : 'Round Trip';
      var summary =
        'Ready to assist with ' +
        fromVal +
        ' to ' +
        toVal +
        ' (' +
        tripLabel +
        ' · ' +
        passengerVal +
        ' · ' +
        cabinVal +
        '). Connecting you to ' +
        PHONE_DISPLAY +
        '.';

      showCallReadyBanner(summary);

      // Initiate phone dialer immediately
      window.location.href = PHONE_HREF;
    });
  }

  // 4. Accessible FAQ Accordion
  var faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    var trigger = item.querySelector('.faq-question');
    if (!trigger) return;

    trigger.addEventListener('click', function () {
      var isOpen = item.classList.contains('is-open');

      faqItems.forEach(function (other) {
        other.classList.remove('is-open');
        var otherBtn = other.querySelector('.faq-question');
        if (otherBtn) {
          otherBtn.setAttribute('aria-expanded', 'false');
        }
      });

      if (!isOpen) {
        item.classList.add('is-open');
        trigger.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
