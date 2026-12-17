(function () {
  var cfg = window.PRI_PALOJI;
  if (!cfg || !cfg.products) return;

  function formatPrice(cents) {
    if (!cents) return "__\u00a0€";
    var n = Math.round(Number(cents) || 0);
    var sign = n < 0 ? "-" : "";
    n = Math.abs(n);
    var eur = Math.floor(n / 100);
    var rest = n % 100;
    var grouped = String(eur).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (!rest) return sign + grouped + "\u00a0€";
    return sign + grouped + "," + String(rest).padStart(2, "0") + "\u00a0€";
  }

  function formatDelivery() {
    if (cfg.deliveryFree) return "Brezplačno";
    return formatPrice(cfg.deliveryCents);
  }

  function telHref(display) {
    return "tel:" + String(display || "").replace(/[^\d+]/g, "");
  }

  function findProduct(id) {
    for (var i = 0; i < cfg.products.length; i++) {
      if (cfg.products[i].id === id) return cfg.products[i];
    }
    return cfg.products[0];
  }

  function productUnset(product) {
    var volume = String(product.volume || "");
    return !(product.cents > 0) || volume.indexOf("_") !== -1;
  }

  function isPlaceholder() {
    var email = String(cfg.email || "");
    var phone = String(cfg.phoneDisplay || "");
    var address = String(cfg.address || "");
    var productsOpen = cfg.products.some(productUnset);
    return (
      productsOpen ||
      /example\.com/i.test(email) ||
      phone.indexOf("00 000 000") !== -1 ||
      address.indexOf("0000") !== -1
    );
  }

  document.querySelectorAll("[data-bind]").forEach(function (el) {
    var key = el.getAttribute("data-bind");
    if (key === "phone") {
      el.textContent = cfg.phoneDisplay || "";
      if (el.tagName === "A") el.setAttribute("href", telHref(cfg.phoneDisplay));
      return;
    }
    if (key === "email") {
      el.textContent = cfg.email || "";
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + (cfg.email || ""));
      return;
    }
    if (key === "address") el.textContent = cfg.address || "";
    if (key === "delivery") el.textContent = formatDelivery();
    if (key === "delivery-note") el.textContent = cfg.deliveryNote || "";
    if (key === "brand") el.textContent = cfg.brand || "pri PALOji";
    if (key === "price-from") {
      var priced = cfg.products.filter(function (p) { return p.cents > 0; });
      if (!priced.length) el.textContent = "__\u00a0€";
      else {
        var min = priced[0].cents;
        priced.forEach(function (p) { if (p.cents < min) min = p.cents; });
        el.textContent = formatPrice(min);
      }
    }
  });

  cfg.products.forEach(function (product) {
    document.querySelectorAll('[data-product="' + product.id + '"]').forEach(function (el) {
      var field = el.getAttribute("data-field");
      if (field === "name") el.textContent = product.name;
      if (field === "volume") el.textContent = product.volume || "__ ml";
      if (field === "price") el.textContent = formatPrice(product.cents);
      if (field === "note") el.textContent = product.note || "";
      if (field === "line") el.textContent = product.line || "";
    });
    var card = document.querySelector('.pack[data-pack="' + product.id + '"]');
    if (card) card.classList.toggle("pack-unset", productUnset(product));
  });

  if (!isPlaceholder()) {
    document.body.classList.remove("is-placeholder");
    var banner = document.getElementById("config-banner");
    if (banner) banner.hidden = true;
  } else {
    document.body.classList.add("is-placeholder");
  }

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.getElementById("order-form");
  var qtyInput = document.getElementById("kolicina");
  var sumQty = document.getElementById("sum-qty");
  var sumLabel = document.getElementById("sum-label");
  var sumGoods = document.getElementById("sum-goods");
  var sumDelivery = document.getElementById("sum-delivery");
  var sumTotal = document.getElementById("sum-total");

  function selectedProduct() {
    var checked = document.querySelector('input[name="izdelek"]:checked');
    return findProduct(checked ? checked.value : cfg.products[0].id);
  }

  function quantity() {
    var qty = parseInt(qtyInput && qtyInput.value, 10);
    if (!qty || qty < 1) return 1;
    if (qty > 24) return 24;
    return qty;
  }

  function updateSummary() {
    var product = selectedProduct();
    var qty = quantity();
    var goods = (Number(product.cents) || 0) * qty;
    var delivery = cfg.deliveryFree ? 0 : Number(cfg.deliveryCents) || 0;
    if (sumQty) sumQty.textContent = String(qty);
    if (sumLabel) sumLabel.textContent = product.name;
    if (sumGoods) sumGoods.textContent = formatPrice(goods);
    if (sumDelivery) sumDelivery.textContent = formatDelivery();
    if (sumTotal) sumTotal.textContent = formatPrice(goods + delivery);
  }

  if (form) {
    form.setAttribute("action", "mailto:" + (cfg.email || ""));
    form.addEventListener("change", updateSummary);
    form.addEventListener("input", updateSummary);
  }
  updateSummary();

  document.querySelectorAll("[data-choose]").forEach(function (link) {
    link.addEventListener("click", function () {
      var input = document.querySelector('input[name="izdelek"][value="' + link.getAttribute("data-choose") + '"]');
      if (input) {
        input.checked = true;
        updateSummary();
      }
    });
  });

  function requireField(id, emptyMsg, shortMsg, min) {
    var el = document.getElementById(id);
    if (!el) return "";
    var value = el.value.trim();
    if (!value) el.setCustomValidity(emptyMsg);
    else if (value.length < min) el.setCustomValidity(shortMsg);
    else el.setCustomValidity("");
    return value;
  }

  ["ime", "telefon", "naslov", "kolicina", "opomba"].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function () { el.setCustomValidity(""); });
  });

  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var ime = requireField("ime", "Vpišite ime in priimek.", "Ime naj bo daljše.", 2);
      var telefon = requireField("telefon", "Vpišite telefonsko številko.", "Telefonska številka je prekratka.", 6);
      var naslov = requireField("naslov", "Vpišite naslov za dostavo.", "Naslov je prekratek.", 5);
      var qtyEl = document.getElementById("kolicina");
      var qty = parseInt(qtyEl.value, 10);
      if (!qty || qty < 1 || qty > 24) qtyEl.setCustomValidity("Količina naj bo med 1 in 24.");
      else qtyEl.setCustomValidity("");
      if (!form.reportValidity()) return;

      var product = selectedProduct();
      var goods = (Number(product.cents) || 0) * qty;
      var deliveryPart = cfg.deliveryFree ? 0 : Number(cfg.deliveryCents) || 0;
      var opombaEl = document.getElementById("opomba");
      var opomba = opombaEl ? opombaEl.value.trim() : "";
      var lines = [
        "Naročilo bučnega olja — " + (cfg.brand || "pri PALOji"),
        "",
        "Ime: " + ime,
        "Telefon: " + telefon,
        "Naslov: " + naslov,
        "Izdelek: " + product.name,
        "Prostornina: " + (product.volume || "__ ml"),
        "Količina: " + qty
      ];
      if (opomba) lines.push("Opomba: " + opomba);
      lines.push(
        "",
        "Izdelek skupaj: " + formatPrice(goods),
        "Dostava: " + formatDelivery(),
        "Skupaj: " + formatPrice(goods + deliveryPart)
      );
      var body = lines.join("\n");
      var href = "mailto:" + cfg.email + "?subject=" + encodeURIComponent("Naročilo bučnega olja — " + ime) + "&body=" + encodeURIComponent(body);
      var ready = document.getElementById("order-ready");
      var orderText = document.getElementById("order-text");
      if (orderText) orderText.textContent = body;
      if (ready) {
        ready.hidden = false;
        ready.focus();
      }
      window.setTimeout(function () { window.location.href = href; }, 60);
    });
  }

  var copyBtn = document.getElementById("copy-order");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var text = (document.getElementById("order-text") || {}).textContent || "";
      function mark(message) { copyBtn.textContent = message; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { mark("Kopirano"); }).catch(function () {
          selectNode(document.getElementById("order-text"));
          mark("Označeno — kopirajte ročno");
        });
      } else {
        selectNode(document.getElementById("order-text"));
        mark("Označeno — kopirajte ročno");
      }
    });
  }

  function selectNode(node) {
    if (!node || !window.getSelection) return;
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  var sticky = document.querySelector(".sticky-cta");
  var hero = document.querySelector(".hero");
  var orderSection = document.getElementById("narocilo");
  if (sticky && hero && orderSection && "IntersectionObserver" in window) {
    var heroOnScreen = true;
    var orderOnScreen = false;
    function syncSticky() {
      sticky.classList.toggle("is-hidden", heroOnScreen || orderOnScreen);
    }
    new IntersectionObserver(function (entries) {
      heroOnScreen = entries[0].isIntersecting;
      syncSticky();
    }, { threshold: 0 }).observe(hero);
    new IntersectionObserver(function (entries) {
      orderOnScreen = entries[0].isIntersecting;
      syncSticky();
    }, { rootMargin: "0px 0px -72px 0px", threshold: 0 }).observe(orderSection);
  }

  if (!cfg.products.some(productUnset)) injectProductLd();

  function injectProductLd() {
    var data = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": "Bučno olje " + (cfg.brand || "pri PALOji"),
      "description": "Bučno olje iz domače hiše. Narejeno počasi, v majhnih količinah – za mizo, ki si zasluži več.",
      "brand": { "@type": "Brand", "name": cfg.brand || "pri PALOji" },
      "category": "Bučno olje",
      "offers": cfg.products.map(function (product) {
        return {
          "@type": "Offer",
          "name": product.name + " (" + product.volume + ")",
          "price": (Number(product.cents) / 100).toFixed(2),
          "priceCurrency": "EUR",
          "availability": "https://schema.org/InStock"
        };
      })
    };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "product-ld";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }
})();
