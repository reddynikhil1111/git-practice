// ---------- Data ----------
// Placeholder images: replace poster/background with your own image URLs any time.
const img = (seed, w, h) => `https://picsum.photos/seed/${seed}/${w}/${h}`;
const TRAILER = "https://www.w3schools.com/html/mov_bbb.mp4"; // demo clip

// [title, type, genres, rating, year, description]
const movies = [
  ["Interstellar", "movie", "Sci-Fi, Drama", 8.7, 2014, "Explorers travel through a wormhole to find humanity a new home."],
  ["Inception", "movie", "Sci-Fi, Action", 8.8, 2010, "A thief who steals secrets from dreams is asked to plant an idea instead."],
  ["The Dark Knight", "movie", "Action, Crime", 9.0, 2008, "Batman faces the Joker, a criminal who wants Gotham in chaos."],
  ["Stranger Things", "tv", "Sci-Fi, Horror", 8.7, 2016, "Kids in a small town uncover experiments and another dimension."],
  ["Wednesday", "tv", "Comedy, Mystery", 8.0, 2022, "Wednesday Addams investigates strange events at her new school."],
  ["Extraction", "movie", "Action, Thriller", 6.8, 2020, "A mercenary takes on a dangerous rescue mission in Dhaka."],
  ["The Adam Project", "movie", "Sci-Fi, Comedy", 6.7, 2022, "A time-travelling pilot teams up with his 12-year-old self."],
  ["Jumanji: Welcome to the Jungle", "movie", "Comedy, Action", 6.9, 2017, "Four students get pulled into a video game and must play to escape."],
  ["Brooklyn Nine-Nine", "tv", "Comedy, Crime", 8.4, 2013, "A talented but childish detective gets a very serious new captain."],
  ["Dark", "tv", "Sci-Fi, Mystery", 8.7, 2017, "A missing child exposes a time puzzle linking four families."],
  ["3 Idiots", "movie", "Comedy, Drama", 8.4, 2009, "Two friends search for the classmate who changed how they saw college."],
  ["Mad Max: Fury Road", "movie", "Action, Sci-Fi", 8.1, 2015, "A desert chase to escape a tyrant who rules by controlling water."]
].map(([title, type, genre, rating, year, description], i) => {
  const seed = title.replace(/\W/g, "");
  return { id: i + 1, title, type, genre, rating, year, description,
           poster: img(seed, 400, 600), background: img(seed, 1280, 720) };
});

const has = (m, g) => m.genre.includes(g);
const categories = {
  "Trending Now": list => [...list].sort((a, b) => b.year - a.year).slice(0, 8),
  "Popular on NikFlix": list => list.filter(m => m.id % 2 === 1 || m.rating > 8.5),
  "Action Movies": list => list.filter(m => (view === "tv" || m.type === "movie") && has(m, "Action")),
  "Comedy Movies": list => list.filter(m => (view === "tv" || m.type === "movie") && has(m, "Comedy")),
  "Sci-Fi Movies": list => list.filter(m => (view === "tv" || m.type === "movie") && has(m, "Sci-Fi")),
  "Top Rated": list => list.filter(m => m.rating >= 8).sort((a, b) => b.rating - a.rating)
};

// ---------- State ----------
const $ = sel => document.querySelector(sel);
let view = "home", genre = "All", query = "";
let myList = [];
try { myList = JSON.parse(localStorage.getItem("myList")) || []; } catch (e) {}

// ---------- Rendering ----------
// Builds the HTML for one movie card
function card(m) {
  const saved = myList.includes(m.id);
  return `<article class="card" data-id="${m.id}" data-action="info" tabindex="0">
    <img src="${m.poster}" alt="${m.title} poster" loading="lazy">
    <div class="caption"><strong>${m.title}</strong>⭐ ${m.rating} &nbsp; ${m.year}
      <div class="extra">${m.genre}<br>
        <button data-action="play" aria-label="Play">▶</button>
        <button data-action="toggle" aria-label="${saved ? "Remove from" : "Add to"} My List">${saved ? "✓" : "+"}</button>
      </div>
    </div></article>`;
}

// Draws rows on browse pages, or a grid for search, genre filter and My List
function render() {
  let list = movies.filter(m =>
    (view !== "tv" && view !== "movie" || m.type === view) &&
    (view !== "list" || myList.includes(m.id)) &&
    (genre === "All" || has(m, genre)) &&
    `${m.title} ${m.genre}`.toLowerCase().includes(query));

  const filtering = query || genre !== "All" || view === "list";
  $("#hero").hidden = Boolean(filtering);
  $("#hero").style.display = filtering ? "none" : "";
  $("main").style.paddingTop = filtering ? "110px" : "0";

  $("#chips").innerHTML = ["All", "Action", "Comedy", "Sci-Fi", "Drama"]
    .map(g => `<button class="${g === genre ? "active" : ""}" data-genre="${g}">${g}</button>`).join("");

  let html = "";
  if (filtering && list.length) {
    html = `<h2>${view === "list" ? "My List" : "Results"}</h2><div class="grid">${list.map(card).join("")}</div>`;
  } else if (!filtering) {
    for (const [name, pick] of Object.entries(categories)) {
      const items = pick(list);
      if (!items.length) continue; // skip empty rows
      // On the TV page, call the rows "Shows"
      const label = view === "tv" ? name.replace("Movies", "Shows") : name;
      html += row(label, items);
    }
    if (view === "tv") html = row("All TV Shows", list) + html;
  } else {
    html = `<p class="empty">${view === "list" && !myList.length
      ? "Your list is empty. Press + on any title to save it."
      : "No titles match. Try another name or choose All."}</p>`;
  }
  $("#content").innerHTML = html;
}

// One horizontally scrolling category
function row(name, items) {
  return `<h2>${name}</h2><div class="row-wrap">
    <button class="arrow left" data-scroll="-1" aria-label="Scroll left">‹</button>
    <div class="row">${items.map(card).join("")}</div>
    <button class="arrow right" data-scroll="1" aria-label="Scroll right">›</button></div>`;
}

// Picks the featured title shown in the banner
function setHero(m) {
  $("#hero").style.backgroundImage =
    `linear-gradient(0deg, #141414, transparent 45%), linear-gradient(90deg, #000d, transparent), url("${m.background}")`;
  $("#heroTitle").textContent = m.title;
  $("#heroMeta").textContent = `${m.genre} | ${m.year} | ⭐ ${m.rating}`;
  $("#heroDesc").textContent = m.description;
  $("#heroPlay").dataset.id = $("#heroInfo").dataset.id = m.id;
}

// ---------- Actions ----------
// Opens the modal. With play = true it shows the demo video.
function openModal(id, play) {
  const m = movies.find(x => x.id === id);
  const saved = myList.includes(id);
  $("#modalBody").innerHTML = `
    ${play ? `<video src="${TRAILER}" controls autoplay playsinline></video>`
           : `<img class="banner" src="${m.background}" alt="">`}
    <div class="details" data-id="${m.id}">
      <h2 style="padding:0">${m.title}</h2>
      <p>⭐ ${m.rating} | ${m.year} | ${m.genre}</p>
      <p>${m.description}</p>
      ${play ? "" : `<button class="btn red" data-action="play">▶ Play</button>`}
      <button class="btn" data-action="toggle">${saved ? "✓ Remove from My List" : "+ Add to My List"}</button>
    </div>`;
  if (!$("#modal").open) $("#modal").showModal();
}

// Adds or removes a title, saves to localStorage, then redraws
function toggleList(id) {
  myList = myList.includes(id) ? myList.filter(x => x !== id) : [...myList, id];
  try { localStorage.setItem("myList", JSON.stringify(myList)); } catch (e) {}
  render();
}

// ---------- Events ----------
// One listener handles all clicks (event delegation), including cards added later
document.addEventListener("click", e => {
  const t = e.target;
  const nav = t.closest("[data-view]");
  const chip = t.closest("[data-genre]");
  const arrow = t.closest("[data-scroll]");
  const action = t.closest("[data-action]");

  if (nav) {
    e.preventDefault();
    view = nav.dataset.view; genre = "All"; query = ""; $("#search").value = "";
    document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    setHero(movies.find(m => m.title === (view === "tv" ? "Stranger Things" : "Interstellar")));
    render(); scrollTo({ top: 0, behavior: "smooth" });
  } else if (chip) {
    genre = chip.dataset.genre; render();
  } else if (arrow) {
    const r = arrow.parentElement.querySelector(".row");
    r.scrollBy({ left: arrow.dataset.scroll * r.clientWidth * 0.8 });
  } else if (action) {
    if (action.dataset.action === "close") return $("#modal").close();
    const id = Number(t.closest("[data-id]").dataset.id);
    if (action.dataset.action === "toggle") {
      const inModal = $("#modal").contains(action);
      toggleList(id);
      if (inModal) openModal(id, Boolean($("#modal video")));
    } else openModal(id, action.dataset.action === "play");
  }
});

// Enter opens a focused card
document.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.matches(".card")) openModal(Number(e.target.dataset.id));
});
// Live search
$("#search").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); render(); });
// Stop the video when the modal closes (✕ or Esc)
$("#modal").addEventListener("close", () => $("#modalBody").innerHTML = "");
// Darken the navbar after scrolling
addEventListener("scroll", () => $("#navbar").classList.toggle("scrolled", scrollY > 40));

setHero(movies[0]);
render();
