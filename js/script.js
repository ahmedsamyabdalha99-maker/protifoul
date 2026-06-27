document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('toggleMode');
  const body = document.body;

  // Theme logic
  const savedTheme = localStorage.getItem('portfolio_theme');
  if (savedTheme) {
    body.setAttribute('data-theme', savedTheme);
    toggleBtn.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    body.setAttribute('data-theme', 'dark');
    toggleBtn.textContent = '☀️';
  }

  toggleBtn.addEventListener('click', () => {
    if (body.getAttribute('data-theme') === 'dark') {
      body.removeAttribute('data-theme');
      toggleBtn.textContent = '🌙';
      localStorage.setItem('portfolio_theme', 'light');
    } else {
      body.setAttribute('data-theme', 'dark');
      toggleBtn.textContent = '☀️';
      localStorage.setItem('portfolio_theme', 'dark');
    }
  });

  // Reveal elements on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = "1";
        entry.target.style.transform = "translateY(0)";
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  document.querySelectorAll('section:not(.hero) .card, section:not(.hero) .about-box').forEach(el => {
    el.style.opacity = "0";
    el.style.transform = "translateY(30px)";
    el.style.transition = "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)";
    observer.observe(el);
  });
  
  // Smooth scroll
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
  
        window.scrollTo({ top: offsetPosition, behavior: "smooth" });
      }
    });
  });

  // --- FIREBASE DATA FETCHING ---
  let projects = [];
  let skills = [];
  let links = [];
  let profilePicUrl = "images/profile_pic.png";

  async function fetchAndRenderData() {
    try {
      const skillsSnap = await db.collection('skills').get();
      skills = skillsSnap.docs.map(doc => doc.data());

      const linksSnap = await db.collection('portfolio_links').get();
      links = linksSnap.docs.map(doc => doc.data());

      const projSnap = await db.collection('projects').get();
      projects = projSnap.docs.map(doc => doc.data());

      const picDoc = await db.collection('settings').doc('profile').get();
      if (picDoc.exists && picDoc.data().image) {
        profilePicUrl = picDoc.data().image;
      }

      // Fallbacks if absolutely empty
      if (skills.length === 0) {
        skills = [
          { en: "Microsoft Excel", ar: "مايكروسوفت إكسيل" },
          { en: "Power BI", ar: "باور بي آي" }
        ];
      }
      if (projects.length === 0) {
        projects = [
          { id: Date.now().toString(), titleEn: "Demo Project", titleAr: "مشروع تجريبي", image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80", detailsEn: "Demo details", detailsAr: "تفاصيل المشروع", fileUrl: "" }
        ];
      }

      renderDOM();
    } catch (e) {
      console.error("Error loading from Firebase:", e);
      renderDOM(); // Render fallbacks if error
    }
  }

  fetchAndRenderData();

  function renderDOM() {
    // --- DOM RENDERING ---
    const heroProfilePic = document.getElementById('heroProfilePic');
    if (heroProfilePic) {
      heroProfilePic.src = profilePicUrl;
    }

    const skillsGrid = document.getElementById('skillsGrid');
    if (skillsGrid) {
      skillsGrid.innerHTML = '';
      skills.forEach(sk => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('data-en', sk.en);
        card.setAttribute('data-ar', sk.ar);
        card.textContent = sk.en;
        
        card.style.opacity = "0";
        card.style.transform = "translateY(30px)";
        card.style.transition = "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)";
        skillsGrid.appendChild(card);
        observer.observe(card);
      });
    }

    const socialLinksDiv = document.getElementById('socialLinksDiv');
    if (socialLinksDiv) {
      socialLinksDiv.innerHTML = '';
      
      // Default Email Link
      const emailA = document.createElement('a');
      emailA.href = "mailto:ahmed.samy.abdullah.official@gmail.com";
      emailA.setAttribute('data-en', "Email");
      emailA.setAttribute('data-ar', "الإيميل");
      emailA.textContent = "Email";
      socialLinksDiv.appendChild(emailA);

      links.forEach(l => {
        const a = document.createElement('a');
        a.href = l.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.setAttribute('data-en', l.nameEn);
        a.setAttribute('data-ar', l.nameAr);
        a.textContent = l.nameEn; 
        socialLinksDiv.appendChild(a);
      });
    }

    const projectsGrid = document.getElementById('projectsGrid');
    if (projectsGrid) {
      projectsGrid.innerHTML = '';
      projects.forEach(proj => {
        const card = document.createElement('div');
        card.className = 'card project-card';
        card.innerHTML = `
          <a href="project-details.html?id=${proj.id}">
            <img src="${proj.image}" alt="${proj.titleEn}"/>
          </a>
          <h3 data-en="${proj.titleEn}" data-ar="${proj.titleAr}">${proj.titleEn}</h3>
        `;
        
        card.style.opacity = "0";
        card.style.transform = "translateY(30px)";
        card.style.transition = "all 0.6s cubic-bezier(0.16, 1, 0.3, 1)";
        projectsGrid.appendChild(card);
        observer.observe(card);
      });
    }
    
    // Initial language update
    updateLanguage(currentLang);
  }

  // --- LANGUAGE LOGIC ---
  const langToggle = document.getElementById('langToggle');
  let currentLang = localStorage.getItem('portfolio_lang') || 'en';

  const updateLanguage = (lang) => {
    if (lang === 'ar') {
      document.body.setAttribute('dir', 'rtl');
      document.documentElement.setAttribute('lang', 'ar');
      langToggle.textContent = 'English';
    } else {
      document.body.removeAttribute('dir');
      document.documentElement.setAttribute('lang', 'en');
      langToggle.textContent = 'عربي';
    }

    document.querySelectorAll('[data-en]').forEach(el => {
      if (lang === 'ar' && el.getAttribute('data-ar')) {
        el.innerHTML = el.getAttribute('data-ar');
      } else {
        el.innerHTML = el.getAttribute('data-en');
      }
    });

    document.querySelectorAll('[data-placeholder-en]').forEach(el => {
      if (lang === 'ar' && el.getAttribute('data-placeholder-ar')) {
        el.setAttribute('placeholder', el.getAttribute('data-placeholder-ar'));
      } else {
        el.setAttribute('placeholder', el.getAttribute('data-placeholder-en'));
      }
    });
  };

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      currentLang = currentLang === 'en' ? 'ar' : 'en';
      localStorage.setItem('portfolio_lang', currentLang);
      updateLanguage(currentLang);
    });
  }
});
