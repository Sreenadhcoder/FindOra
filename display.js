const { url: supabaseUrl, key: supabaseKey } = window.SUPABASE_CONFIG || {};
if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    "Missing Supabase configuration. Copy config.example.js to config.js and add your credentials."
  );
}
const db = window.supabase.createClient(supabaseUrl, supabaseKey);
async function loadLostItems() {
  const { data, error } = await db.from("lost_items").select("*");

  if (error) {
    console.error("Supabase Error:", error);
    return;
  }

  const container = document.getElementById("items");

  container.innerHTML = "";

  data.forEach((item) => {
    const card = document.createElement("div");
    card.classList.add("card");

    card.innerHTML = `
            
            <div
                id="map-${item.id}"
                class="map">
            </div>`;
    container.appendChild(card);
    const map = L.map(`map-${item.id}`).setView(
      [Number(item.latitude), Number(item.longitude)],
      15,
    );
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const marker3 = L.marker([item.latitude, item.longitude])
      .on("click", onClick2)
      .addTo(map);
    function onClick2(e) {
      popupContent = document.createElement("div");
      popupContent.classList.add("new");
      popupContent.innerHTML = `
             <img
                src="${item.image_url}"
                alt="${item.item_name}"
            >
            <h2> PRODUCT TYPE : ${item.product_type}</h2>
            <p>STUDENT ID : ${item.stud_id}</p>
            <p>FROM :${item.location_address || ""}</p>
            <p>BLOCK  :${item.nearby_block || ""}</p>
            <p>CONTACT  :${item.contact || ""}</p>
             `;
      marker3.bindPopup(popupContent, {
        maxwidth: "auto",
      });
    }
  });
}
loadLostItems();
