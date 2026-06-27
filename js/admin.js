const loginForm = document.getElementById('loginForm');
const adminDashboard = document.getElementById('adminDashboard');
const resetForm = document.getElementById('resetPasswordForm');

let currentAdminPass = localStorage.getItem('portfolio_adminPassword') || 'ahmedsamy01200772792';

// State
let projectsData = [];
let skillsData = [];
let linksData = [];

// --- INIT ---
if (localStorage.getItem('portfolio_isAdmin') === 'true') {
  loginForm.classList.add('hidden');
  adminDashboard.classList.remove('hidden');
  loadFirebaseData();
}

// --- AUTH ---
function login() {
  const email = document.getElementById('loginEmail').value;
  const pass = document.getElementById('loginPass').value;
  if (email === 'ahmedsamyabdalha99@gmail.com' && pass === currentAdminPass) {
    localStorage.setItem('portfolio_isAdmin', 'true');
    loginForm.classList.add('hidden');
    adminDashboard.classList.remove('hidden');
    loadFirebaseData();
  } else {
    alert("Invalid credentials! / بيانات الدخول غير صحيحة");
  }
}

function logout() {
  localStorage.removeItem('portfolio_isAdmin');
  loginForm.classList.remove('hidden');
  adminDashboard.classList.add('hidden');
}

// --- PASSWORD RESET ---
function showResetPassword() {
  loginForm.classList.add('hidden');
  resetForm.classList.remove('hidden');
}

function cancelReset() {
  resetForm.classList.add('hidden');
  loginForm.classList.remove('hidden');
  document.getElementById('resetStep1').classList.remove('hidden');
  document.getElementById('resetStep3').classList.add('hidden');
  document.getElementById('riddleInput').value = '';
}

function verifyRiddle() {
  const input = document.getElementById('riddleInput').value.trim();
  if (input === 'افتح يسمسم') {
    document.getElementById('resetStep1').classList.add('hidden');
    document.getElementById('resetStep3').classList.remove('hidden');
  } else {
    alert("اللغز غير صحيح! حاول مرة أخرى.");
  }
}

function saveNewPassword() {
  const p1 = document.getElementById('newPass').value;
  const p2 = document.getElementById('newPassConfirm').value;
  if (!p1 || p1 !== p2) {
    alert("Passwords do not match or are empty!");
    return;
  }
  localStorage.setItem('portfolio_adminPassword', p1);
  currentAdminPass = p1;
  alert("Password changed successfully! / تم تغيير كلمة المرور بنجاح!");
  cancelReset();
}

// --- COMPRESS IMAGE HELPER ---
function compressImage(file, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800;
      let width = img.width;
      let height = img.height;
      if (width > MAX_WIDTH) {
        height *= MAX_WIDTH / width;
        width = MAX_WIDTH;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      callback(canvas.toDataURL('image/jpeg', 0.7)); 
    }
    img.src = e.target.result;
  }
  reader.readAsDataURL(file);
}

// --- LOAD DATA ---
async function loadFirebaseData() {
  try {
    const skillsSnap = await db.collection('skills').get();
    skillsData = skillsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderSkills();
    
    const linksSnap = await db.collection('portfolio_links').get();
    linksData = linksSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderLinks();
    
    const projSnap = await db.collection('projects').get();
    projectsData = projSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderProjects();

    const picDoc = await db.collection('settings').doc('profile').get();
    if (picDoc.exists && picDoc.data().image) {
      document.getElementById('profilePicPreview').src = picDoc.data().image;
    }
  } catch (e) {
    console.error("Error loading data from Firebase:", e);
    alert("فشل في تحميل البيانات (المهارات، الروابط، المشاريع) من قاعدة البيانات!\nهذا يؤكد أن صلاحيات Firebase (Rules) قد انتهت وتمنع القراءة والكتابة.\nيرجى اتباع الخطوات التي ذكرتها لك لتحديث القواعد في موقع Firebase لكي تظهر بياناتك مجدداً.");
  }
}

// --- PROFILE PIC ---
let tempProfilePicBase64 = null;
function previewProfilePic(e) {
  const file = e.target.files[0];
  if (file) {
    compressImage(file, (base64) => {
      tempProfilePicBase64 = base64;
      document.getElementById('profilePicPreview').src = base64;
    });
  }
}

async function saveProfilePic() {
  if (!tempProfilePicBase64) return alert('Please select an image first.');
  try {
    await db.collection('settings').doc('profile').set({ image: tempProfilePicBase64 });
    alert('Profile picture updated successfully!');
  } catch (error) {
    console.error(error);
    alert("حدث خطأ أثناء حفظ الصورة في قاعدة البيانات.");
  }
}

async function removeProfilePic() {
  try {
    await db.collection('settings').doc('profile').delete();
    document.getElementById('profilePicPreview').src = 'images/profile_pic.png';
    document.getElementById('profilePicFile').value = '';
    tempProfilePicBase64 = null;
    alert("Profile picture removed.");
  } catch (e) {
    console.error(e);
  }
}

// --- SKILLS ---
function renderSkills() {
  const listEl = document.getElementById('skillsList');
  listEl.innerHTML = '';
  skillsData.forEach((s) => {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div><strong>${s.en}</strong> / ${s.ar}</div>
      <button class="del-btn" onclick="deleteSkill('${s.id}')">Delete</button>
    `;
    listEl.appendChild(div);
  });
}

async function addSkill() {
  const ar = document.getElementById('skillAr').value;
  const en = document.getElementById('skillEn').value || ar;
  if (!ar) return alert("Please enter skill name.");
  
  const newId = Date.now().toString();
  const skillObj = { id: newId, en, ar };
  
  try {
    await db.collection('skills').doc(newId).set(skillObj);
    skillsData.push(skillObj);
    document.getElementById('skillEn').value = '';
    document.getElementById('skillAr').value = '';
    renderSkills();
  } catch (e) { 
    console.error(e);
    alert("حدث خطأ! يرجى التحقق من صلاحيات قاعدة البيانات (Firebase Rules).\n\nالخطأ: " + e.message);
  }
}

async function deleteSkill(id) {
  if(confirm("Delete this skill?")) {
    try {
      await db.collection('skills').doc(id).delete();
      skillsData = skillsData.filter(s => s.id != id);
      renderSkills();
    } catch (e) { 
      console.error(e);
      alert("حدث خطأ! يرجى التحقق من صلاحيات قاعدة البيانات (Firebase Rules).\n\nالخطأ: " + e.message);
    }
  }
}

// --- SOCIAL LINKS ---
let editingLinkId = null;

function renderLinks() {
  const listEl = document.getElementById('linksList');
  listEl.innerHTML = '';
  linksData.forEach(l => {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div><strong>${l.nameEn}</strong> - <a href="${l.url}" target="_blank">${l.url}</a></div>
      <div>
        <button class="edit-btn" onclick="editLink('${l.id}')">Edit</button>
        <button class="del-btn" onclick="deleteLink('${l.id}')">Delete</button>
      </div>
    `;
    listEl.appendChild(div);
  });
}

async function addOrUpdateLink() {
  const nameAr = document.getElementById('linkNameAr').value;
  const nameEn = document.getElementById('linkNameEn').value || nameAr;
  const url = document.getElementById('linkUrl').value;
  if (!nameAr || !url) return alert("Please fill at least the Arabic name and URL.");
  
  const id = editingLinkId || Date.now().toString();
  const linkObj = { id, nameEn, nameAr, url };
  
  try {
    await db.collection('portfolio_links').doc(id).set(linkObj);
    if (editingLinkId) {
      const idx = linksData.findIndex(l => l.id == id);
      if(idx !== -1) linksData[idx] = linkObj;
    } else {
      linksData.push(linkObj);
    }
    
    cancelEditLink();
    renderLinks();
  } catch(e) { 
    console.error(e);
    alert("حدث خطأ! يرجى التحقق من صلاحيات قاعدة البيانات (Firebase Rules).\n\nالخطأ: " + e.message);
  }
}

function editLink(id) {
  const link = linksData.find(l => l.id == id);
  if (!link) return;
  document.getElementById('linkNameEn').value = link.nameEn;
  document.getElementById('linkNameAr').value = link.nameAr;
  document.getElementById('linkUrl').value = link.url;
  editingLinkId = id;
  document.getElementById('linkSubmitBtn').textContent = "Update Link";
  document.getElementById('linkCancelBtn').classList.remove('hidden');
}

function cancelEditLink() {
  editingLinkId = null;
  document.getElementById('linkNameEn').value = '';
  document.getElementById('linkNameAr').value = '';
  document.getElementById('linkUrl').value = '';
  document.getElementById('linkSubmitBtn').textContent = "Add Link";
  document.getElementById('linkCancelBtn').classList.add('hidden');
}

async function deleteLink(id) {
  if(confirm("Delete this link?")) {
    try {
      await db.collection('portfolio_links').doc(id).delete();
      linksData = linksData.filter(l => l.id != id);
      renderLinks();
    } catch(e) { 
      console.error(e);
      alert("حدث خطأ! يرجى التحقق من صلاحيات قاعدة البيانات (Firebase Rules).\n\nالخطأ: " + e.message);
    }
  }
}

// --- PROJECTS ---
let editingProjectId = null;
let pTempImageBase64 = null;
let isImageRemoved = false;

function previewProjectImage(e) {
  const file = e.target.files[0];
  if (file) {
    compressImage(file, (base64) => {
      pTempImageBase64 = base64;
      isImageRemoved = false;
      document.getElementById('pImgPreview').src = base64;
      document.getElementById('pImgPreview').style.display = 'block';
      document.getElementById('removePImageBtn').style.display = 'inline-block';
    });
  }
}

function removeProjectImage() {
  document.getElementById('pImageFile').value = '';
  pTempImageBase64 = null;
  isImageRemoved = true;
  document.getElementById('pImgPreview').style.display = 'none';
  document.getElementById('pImgPreview').src = '';
  document.getElementById('removePImageBtn').style.display = 'none';
}

function renderProjects() {
  const listEl = document.getElementById('adminProjectsList');
  listEl.innerHTML = '';
  projectsData.forEach(p => {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.innerHTML = `
      <div><strong>${p.titleEn}</strong> / ${p.titleAr}</div>
      <div>
        <button class="edit-btn" onclick="editProject('${p.id}')">Edit</button>
        <button class="del-btn" onclick="deleteProject('${p.id}')">Delete</button>
      </div>
    `;
    listEl.appendChild(div);
  });
}

function editProject(id) {
  const proj = projectsData.find(p => p.id == id);
  if (!proj) return;

  document.getElementById('pTitleEn').value = proj.titleEn;
  document.getElementById('pTitleAr').value = proj.titleAr;
  isImageRemoved = false;
  
  if (proj.image) {
    const pImgPreview = document.getElementById('pImgPreview');
    pImgPreview.src = proj.image;
    pImgPreview.style.display = 'block';
    document.getElementById('removePImageBtn').style.display = 'inline-block';
  } else {
    document.getElementById('pImgPreview').style.display = 'none';
    document.getElementById('removePImageBtn').style.display = 'none';
  }
  
  document.getElementById('pFileLink').value = proj.fileUrl || '';
  document.getElementById('pDetailsEn').value = proj.detailsEn;
  document.getElementById('pDetailsAr').value = proj.detailsAr;

  editingProjectId = id;
  document.getElementById('projSubmitBtn').textContent = "Update Project";
  document.getElementById('projCancelBtn').classList.remove('hidden');
}

function cancelEditProject() {
  editingProjectId = null;
  document.getElementById('pTitleEn').value = '';
  document.getElementById('pTitleAr').value = '';
  removeProjectImage();
  document.getElementById('pFileLink').value = '';
  document.getElementById('pDetailsEn').value = '';
  document.getElementById('pDetailsAr').value = '';
  document.getElementById('projSubmitBtn').textContent = "Add Project";
  document.getElementById('projCancelBtn').classList.add('hidden');
}

async function addOrUpdateProject() {
  const titleAr = document.getElementById('pTitleAr').value;
  const titleEn = document.getElementById('pTitleEn').value || titleAr;
  const fileUrl = document.getElementById('pFileLink').value;
  const detailsAr = document.getElementById('pDetailsAr').value;
  const detailsEn = document.getElementById('pDetailsEn').value || detailsAr;

  if (!titleAr) {
    alert("Please enter the Arabic title.");
    return;
  }

  let imageUrl = "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80";
  
  if (pTempImageBase64) {
    imageUrl = pTempImageBase64;
  } else if (editingProjectId && !isImageRemoved) {
    const oldProj = projectsData.find(p => p.id == editingProjectId);
    if (oldProj && oldProj.image) imageUrl = oldProj.image;
  } else if (isImageRemoved) {
    imageUrl = "";
  }

  const id = editingProjectId || Date.now().toString();
  const projData = { id, titleEn, titleAr, image: imageUrl, fileUrl, detailsEn, detailsAr };
  
  try {
    await db.collection('projects').doc(id).set(projData);
    
    if (editingProjectId) {
      const idx = projectsData.findIndex(p => p.id == id);
      if(idx !== -1) projectsData[idx] = projData;
    } else {
      projectsData.push(projData);
    }
    
    cancelEditProject();
    renderProjects();
    alert("Project saved successfully!");
  } catch(e) {
    console.error(e);
    alert("حدث خطأ أثناء حفظ المشروع.");
  }
}

async function deleteProject(id) {
  if(confirm("Are you sure you want to delete this project?")) {
    try {
      await db.collection('projects').doc(id).delete();
      projectsData = projectsData.filter(p => p.id != id);
      renderProjects();
    } catch(e) { 
      console.error(e);
      alert("حدث خطأ! يرجى التحقق من صلاحيات قاعدة البيانات (Firebase Rules).\n\nالخطأ: " + e.message);
    }
  }
}
