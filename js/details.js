document.addEventListener('DOMContentLoaded', () => {
  const urlParams = new URLSearchParams(window.location.search);
  const projId = urlParams.get('id');

  const titleEl = document.getElementById('projTitle');
  const imgEl = document.getElementById('projImg');
  const detailsEl = document.getElementById('projDetails');

  const lang = localStorage.getItem('portfolio_lang') || 'en';
  if (lang === 'ar') {
    document.body.setAttribute('dir', 'rtl');
    document.documentElement.setAttribute('lang', 'ar');
    detailsEl.style.textAlign = 'right';
  }

  async function loadProjectDetails() {
    try {
      const docSnap = await db.collection('projects').doc(projId).get();
      if (docSnap.exists) {
        const project = docSnap.data();
        titleEl.textContent = lang === 'ar' ? project.titleAr : project.titleEn;
        imgEl.src = project.image;
        imgEl.style.display = 'block';
        
        let detailsHTML = '';
        
        if (project.fileUrl) {
          const btnText = lang === 'ar' ? "عرض ملف المشروع" : "View Project File";
          detailsHTML += `<div style="margin-bottom: 2rem; text-align: center;"><a href="${project.fileUrl}" target="_blank" class="btn">${btnText}</a></div>`;
        }

        const detailsText = lang === 'ar' ? project.detailsAr : project.detailsEn;
        const paragraphs = detailsText.split('\n').map(p => `<p>${p}</p>`).join('');
        detailsHTML += paragraphs || '<p>No details available.</p>';
        
        detailsEl.innerHTML = detailsHTML;
      } else {
        titleEl.textContent = lang === 'ar' ? "المشروع غير موجود" : "Project Not Found";
        detailsEl.innerHTML = lang === 'ar' ? "<p>هذا المشروع غير موجود أو تم حذفه.</p>" : "<p>The requested project does not exist or has been deleted.</p>";
      }
    } catch (e) {
      console.error(e);
      titleEl.textContent = "Error";
      detailsEl.innerHTML = "<p>Error loading project details.</p>";
    }
  }

  if (projId) {
    loadProjectDetails();
  } else {
    titleEl.textContent = lang === 'ar' ? "المشروع غير موجود" : "Project Not Found";
    detailsEl.innerHTML = lang === 'ar' ? "<p>لم يتم تحديد مشروع.</p>" : "<p>No project specified.</p>";
  }

  // Theme logic
  const toggleBtn = document.getElementById('toggleMode');
  const body = document.body;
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
});
