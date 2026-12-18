
const DEFAULT_COORDS = [10.046611359533482, 76.29581466166628];
const map = L.map("map").setView(DEFAULT_COORDS, 15);
const { url: supabaseUrl, key: supabaseKey } = window.SUPABASE_CONFIG || {};
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase configuration. Copy config.example.js to config.js and add your credentials."
  );
}
const db = window.supabase.createClient(supabaseUrl, supabaseKey);

let Lat = null;
let Lng = null;
let selectedMarker = null;

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const latValueEl = document.getElementById("lat-value");
const lngValueEl = document.getElementById("lng-value");
const locationStatusEl = document.getElementById("location-status");

map.on("click", (e) => {
  Lat = e.latlng.lat;
  Lng = e.latlng.lng;

  const popupText = `Lat: ${Lat.toFixed(6)}<br>Lng: ${Lng.toFixed(6)}`;

  if (selectedMarker) {
    selectedMarker.setLatLng([Lat, Lng]);
    selectedMarker.setPopupContent(popupText).openPopup();
  } else {
    selectedMarker = L.marker([Lat, Lng])
      .addTo(map)
      .bindPopup(popupText)
      .openPopup();
  }

  if (latValueEl) latValueEl.textContent = Lat.toFixed(6);
  if (lngValueEl) lngValueEl.textContent = Lng.toFixed(6);
  if (locationStatusEl) {
    locationStatusEl.textContent = "Selected location:";
    locationStatusEl.classList.remove("text-slate-400");
    locationStatusEl.classList.add("text-emerald-400");
  }

  console.log([Lat, Lng]);
  console.log("Successfully fetched the location");
});

const form = document.getElementById("form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  if (Lat === null || Lng === null) {
    alert("Please click on the map to select a location before submitting.");
    return;
  }

  const StudentId = document.getElementById("stud-id").value;
  const Product = document.getElementById("product").value;
  const Block = document.getElementById("block").value;
  const Location = document.getElementById("location").value;
  const contact = document.getElementById("contact").value;
  const image = document.getElementById("image").files[0];
  const base64 = image ? await encodeImage(image) : null;

  const { data, error } = await db.from("lost_items").insert({
    stud_id: StudentId,
    latitude: Lat,
    longitude: Lng,
    product_type: Product,
    location_address: Location,
    nearby_block: Block,
    image_url: base64,
    contact: contact,
  });

  if (error) {
    console.error("Supabase insert error:", error);
    alert("Failed to submit report: " + error.message);
    return;
  }

  alert("Report submitted successfully!");
  form.reset();
  if (selectedMarker) {
    map.removeLayer(selectedMarker);
    selectedMarker = null;
  }
  Lat = null;
  Lng = null;
  if (latValueEl) latValueEl.textContent = "--";
  if (lngValueEl) lngValueEl.textContent = "--";
  if (locationStatusEl) {
    locationStatusEl.textContent = "Click on the map to pin the found item location";
    locationStatusEl.classList.remove("text-emerald-400");
    locationStatusEl.classList.add("text-slate-400");
  }
});
function encodeImage(element) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result);
    }
    reader.onerror = reject;      
    reader.readAsDataURL(element)
  });
}

