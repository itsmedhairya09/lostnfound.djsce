(() => {
  const STORAGE_POSTS_KEY = "svkm_lnf_posts_v3";
  const STORAGE_USER_KEY = "svkm_lnf_user_v1";
  const STORAGE_THEME_KEY = "svkm_lnf_theme_v1";
  const STORAGE_DEVICE_KEY = "svkm_lnf_device_id_v1";

  function getDeviceOwnerId() {
    let id = localStorage.getItem(STORAGE_DEVICE_KEY);
    if (!id) {
      id = `device-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      localStorage.setItem(STORAGE_DEVICE_KEY, id);
    }
    return id;
  }

  function getActiveOwnerId() {
    return currentUser?.id || getDeviceOwnerId();
  }

  function isPostOwner(post) {
    if (!post) return false;
    return post.posterId === getActiveOwnerId() || post.posterId === getDeviceOwnerId();
  }

  // Helper: generate crisp offline SVG thumbnails for initial campus demo posts
  function makeSvgCard(bg1, bg2, emoji, label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bg1}"/>
          <stop offset="100%" stop-color="${bg2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <circle cx="400" cy="260" r="125" fill="rgba(255,255,255,0.16)"/>
      <text x="400" y="295" text-anchor="middle" font-size="120">${emoji}</text>
      <text x="400" y="455" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="30" opacity="0.92">${label}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function makeAvatarSvg(initials, color) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 120 120">
      <rect width="120" height="120" rx="60" fill="${color}"/>
      <text x="60" y="72" text-anchor="middle" fill="#ffffff" font-family="Inter, Arial, sans-serif" font-weight="700" font-size="44">${initials}</text>
    </svg>`;
    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  const SEED_POSTS = [
    {
      id: "seed-1",
      title: "White AirPods Pro (2nd Gen) Case",
      category: "Electronics",
      location: "DJSCE Canteen — Table near juice counter",
      description: "Found a white AirPods Pro charging case with a tiny blue lightning sticker on the back. Left it with the canteen supervisor.",
      contactType: "whatsapp",
      contact: "+91 98204 11223",
      image: makeSvgCard("#1e3a8a", "#0ea5e9", "🎧", "AirPods Pro Case"),
      posterName: "Riya Shah",
      posterCollege: "DJSCE",
      posterAvatar: makeAvatarSvg("RS", "#2563eb"),
      posterId: "seed-user-1",
      recovered: false,
      createdAt: Date.now() - 1000 * 60 * 42
    },
    {
      id: "seed-2",
      title: "SVKM Student ID Card — B.Tech IT",
      category: "ID & Cards",
      location: "DJSCE Library — 3rd Floor Reading Room",
      description: "Found on desk #14 near the window. Has a navy blue SVKM lanyard attached.",
      contactType: "instagram",
      contact: "@kabir.djsce",
      image: makeSvgCard("#0f2942", "#334155", "🪪", "SVKM Student ID"),
      posterName: "Kabir Patel",
      posterCollege: "DJSCE",
      posterAvatar: makeAvatarSvg("KP", "#0f766e"),
      posterId: "seed-user-2",
      recovered: false,
      createdAt: Date.now() - 1000 * 60 * 165
    },
    {
      id: "seed-3",
      title: "Casio fx-991EX Scientific Calculator",
      category: "Electronics",
      location: "DJSCE 4th Floor Lab 402",
      description: "Black Casio ClassWiz calculator left on the second bench after the afternoon practical.",
      contactType: "email",
      contact: "ananya.desai@svkm.edu",
      image: makeSvgCard("#312e81", "#6366f1", "🧮", "Casio fx-991EX"),
      posterName: "Ananya Desai",
      posterCollege: "DJSCE",
      posterAvatar: makeAvatarSvg("AD", "#7c3aed"),
      posterId: "seed-user-3",
      recovered: true,
      createdAt: Date.now() - 1000 * 60 * 60 * 18
    },
    {
      id: "seed-4",
      title: "Bike Keys with Red Puma Keychain",
      category: "Keys",
      location: "DJSCE Main Gate Parking",
      description: "Set of 2 keys (looks like a two-wheeler key + small locker key) with a red fabric keychain.",
      contactType: "phone",
      contact: "+91 97691 33445",
      image: makeSvgCard("#7c2d12", "#ea580c", "🔑", "Keys + Red Keychain"),
      posterName: "Devansh Joshi",
      posterCollege: "DJSCE",
      posterAvatar: makeAvatarSvg("DJ", "#ea580c"),
      posterId: "seed-user-4",
      recovered: false,
      createdAt: Date.now() - 1000 * 60 * 60 * 26
    },
    {
      id: "seed-5",
      title: "Spiral Data Structures Notebook",
      category: "Books & Notes",
      location: "DJSCE Ground Floor — Bench near Xerox Shop",
      description: "Blue Classmate spiral notebook with handwritten DSA notes and a black Pilot pen tucked inside.",
      contactType: "whatsapp",
      contact: "+91 99302 88776",
      image: makeSvgCard("#065f46", "#10b981", "📓", "DSA Spiral Notebook"),
      posterName: "Meera Kulkarni",
      posterCollege: "DJSCE",
      posterAvatar: makeAvatarSvg("MK", "#059669"),
      posterId: "seed-user-5",
      recovered: true,
      createdAt: Date.now() - 1000 * 60 * 60 * 48
    }
  ];

  // State
  let posts = loadPosts();
  let currentUser = loadUser();
  let activeStatus = "all";
  let activeCategory = "All";
  let searchQuery = "";
  let selectedPostImageData = "";
  let selectedAvatarData = "";
  let openDetailPostId = null;
  let activeCameraStream = null;

  // DOM Elements
  const feedGrid = document.getElementById("feedGrid");
  const emptyState = document.getElementById("emptyState");
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const searchStatusBar = document.getElementById("searchStatusBar");
  const searchStatusText = document.getElementById("searchStatusText");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const emptyResetBtn = document.getElementById("emptyResetBtn");

  const statActive = document.getElementById("statActive");
  const statRecovered = document.getElementById("statRecovered");
  const statTotal = document.getElementById("statTotal");

  // Modals
  const postModal = document.getElementById("postModal");
  const detailModal = document.getElementById("detailModal");
  const accountModal = document.getElementById("accountModal");

  // Post Form
  const postForm = document.getElementById("postForm");
  const openCameraBtn = document.getElementById("openCameraBtn");
  const cameraInput = document.getElementById("cameraInput");
  const libraryInput = document.getElementById("libraryInput");
  const liveCameraWrap = document.getElementById("liveCameraWrap");
  const cameraVideo = document.getElementById("cameraVideo");
  const capturePhotoBtn = document.getElementById("capturePhotoBtn");
  const closeCameraBtn = document.getElementById("closeCameraBtn");
  const photoActionsRow = document.getElementById("photoActionsRow");
  const postPhotoPreview = document.getElementById("postPhotoPreview");
  const photoPlaceholder = document.getElementById("photoPlaceholder");
  const itemTitle = document.getElementById("itemTitle");
  const itemCategory = document.getElementById("itemCategory");
  const itemLocation = document.getElementById("itemLocation");
  const itemDescription = document.getElementById("itemDescription");
  const itemContactType = document.getElementById("itemContactType");
  const itemContact = document.getElementById("itemContact");

  // Detail Modal Elements
  const detailImg = document.getElementById("detailImg");
  const detailStatusBadge = document.getElementById("detailStatusBadge");
  const detailPosterAvatar = document.getElementById("detailPosterAvatar");
  const detailPosterName = document.getElementById("detailPosterName");
  const detailPosterMeta = document.getElementById("detailPosterMeta");
  const detailCategory = document.getElementById("detailCategory");
  const detailTitle = document.getElementById("detailTitle");
  const detailDesc = document.getElementById("detailDesc");
  const detailLocation = document.getElementById("detailLocation");
  const detailContactIcon = document.getElementById("detailContactIcon");
  const detailContact = document.getElementById("detailContact");
  const copyContactBtn = document.getElementById("copyContactBtn");
  const toggleRecoveredBtn = document.getElementById("toggleRecoveredBtn");
  const deletePostBtn = document.getElementById("deletePostBtn");

  // Account Elements
  const accountBtn = document.getElementById("accountBtn");
  const navAvatarImg = document.getElementById("navAvatarImg");
  const navAvatarFallback = document.getElementById("navAvatarFallback");
  const navAccountName = document.getElementById("navAccountName");
  const accountForm = document.getElementById("accountForm");
  const avatarLibraryInput = document.getElementById("avatarLibraryInput");
  const profileAvatarPreview = document.getElementById("profileAvatarPreview");
  const profileAvatarFallback = document.getElementById("profileAvatarFallback");
  const profileName = document.getElementById("profileName");
  const profileContactType = document.getElementById("profileContactType");
  const profileContact = document.getElementById("profileContact");
  const signOutBtn = document.getElementById("signOutBtn");

  // Theme
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const sunIcon = themeToggleBtn.querySelector(".sun-icon");
  const moonIcon = themeToggleBtn.querySelector(".moon-icon");
  const toastEl = document.getElementById("toast");

  // Storage helpers
  function loadPosts() {
    try {
      const raw = localStorage.getItem(STORAGE_POSTS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(SEED_POSTS));
    return [...SEED_POSTS];
  }

  function savePosts() {
    try {
      localStorage.setItem(STORAGE_POSTS_KEY, JSON.stringify(posts));
    } catch (_) {
      showToast("Storage full — try removing older posts or using a smaller photo.");
    }
  }

  function loadUser() {
    try {
      const raw = localStorage.getItem(STORAGE_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function saveUser(user) {
    currentUser = user;
    if (user) {
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_USER_KEY);
    }
    renderAccountUI();
  }

  // Image resize/compression helper for localStorage efficiency
  function resizeImageToDataUrl(file, maxDim = 900, quality = 0.8) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read file"));
      reader.onload = (e) => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image"));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getInitials(name) {
    if (!name) return "?";
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join("");
  }

  function timeAgo(ts) {
    const diffSec = Math.max(1, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return "Just now";
    const mins = Math.floor(diffSec / 60);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toastEl.classList.add("hidden");
    }, 3000);
  }

  // Theme management
  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME_KEY) || "light";
    applyTheme(saved);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(STORAGE_THEME_KEY, theme);
    if (theme === "dark") {
      sunIcon.classList.add("hidden");
      moonIcon.classList.remove("hidden");
    } else {
      sunIcon.classList.remove("hidden");
      moonIcon.classList.add("hidden");
    }
  }

  themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  // Render Account UI
  function renderAccountUI() {
    if (currentUser) {
      navAccountName.textContent = currentUser.name.split(" ")[0];
      if (currentUser.avatar) {
        navAvatarImg.src = currentUser.avatar;
        navAvatarImg.classList.remove("hidden");
        navAvatarFallback.classList.add("hidden");
      } else {
        navAvatarImg.classList.add("hidden");
        navAvatarFallback.textContent = getInitials(currentUser.name);
        navAvatarFallback.classList.remove("hidden");
      }
      signOutBtn.classList.remove("hidden");
    } else {
      navAccountName.textContent = "Sign In";
      navAvatarImg.classList.add("hidden");
      navAvatarFallback.textContent = "?";
      navAvatarFallback.classList.remove("hidden");
      signOutBtn.classList.add("hidden");
    }
  }

  function getContactIconSvg(type) {
    switch (type) {
      case "instagram":
        return `<svg viewBox="0 0 24 24" fill="none" aria-label="Instagram"><defs><linearGradient id="igG" x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#F58529"/><stop offset="0.5" stop-color="#DD2A7B"/><stop offset="1" stop-color="#8134AF"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#igG)"/><circle cx="12" cy="12" r="4.2" stroke="#fff" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="#fff"/></svg>`;
      case "whatsapp":
        return `<svg viewBox="0 0 24 24" fill="none" aria-label="WhatsApp"><circle cx="12" cy="12" r="10" fill="#25D366"/><path d="M16.6 14.3c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1-.9-.4-1.7-1.1-2.3-2-.2-.3 0-.4.1-.6.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.1 0-.3 0-.4 0-.1-.5-1.3-.7-1.8-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.6.6-.9 1.3-.9 2.1.1 1 .5 1.9 1.1 2.7 1.3 1.7 2.9 2.8 4.9 3.3.5.1 1.1.2 1.6.1.6-.1 1.2-.4 1.6-.9.2-.4.3-.9.2-1.3-.1-.1-.2-.2-.4-.3z" fill="#fff"/></svg>`;
      case "email":
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" aria-label="Email"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`;
      case "phone":
      default:
        return `<svg viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2" aria-label="Phone"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`;
    }
  }

  function getContactHref(type, value) {
    const clean = String(value || "").trim();
    if (!clean) return "#";
    if (type === "instagram") {
      const handle = clean.replace(/^@/, "").split(/\s+/)[0];
      return `https://instagram.com/${encodeURIComponent(handle)}`;
    }
    if (type === "whatsapp") {
      const digits = clean.replace(/\D/g, "");
      const num = digits.length === 10 ? `91${digits}` : digits;
      return num ? `https://wa.me/${num}` : "#";
    }
    if (type === "email") {
      return `mailto:${clean}`;
    }
    const digits = clean.replace(/[^\d+]/g, "");
    return digits ? `tel:${digits}` : "#";
  }

  function getContactLabel(type) {
    if (type === "instagram") return "Instagram";
    if (type === "whatsapp") return "WhatsApp";
    if (type === "email") return "Email";
    return "Phone";
  }

  function openAccountModal() {
    if (currentUser) {
      profileName.value = currentUser.name || "";
      profileContactType.value = currentUser.contactType || "whatsapp";
      profileContact.value = currentUser.contact || "";
      selectedAvatarData = currentUser.avatar || "";
      if (selectedAvatarData) {
        profileAvatarPreview.src = selectedAvatarData;
        profileAvatarPreview.classList.remove("hidden");
        profileAvatarFallback.classList.add("hidden");
      } else {
        profileAvatarPreview.classList.add("hidden");
        profileAvatarFallback.textContent = getInitials(currentUser.name);
        profileAvatarFallback.classList.remove("hidden");
      }
    } else {
      accountForm.reset();
      profileContactType.value = "whatsapp";
      selectedAvatarData = "";
      profileAvatarPreview.classList.add("hidden");
      profileAvatarFallback.textContent = "SV";
      profileAvatarFallback.classList.remove("hidden");
    }
    accountModal.classList.remove("hidden");
  }

  accountBtn.addEventListener("click", openAccountModal);

  avatarLibraryInput.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      selectedAvatarData = await resizeImageToDataUrl(file, 320, 0.8);
      profileAvatarPreview.src = selectedAvatarData;
      profileAvatarPreview.classList.remove("hidden");
      profileAvatarFallback.classList.add("hidden");
    } catch (_) {
      showToast("Could not load that image. Please try another.");
    }
  });

  accountForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = profileName.value.trim();
    if (!name) return;
    const user = {
      id: currentUser?.id || `user-${Date.now()}`,
      name,
      college: "DJSCE",
      contactType: profileContactType.value,
      contact: profileContact.value.trim(),
      avatar: selectedAvatarData || ""
    };
    saveUser(user);
    accountModal.classList.add("hidden");
    showToast(`Signed in as ${user.name}`);
  });

  signOutBtn.addEventListener("click", () => {
    saveUser(null);
    accountModal.classList.add("hidden");
    showToast("Signed out");
  });

  // Render Stats & Feed
  function updateStats() {
    const recoveredCount = posts.filter((p) => p.recovered).length;
    const activeCount = posts.length - recoveredCount;
    statActive.textContent = activeCount;
    statRecovered.textContent = recoveredCount;
    statTotal.textContent = posts.length;
  }

  function getFilteredPosts() {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((post) => {
      if (activeStatus === "lost" && post.recovered) return false;
      if (activeStatus === "recovered" && !post.recovered) return false;
      if (activeCategory !== "All" && post.category !== activeCategory) return false;
      if (q) {
        const haystack = [
          post.title,
          post.description,
          post.location,
          post.category,
          post.posterName,
          post.posterCollege,
          post.contact
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      }
      return true;
    });
  }

  function renderFeed() {
    updateStats();
    const filtered = getFilteredPosts();

    if (searchQuery.trim() || activeStatus !== "all" || activeCategory !== "All") {
      searchStatusBar.classList.remove("hidden");
      searchStatusText.textContent = `Showing ${filtered.length} of ${posts.length} posts`;
    } else {
      searchStatusBar.classList.add("hidden");
    }

    feedGrid.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    filtered.forEach((post) => {
      const card = document.createElement("article");
      card.className = `post-card ${post.recovered ? "is-recovered" : ""}`;
      card.setAttribute("tabindex", "0");

      const avatarSrc = post.posterAvatar || makeAvatarSvg(getInitials(post.posterName), "#1d4ed8");

      card.innerHTML = `
        <div class="post-header">
          <div class="poster-info">
            <img class="poster-avatar" src="${avatarSrc}" alt="${escapeHtml(post.posterName)}" />
            <div>
              <div class="poster-name">${escapeHtml(post.posterName)}</div>
              <div class="poster-meta">${timeAgo(post.createdAt)} · ${escapeHtml(shortCollege(post.posterCollege))}</div>
            </div>
          </div>
          <span class="status-badge ${post.recovered ? "recovered" : "lost"}">
            ${post.recovered ? "✓ Recovered" : "● Still Lost"}
          </span>
        </div>

        <div class="post-media">
          <img src="${post.image}" alt="${escapeHtml(post.title)}" loading="lazy" />
          ${
            post.recovered
              ? `<div class="post-recovered-overlay"><span class="post-recovered-stamp">RECOVERED</span></div>`
              : ""
          }
        </div>

        <div class="post-body">
          <div class="post-title-row">
            <h3 class="post-title">${escapeHtml(post.title)}</h3>
            <span class="category-tag">${escapeHtml(post.category)}</span>
          </div>
          <p class="post-desc">${escapeHtml(post.description)}</p>

          <div class="post-boxes">
            <div class="mini-box" title="Location found">
              <span>📍</span>
              <strong>${escapeHtml(post.location)}</strong>
            </div>
            <div class="mini-box" title="${getContactLabel(post.contactType)}">
              <span class="contact-icon-badge">${getContactIconSvg(post.contactType)}</span>
              <strong>${escapeHtml(post.contact)}</strong>
            </div>
          </div>
        </div>

        <div class="post-card-footer">
          ${
            isPostOwner(post)
              ? `<button type="button" class="card-recover-btn ${post.recovered ? "recovered" : ""}">
                  ${post.recovered ? "✅ Item Recovered (Click to Undo)" : "Mark as Recovered"}
                </button>`
              : `<div class="card-footer-note">${
                  post.recovered ? "✅ Recovered &amp; returned" : "Tap to view details &amp; contact finder"
                }</div>`
          }
        </div>
      `;

      card.addEventListener("click", (e) => {
        if (e.target.closest(".card-recover-btn")) {
          e.stopPropagation();
          togglePostRecovered(post.id);
          return;
        }
        openDetailModal(post.id);
      });

      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openDetailModal(post.id);
        }
      });

      feedGrid.appendChild(card);
    });
  }

  function shortCollege() {
    return "DJSCE";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Toggle Recovered (owner only)
  function togglePostRecovered(postId) {
    const idx = posts.findIndex((p) => p.id === postId);
    if (idx === -1) return;
    if (!isPostOwner(posts[idx])) {
      showToast("Only the person who posted this item can mark it recovered.");
      return;
    }
    posts[idx].recovered = !posts[idx].recovered;
    savePosts();
    renderFeed();
    if (openDetailPostId === postId) {
      openDetailModal(postId);
    }
    showToast(posts[idx].recovered ? "Marked as Recovered! Great news 🎉" : "Marked as Still Lost");
  }

  // Detail Modal
  function openDetailModal(postId) {
    const post = posts.find((p) => p.id === postId);
    if (!post) return;
    openDetailPostId = postId;

    detailImg.src = post.image;
    detailImg.alt = post.title;
    detailStatusBadge.className = `status-badge ${post.recovered ? "recovered" : "lost"}`;
    detailStatusBadge.textContent = post.recovered ? "✓ Recovered" : "● Still Lost";

    detailPosterAvatar.src = post.posterAvatar || makeAvatarSvg(getInitials(post.posterName), "#1d4ed8");
    detailPosterName.textContent = post.posterName;
    detailPosterMeta.textContent = `${post.posterCollege || "SVKM"} · ${timeAgo(post.createdAt)}`;
    detailCategory.textContent = post.category;
    detailTitle.textContent = post.title;
    detailDesc.textContent = post.description;
    detailLocation.textContent = post.location;
    detailContactIcon.innerHTML = getContactIconSvg(post.contactType);
    detailContact.textContent = post.contact;
    detailContact.href = getContactHref(post.contactType, post.contact);

    const canManage = isPostOwner(post);
    if (canManage) {
      toggleRecoveredBtn.classList.remove("hidden");
      toggleRecoveredBtn.textContent = post.recovered ? "↩️ Mark as Still Lost" : "✅ Mark as Recovered";
      toggleRecoveredBtn.className = post.recovered ? "btn btn-secondary btn-full" : "btn btn-success btn-full";
      deletePostBtn.classList.remove("hidden");
      document.getElementById("ownerOnlyNote")?.remove();
    } else {
      toggleRecoveredBtn.classList.add("hidden");
      deletePostBtn.classList.add("hidden");
      if (!document.getElementById("ownerOnlyNote")) {
        const note = document.createElement("p");
        note.id = "ownerOnlyNote";
        note.className = "owner-only-note";
        note.textContent = "Only the person who posted this item can mark it as recovered.";
        toggleRecoveredBtn.parentElement.prepend(note);
      }
    }

    detailModal.classList.remove("hidden");
  }

  toggleRecoveredBtn.addEventListener("click", () => {
    if (openDetailPostId) togglePostRecovered(openDetailPostId);
  });

  copyContactBtn.addEventListener("click", async () => {
    const text = detailContact.textContent;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Contact info copied!");
    } catch (_) {
      showToast(`Contact: ${text}`);
    }
  });

  deletePostBtn.addEventListener("click", () => {
    if (!openDetailPostId) return;
    posts = posts.filter((p) => p.id !== openDetailPostId);
    savePosts();
    detailModal.classList.add("hidden");
    openDetailPostId = null;
    renderFeed();
    showToast("Post deleted");
  });

  // Camera & Post Modal
  function stopCameraStream() {
    if (activeCameraStream) {
      activeCameraStream.getTracks().forEach((t) => t.stop());
      activeCameraStream = null;
    }
    cameraVideo.srcObject = null;
    liveCameraWrap.classList.add("hidden");
    photoActionsRow.classList.remove("hidden");
  }

  function openPostModal() {
    stopCameraStream();
    postForm.reset();
    selectedPostImageData = "";
    postPhotoPreview.classList.add("hidden");
    photoPlaceholder.classList.remove("hidden");
    if (currentUser?.contactType) {
      itemContactType.value = currentUser.contactType;
    }
    if (currentUser?.contact) {
      itemContact.value = currentUser.contact;
    }
    postModal.classList.remove("hidden");
  }

  document.getElementById("openPostModalBtn").addEventListener("click", openPostModal);
  document.getElementById("mobileFabBtn").addEventListener("click", openPostModal);

  openCameraBtn.addEventListener("click", async () => {
    if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
      try {
        activeCameraStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false
        });
        cameraVideo.srcObject = activeCameraStream;
        liveCameraWrap.classList.remove("hidden");
        photoPlaceholder.classList.add("hidden");
        postPhotoPreview.classList.add("hidden");
        photoActionsRow.classList.add("hidden");
        return;
      } catch (_) {
        // Fallback to native file/camera input if permission denied or unavailable
      }
    }
    cameraInput.click();
  });

  capturePhotoBtn.addEventListener("click", () => {
    if (!cameraVideo.videoWidth) return;
    const maxDim = 900;
    let w = cameraVideo.videoWidth;
    let h = cameraVideo.videoHeight;
    if (w > maxDim || h > maxDim) {
      if (w > h) {
        h = Math.round((h * maxDim) / w);
        w = maxDim;
      } else {
        w = Math.round((w * maxDim) / h);
        h = maxDim;
      }
    }
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(cameraVideo, 0, 0, w, h);
    selectedPostImageData = canvas.toDataURL("image/jpeg", 0.82);
    stopCameraStream();
    postPhotoPreview.src = selectedPostImageData;
    postPhotoPreview.classList.remove("hidden");
    photoPlaceholder.classList.add("hidden");
  });

  closeCameraBtn.addEventListener("click", () => {
    stopCameraStream();
    if (!selectedPostImageData) {
      photoPlaceholder.classList.remove("hidden");
    } else {
      postPhotoPreview.classList.remove("hidden");
    }
  });

  async function handlePostPhotoFile(file) {
    if (!file) return;
    try {
      selectedPostImageData = await resizeImageToDataUrl(file, 900, 0.8);
      postPhotoPreview.src = selectedPostImageData;
      postPhotoPreview.classList.remove("hidden");
      photoPlaceholder.classList.add("hidden");
    } catch (_) {
      showToast("Could not process image. Please try another photo.");
    }
  }

  cameraInput.addEventListener("change", (e) => handlePostPhotoFile(e.target.files?.[0]));
  libraryInput.addEventListener("change", (e) => handlePostPhotoFile(e.target.files?.[0]));

  document.getElementById("locationQuickChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".mini-chip");
    if (!chip) return;
    itemLocation.value = chip.dataset.loc;
    itemLocation.focus();
  });

  postForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!selectedPostImageData) {
      showToast("Please click or upload a photo of the item first!");
      return;
    }

    const posterName = currentUser?.name || "DJSCE Student";
    const posterCollege = "DJSCE";
    const posterAvatar = currentUser?.avatar || makeAvatarSvg(getInitials(posterName), "#1d4ed8");
    const posterId = getActiveOwnerId();

    const newPost = {
      id: `post-${Date.now()}`,
      title: itemTitle.value.trim(),
      category: itemCategory.value,
      location: itemLocation.value.trim(),
      description: itemDescription.value.trim(),
      contactType: itemContactType.value,
      contact: itemContact.value.trim(),
      image: selectedPostImageData,
      posterName,
      posterCollege,
      posterAvatar,
      posterId,
      recovered: false,
      createdAt: Date.now()
    };

    posts.unshift(newPost);
    savePosts();
    stopCameraStream();
    postModal.classList.add("hidden");
    resetAllFilters();
    showToast("Item posted to LOST&FOUND.DJSCE!");
  });

  // Search & Filters
  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    clearSearchBtn.classList.toggle("hidden", !searchQuery);
    renderFeed();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    renderFeed();
  });

  document.querySelector(".status-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest(".status-tab");
    if (!tab) return;
    document.querySelectorAll(".status-tab").forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    activeStatus = tab.dataset.status;
    renderFeed();
  });

  document.getElementById("categoryChips").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    document.querySelectorAll("#categoryChips .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    activeCategory = chip.dataset.category;
    renderFeed();
  });

  function resetAllFilters() {
    searchInput.value = "";
    searchQuery = "";
    clearSearchBtn.classList.add("hidden");
    activeStatus = "all";
    activeCategory = "All";
    document.querySelectorAll(".status-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.status === "all");
    });
    document.querySelectorAll("#categoryChips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.category === "All");
    });
    renderFeed();
  }

  resetFiltersBtn.addEventListener("click", resetAllFilters);
  emptyResetBtn.addEventListener("click", resetAllFilters);
  document.getElementById("brandHomeBtn").addEventListener("click", (e) => {
    e.preventDefault();
    resetAllFilters();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Modal Close Handlers
  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-close");
      if (id === "postModal") stopCameraStream();
      document.getElementById(id)?.classList.add("hidden");
    });
  });

  [postModal, detailModal, accountModal].forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        if (modal === postModal) stopCameraStream();
        modal.classList.add("hidden");
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      stopCameraStream();
      [postModal, detailModal, accountModal].forEach((m) => m.classList.add("hidden"));
    }
  });

  // Init
  initTheme();
  renderAccountUI();
  renderFeed();
})();
