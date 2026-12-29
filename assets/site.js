// Phone menu
(function () {
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (!header || !toggle) return;
  function setOpen(open) {
    header.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setOpen(!header.classList.contains('open'));
  });
  header.querySelectorAll('.nav a').forEach(function (a) {
    a.addEventListener('click', function () { setOpen(false); });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
})();

// Enquiry form: validates, sends through FormSubmit, then shows the thank-you message
(function () {
  var form = document.getElementById('enquiry');
  if (!form) return;
  var status = document.getElementById('form-status');
  var thanks = document.getElementById('thanks');
  var button = form.querySelector('button[type="submit"]');

  // Each required answer: its message, and how to tell it has been given
  var checks = [
    { name: 'name', message: 'Please add your name.', ok: function () { return form.elements['name'].value.trim(); } },
    { name: 'email', message: 'Please add a valid email.', ok: function () { return /^\S+@\S+\.\S+$/.test(form.elements['email'].value.trim()); } },
    { name: 'gathering', message: 'Please choose what you’re gathering for.', ok: function () { return form.querySelector('input[name="gathering"]:checked'); } },
    { name: 'budget', message: 'Please choose a budget range.', ok: function () { return form.querySelector('input[name="budget"]:checked'); } }
  ];

  function showError(check, on) {
    var input = form.querySelector('[name="' + check.name + '"]');
    var group = input.closest('fieldset');
    var id = 'error-' + check.name;
    var note = document.getElementById(id);
    if (on && !note) {
      note = document.createElement('span');
      note.id = id;
      note.className = 'field-error';
      note.textContent = check.message;
      (group || input.parentNode).appendChild(note);
    } else if (!on && note) {
      note.remove();
    }
    if (group) group.classList.toggle('invalid', on);
    form.querySelectorAll('[name="' + check.name + '"]').forEach(function (el) {
      if (on) {
        el.setAttribute('aria-invalid', 'true');
        el.setAttribute('aria-describedby', id);
      } else {
        el.removeAttribute('aria-invalid');
        el.removeAttribute('aria-describedby');
      }
    });
    return input;
  }

  // Clear a message as soon as its answer is fixed
  form.addEventListener('input', function () {
    checks.forEach(function (check) {
      if (document.getElementById('error-' + check.name) && check.ok()) showError(check, false);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    checks.forEach(function (check) {
      var bad = !check.ok();
      var input = showError(check, bad);
      if (bad && !first) first = input;
    });
    if (first) {
      status.textContent = 'A few answers are missing above.';
      first.focus({ preventScroll: true });
      (first.closest('fieldset') || first.parentNode).scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    status.textContent = '';
    button.disabled = true;
    button.textContent = 'Sending…';

    fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), {
      method: 'POST',
      headers: { 'Accept': 'application/json' },
      body: new FormData(form)
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (data) {
        // FormSubmit can answer 200 with success "false" when nothing was delivered
        if (String(data.success) === 'false') throw new Error(data.message);
        form.hidden = true;
        thanks.hidden = false;
        thanks.scrollIntoView({ behavior: 'smooth', block: 'center' });
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = 'Send enquiry';
        status.textContent = 'Something went wrong sending that. Please try again, or email hello@jadelevinson.com.';
      });
  });
})();

// Logo: on the homepage, glide back to the very top; elsewhere it opens the homepage
(function () {
  document.querySelectorAll('a.brand').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (!document.querySelector('.hero')) return;
      e.preventDefault();
      history.replaceState(null, '', location.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
})();
