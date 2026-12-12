const form = document.getElementById("form");
const search = document.getElementById("search");
const result = document.getElementById("result");
const more = document.getElementById("more");

const apiURL = "https://api.lyrics.ovh";
let currentResults;

function textElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function actionButton(label, action) {
  const button = textElement("button", label);
  button.type = "button";
  button.className = "btn";
  button.addEventListener("click", action);
  return button;
}

function httpsURL(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
}

function showError(message) {
  result.replaceChildren(textElement("p", message));
  more.replaceChildren();
}

async function searchSongs(term) {
  try {
    const response = await fetch(apiURL + "/suggest/" + encodeURIComponent(term));
    showData(await response.json());
  } catch {
    showError("Could not load search results. Try again.");
  }
}

function showData(data) {
  currentResults = data;
  more.replaceChildren();
  if (!Array.isArray(data?.data) || data.data.length === 0) {
    result.replaceChildren(textElement("p", "No Results Found."), textElement("p", "Try something different"));
    return;
  }

  const list = document.createElement("ul");
  list.className = "songs";
  for (const song of data.data) {
    const artist = song.artist?.name ?? "";
    const title = song.title ?? "";
    const item = document.createElement("li");
    const cover = httpsURL(song.album?.cover);
    if (cover) {
      const img = document.createElement("img");
      img.src = cover.href;
      img.alt = "";
      item.append(img);
    }
    const label = document.createElement("span");
    label.append(textElement("strong", artist), " - " + title);
    item.append(label, actionButton("Lyrics", () => getLyrics(artist, title)));
    list.append(item);
  }
  result.replaceChildren(list);

  for (const [label, value] of [["Prev", data.prev], ["Next", data.next]]) {
    const url = httpsURL(value);
    if (url?.origin === "https://api.deezer.com" && url.pathname === "/search") {
      more.append(actionButton(label, () => getMoreSongs(url.href)));
    }
  }
}

async function getMoreSongs(url) {
  try {
    const response = await fetch("https://cors-anywhere.herokuapp.com/" + url);
    showData(await response.json());
  } catch {
    showError("Could not load additional songs. Try again.");
  }
}

async function getLyrics(artist, songTitle) {
  try {
    const response = await fetch(apiURL + "/v1/" + encodeURIComponent(artist) + "/" + encodeURIComponent(songTitle));
    const data = await response.json();
    if (data.error || typeof data.lyrics !== "string") {
      showError(typeof data.error === "string" ? data.error : "Lyrics unavailable.");
      return;
    }
    const heading = document.createElement("h2");
    heading.append(textElement("strong", artist), " - " + songTitle);
    const lyrics = textElement("span", data.lyrics);
    lyrics.style.whiteSpace = "pre-line";
    result.replaceChildren(heading, lyrics, document.createElement("br"), document.createElement("br"),
      actionButton("Back", () => showData(currentResults)));
    more.replaceChildren();
  } catch {
    showError("Could not load lyrics. Try again.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const term = search.value.trim();
  if (!term) {
    alert("Please type in a search term");
    return;
  }
  searchSongs(term);
});
