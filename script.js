
var map = L.map("map").setView([51.505, -0.09], 13);
const supabaseUrl = "https://wtqvkviitbxmxokaiubh.supabase.co";
const supabaseKey = "sb_publishable_z49A49yyGCGzKmZWq39Tqg_PWrKBjec";
const db = window.supabase.createClient(supabaseUrl, supabaseKey)
let Lat;
let Lng
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

L.marker([51.5, -0.09])
  .addTo(map)
  .bindPopup("A pretty CSS popup.<br> Easily customizable.")
  .openPopup();

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap",
}).addTo(map);
L.marker([10.046611359533482, 76.29581466166628])
  .addTo(map)
  .bindPopup("Starting Location");
map.on("click", (e) => {
  Lat = e.latlng.lat;
  Lng = e.latlng.lng;
  L.marker([Lat, Lng])
    .addTo(map)
    .bindPopup(`Lat: ${Lat}<br>Lng: ${Lng}`);
  console.log([Lat, Lng]);
  console.log("Succefully Fetched the Location");
})
const form = document.getElementById("form")
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const StudentId = document.getElementById("stud-id").value;
  const Product = document.getElementById("product").value;
  const Block = document.getElementById("block").value;
  const Location = document.getElementById("location").value;
  const contact = document.getElementById("contact").value;
  const imageInput = document.getElementById("image");
  const image = document.getElementById('image').files[0];
  const base64 = await encodeImage(image);
  console.log(base64);
  const { data, error } = await db.from('lost_items')
    .insert({
      stud_id: StudentId,
      latitude: Lat,
      longitude: Lng,
      product_type: Product,
      location_address: Location,
      nearby_block: Block,
      image_url: base64,
      contact: contact
    })
})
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

