// Switches visibility fields smoothly between Sign In and Registration panels
function switchForm(formType) {
  var loginForm = document.getElementById("login-form");
  var registerForm = document.getElementById("register-form");
  var loginTab = document.getElementById("tab-login");
  var registerTab = document.getElementById("tab-register");

  if (formType === "login") {
      loginForm.classList.remove("hidden-form");
      registerForm.classList.add("hidden-form");
      loginTab.classList.add("active-tab");
      registerTab.classList.remove("active-tab");
    } else {
      loginForm.classList.add("hidden-form");
      registerForm.classList.remove("hidden-form");
      loginTab.classList.remove("active-tab");
      registerTab.classList.add("active-tab");
  }
}

// Stores buyer account files locally right in their active browser memory
function handleRegister(event) {
  event.preventDefault();
    
  var clientName = document.getElementById("register-name").value;
  var clientEmail = document.getElementById("register-email").value;
  var clientPhone = document.getElementById("register-phone").value;
    var clientPassword = document.getElementById("register-password").value;

    var customerProfile = {
        name: clientName,
        email: clientEmail,
        phone: clientPhone,
        password: clientPassword
    };

    localStorage.setItem(clientEmail, JSON.stringify(customerProfile));
    
    alert("Account created successfully! You can now sign in.");
    switchForm("login");
}

// Validates saved login details before allowing standard shop entries
function handleLogin(event) {
  event.preventDefault();

  var enteredEmail = document.getElementById("login-email").value;
  var enteredPassword = document.getElementById("login-password").value;
  var profileFound = localStorage.getItem(enteredEmail);

  if (profileFound) {
      var parsedProfile = JSON.parse(profileFound);
      
      if (parsedProfile.password === enteredPassword) {
          alert("Welcome back, " + parsedProfile.name + "! Access granted.");
          // store active user identity for review voting restriction
          try { localStorage.setItem("userEmail", enteredEmail); } catch (e) {}
          window.location.href = "index.html"; 
      } else {
          alert("Incorrect password combination. Please try again.");
      }
    } else {
      alert("No account found with this email. Please register first.");
  }
}


// ======================================================================
// Review Like/Dislike - One Vote Per User (isolated IIFE)
// ======================================================================
(() => {
  "use strict";

  const userEmail =
    (window.localStorage && localStorage.getItem("userEmail")) ||
    "guest_user";

  const STORAGE_KEY = "mvReviewVotes_v1";

  const clampInt = (n) => {
    const x = parseInt(n, 10);
    return Number.isFinite(x) ? x : 0;
  };

  function loadVotes() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveVotes(v) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  }

  const votes = loadVotes();

  function ensure(reviewId) {
    if (!votes[reviewId]) votes[reviewId] = { likedBy: {}, dislikedBy: {} };
    if (!votes[reviewId].likedBy) votes[reviewId].likedBy = {};
    if (!votes[reviewId].dislikedBy) votes[reviewId].dislikedBy = {};
  }

  function isLiked(reviewId) {
    ensure(reviewId);
    return !!votes[reviewId].likedBy[userEmail];
  }

  function isDisliked(reviewId) {
    ensure(reviewId);
    return !!votes[reviewId].dislikedBy[userEmail];
  }

  function setLiked(reviewId, on) {
    ensure(reviewId);
    if (on) votes[reviewId].likedBy[userEmail] = true;
    else delete votes[reviewId].likedBy[userEmail];
    saveVotes(votes);
  }

  function setDisliked(reviewId, on) {
    ensure(reviewId);
    if (on) votes[reviewId].dislikedBy[userEmail] = true;
    else delete votes[reviewId].dislikedBy[userEmail];
    saveVotes(votes);
  }

  function applyActive(card, reviewId) {
    const likeBtn = card.querySelector(".mv-like");
    const dislikeBtn = card.querySelector(".mv-dislike");

    const likeOn = isLiked(reviewId);
    const dislikeOn = isDisliked(reviewId);

    if (likeBtn) {
      likeBtn.setAttribute("aria-pressed", String(likeOn));
      likeBtn.style.background = likeOn
        ? "rgba(26,115,232,0.12)"
        : "transparent";
      likeBtn.style.border = likeOn ? "1px solid rgba(26,115,232,0.30)" : "0";
      likeBtn.style.borderRadius = likeOn ? "999px" : "0";
      const icon = likeBtn.querySelector(".mv-like-icon");
      if (icon) icon.style.color = likeOn ? "#1a73e8" : "";
    }

    if (dislikeBtn) {
      dislikeBtn.setAttribute("aria-pressed", String(dislikeOn));
      dislikeBtn.style.background = dislikeOn
        ? "rgba(217,48,37,0.12)"
        : "transparent";
      dislikeBtn.style.border = dislikeOn ? "1px solid rgba(217,48,37,0.30)" : "0";
      dislikeBtn.style.borderRadius = dislikeOn ? "999px" : "0";
      const icon = dislikeBtn.querySelector(".mv-dislike-icon");
      if (icon) icon.style.color = dislikeOn ? "#d93025" : "";
    }
  }

  function restyleAllCards() {
    const feed = document.getElementById("mvReviewFeed");
    if (!feed) return;
    feed.querySelectorAll(".mv-review-card").forEach((card) => {
      const likeBtn = card.querySelector(".mv-like");
      const idx = likeBtn ? likeBtn.getAttribute("data-idx") : null;
      if (idx === null || idx === undefined) return;
      applyActive(card, idx);
    });
  }

  function wireOnce() {
    const feed = document.getElementById("mvReviewFeed");
    if (!feed) return;
    if (feed.dataset.mvVotesWired === "1") return;
    feed.dataset.mvVotesWired = "1";

    feed.addEventListener("click", (e) => {
      const likeBtn = e.target.closest ? e.target.closest(".mv-like") : null;
      const dislikeBtn = e.target.closest
        ? e.target.closest(".mv-dislike")
        : null;
      if (!likeBtn && !dislikeBtn) return;

      const btn = likeBtn || dislikeBtn;
      const card = btn.closest(".mv-review-card") || btn.parentElement;
      if (!card) return;

      const reviewId = btn.getAttribute("data-idx");
      if (reviewId === null || reviewId === undefined) return;

      const likeCountEl = card.querySelector(".mv-like-count");
      const dislikeCountEl = card.querySelector(".mv-dislike-count");

      let likeCount = likeCountEl ? clampInt(likeCountEl.textContent) : 0;
      let dislikeCount = dislikeCountEl ? clampInt(dislikeCountEl.textContent) : 0;

      const hasLike = isLiked(reviewId);
      const hasDislike = isDisliked(reviewId);

      if (likeBtn) {
        // click thumbs-up
        if (hasLike) {
          // toggle off like
          setLiked(reviewId, false);
          likeCount = Math.max(0, likeCount - 1);
        } else {
          // switch from dislike -> like (or from no-vote -> like)
          if (hasDislike) {
            setDisliked(reviewId, false);
            dislikeCount = Math.max(0, dislikeCount - 1);
          }
          setLiked(reviewId, true);
          likeCount = likeCount + 1;
        }
      } else if (dislikeBtn) {
        // click thumbs-down
        if (hasDislike) {
          // toggle off dislike
          setDisliked(reviewId, false);
          dislikeCount = Math.max(0, dislikeCount - 1);
        } else {
          // switch from like -> dislike (or from no-vote -> dislike)
          if (hasLike) {
            setLiked(reviewId, false);
            likeCount = Math.max(0, likeCount - 1);
          }
          setDisliked(reviewId, true);
          dislikeCount = dislikeCount + 1;
        }
      }

      if (likeCountEl) likeCountEl.textContent = String(likeCount);
      if (dislikeCountEl) dislikeCountEl.textContent = String(dislikeCount);

      applyActive(card, reviewId);
    });
  }

  wireOnce();
  restyleAllCards();

  const feed = document.getElementById("mvReviewFeed");
  if (feed && window.MutationObserver) {
    const obs = new MutationObserver(() => {
      restyleAllCards();
    });
    obs.observe(feed, { childList: true, subtree: true });
  }
})();





