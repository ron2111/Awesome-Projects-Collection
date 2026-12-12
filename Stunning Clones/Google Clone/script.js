const searchInput = document.querySelector("#search-input");

searchInput.addEventListener('keydown', function(event) {
    if(event.code === 'Enter'){
        search();
    }
});

function search () {
    const url = new URL("https://www.google.com/search");
    url.searchParams.set("q", searchInput.value);
    window.location.assign(url.href);
}