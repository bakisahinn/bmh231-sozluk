const aramaKutusu = document.querySelector("#term-search");
const haftaFiltreleri = document.querySelector("#week-filters");
const kartAlani = document.querySelector("#card-grid");
const sonucSayisi = document.querySelector("#result-count");
const yuklemeDurumu = document.querySelector("#loading-status");
const bosDurum = document.querySelector("#empty-state");
const temaDugmesi = document.querySelector("#theme-toggle");

let kavramlar = [];
let seciliHafta = "all";

function kucukHarf(metin) {
  return metin.toLocaleLowerCase("tr");
}

function haftaDugmeleriniOlustur() {
  const haftalar = [...new Set(kavramlar.map((kavram) => kavram.hafta))]
    .sort((a, b) => a - b);

  for (const hafta of haftalar) {
    const dugme = document.createElement("button");
    dugme.type = "button";
    dugme.dataset.week = String(hafta);
    dugme.textContent = `Hafta ${hafta}`;
    dugme.setAttribute("aria-pressed", "false");
    haftaFiltreleri.append(dugme);
  }
}

function kavramiKartYap(kavram) {
  const kart = document.createElement("article");
  kart.className = "card";

  const haftaEtiketi = document.createElement("p");
  haftaEtiketi.className = "week";
  haftaEtiketi.textContent = `Hafta ${kavram.hafta}`;

  const baslik = document.createElement("h3");
  baslik.append(document.createTextNode(kavram.terim));
  const ingilizce = document.createElement("span");
  ingilizce.textContent = kavram.ingilizce;
  baslik.append(ingilizce);

  const tanim = document.createElement("p");
  tanim.textContent = kavram.tanim;

  const ornek = document.createElement("p");
  ornek.className = "example";
  const ornekBasligi = document.createElement("strong");
  ornekBasligi.textContent = "Örnek: ";
  ornek.append(ornekBasligi, document.createTextNode(kavram.ornek));

  kart.append(haftaEtiketi, baslik, tanim, ornek);
  return kart;
}

function eslesenKavramlariBul() {
  const sorgu = kucukHarf(aramaKutusu.value.trim());

  return kavramlar.filter((kavram) => {
    const haftaEslesiyor = seciliHafta === "all" || String(kavram.hafta) === seciliHafta;
    const aranabilirMetin = kucukHarf(
      `${kavram.terim} ${kavram.ingilizce} ${kavram.tanim} ${kavram.ornek}`
    );
    return haftaEslesiyor && (!sorgu || aranabilirMetin.includes(sorgu));
  });
}

function kartlariCiz(liste) {
  kartAlani.replaceChildren();

  const kartlar = document.createDocumentFragment();
  for (const kavram of liste) {
    kartlar.append(kavramiKartYap(kavram));
  }
  kartAlani.append(kartlar);

  sonucSayisi.textContent = `${liste.length} kavram gösteriliyor`;
  bosDurum.hidden = liste.length !== 0;
}

function filtreleriUygula() {
  kartlariCiz(eslesenKavramlariBul());
}

async function kavramlariYukle() {
  yuklemeDurumu.hidden = false;
  yuklemeDurumu.textContent = "Kavramlar yükleniyor...";
  yuklemeDurumu.classList.remove("error");

  try {
    const yanit = await fetch("kavramlar.json");
    if (!yanit.ok) {
      throw new Error(`HTTP ${yanit.status}`);
    }

    const veri = await yanit.json();
    if (!Array.isArray(veri)) {
      throw new Error("JSON içeriği kavram listesi biçiminde değil.");
    }

    kavramlar = veri;
    haftaDugmeleriniOlustur();
    yuklemeDurumu.hidden = true;
    filtreleriUygula();
  } catch (hata) {
    console.error("Kavramlar yüklenemedi:", hata);
    yuklemeDurumu.hidden = false;
    yuklemeDurumu.classList.add("error");
    yuklemeDurumu.textContent = "Kavramlar yüklenemedi. Lütfen sayfayı yenileyin.";
    sonucSayisi.textContent = "Kavramlar yüklenemedi";
    bosDurum.hidden = true;
  }
}

aramaKutusu.addEventListener("input", filtreleriUygula);
haftaFiltreleri.addEventListener("click", (olay) => {
  const dugme = olay.target.closest("button[data-week]");
  if (!dugme) return;

  seciliHafta = dugme.dataset.week;
  for (const filtreDugmesi of haftaFiltreleri.querySelectorAll("button[data-week]")) {
    const secili = filtreDugmesi === dugme;
    filtreDugmesi.classList.toggle("active", secili);
    filtreDugmesi.setAttribute("aria-pressed", String(secili));
  }
  filtreleriUygula();
});

temaDugmesi.addEventListener("click", () => {
  const koyuTemaAcik = document.body.classList.toggle("dark-theme");
  temaDugmesi.setAttribute("aria-pressed", String(koyuTemaAcik));
  temaDugmesi.textContent = koyuTemaAcik ? "Açık tema" : "Koyu tema";
});

kavramlariYukle();
