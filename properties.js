/* =========================================================
   Property search and filters
   - location search (hero box and listings box stay in sync)
   - price range and property type filters
   - live result count and an empty state
   ========================================================= */

(function () {
  "use strict";

  var items = Array.prototype.slice.call(
    document.querySelectorAll(".property-item")
  );

  var heroInput = document.getElementById("heroLocation");
  var heroButton = document.getElementById("heroSearch");
  var locationInput = document.getElementById("filterLocation");
  var priceSelect = document.getElementById("filterPrice");
  var typeSelect = document.getElementById("filterType");
  var countEl = document.getElementById("resultCount");
  var emptyEl = document.getElementById("emptyState");
  var resetButton = document.getElementById("resetFilters");
  var clearButton = document.getElementById("clearFilters");
  var listings = document.getElementById("listings");

  var total = items.length;

  /* "2000000-4000000" -> { min: 2000000, max: 4000000 }
     "6000000-"        -> { min: 6000000, max: Infinity } */
  function parseRange(value) {
    if (!value || value === "any") return { min: 0, max: Infinity };
    var parts = value.split("-");
    return {
      min: Number(parts[0]) || 0,
      max: parts[1] ? Number(parts[1]) : Infinity
    };
  }

  function matchesLocation(item, query) {
    if (!query) return true;
    // Every word typed has to appear in the address, city or type.
    return query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every(function (word) {
        return item.dataset.search.indexOf(word) !== -1;
      });
  }

  function matchesPrice(item, range) {
    var price = Number(item.dataset.price);
    return price >= range.min && price < range.max;
  }

  function matchesType(item, type) {
    return type === "any" || item.dataset.type === type;
  }

  function applyFilters() {
    var query = locationInput.value.trim();
    var range = parseRange(priceSelect.value);
    var type = typeSelect.value;
    var shown = 0;

    items.forEach(function (item) {
      var visible =
        matchesLocation(item, query) &&
        matchesPrice(item, range) &&
        matchesType(item, type);

      item.classList.toggle("is-hidden", !visible);
      if (visible) shown++;
    });

    if (shown === total) {
      countEl.textContent = "Showing all " + total + " properties";
    } else {
      countEl.textContent = "Showing " + shown + " of " + total + " properties";
    }

    emptyEl.hidden = shown !== 0;
    document.getElementById("propertyGrid").hidden = shown === 0;
  }

  /* The two location boxes mirror each other. */
  function setLocation(value, source) {
    if (source !== heroInput) heroInput.value = value;
    if (source !== locationInput) locationInput.value = value;
    applyFilters();
  }

  heroInput.addEventListener("input", function () {
    setLocation(heroInput.value, heroInput);
  });

  locationInput.addEventListener("input", function () {
    setLocation(locationInput.value, locationInput);
  });

  priceSelect.addEventListener("change", applyFilters);
  typeSelect.addEventListener("change", applyFilters);

  // Pressing Search scrolls down to the results.
  heroButton.addEventListener("click", function () {
    setLocation(heroInput.value, heroInput);
    listings.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  heroInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      heroButton.click();
    }
  });

  function resetAll() {
    heroInput.value = "";
    locationInput.value = "";
    priceSelect.value = "any";
    typeSelect.value = "any";
    applyFilters();
  }

  resetButton.addEventListener("click", function () {
    resetAll();
    listings.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  clearButton.addEventListener("click", resetAll);

  applyFilters();
})();
