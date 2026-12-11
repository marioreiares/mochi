// Ilustraciones de ejemplo (SVG en línea, sin depender de servicios externos)
const art = (c1, c2, shapes) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="400" height="400" fill="url(#g)"/>${shapes}</svg>`,
  )}`;

export const demoImages = {
  banner: art("#43e660", "#1fd1a5", '<circle cx="320" cy="90" r="150" fill="#fff" fill-opacity=".18"/><circle cx="60" cy="360" r="120" fill="#0b1f10" fill-opacity=".14"/>'),
  portfolio: art("#b843e6", "#5b3df5", '<rect x="90" y="110" width="220" height="150" rx="18" fill="#fff" fill-opacity=".92"/><rect x="90" y="110" width="220" height="30" rx="14" fill="#fff"/><rect x="115" y="165" width="110" height="12" rx="6" fill="#b843e6" fill-opacity=".5"/><rect x="115" y="190" width="160" height="12" rx="6" fill="#b843e6" fill-opacity=".25"/>'),
  project: art("#f5b342", "#f56b42", '<circle cx="200" cy="200" r="90" fill="#fff" fill-opacity=".9"/><circle cx="200" cy="200" r="50" fill="#f5b342"/><circle cx="270" cy="130" r="18" fill="#fff"/>'),
  playlist: art("#0b1f10", "#1a8a33", '<circle cx="200" cy="200" r="100" fill="#43e660"/><circle cx="200" cy="200" r="28" fill="#0b1f10"/><path d="M200 100a100 100 0 0 1 100 100" stroke="#fff" stroke-opacity=".5" stroke-width="10" fill="none"/>'),
  video: art("#ff3d57", "#b8003a", '<rect x="90" y="130" width="220" height="140" rx="26" fill="#fff"/><path d="M180 170l56 30-56 30z" fill="#ff3d57"/>'),
};

export const demoProfile = {
  name: "John Alexander",
  username: "johnalexander",
  bio: "Desarrollador web y amante de las ideas que conectan personas",
  avatar: "https://i.pinimg.com/736x/da/62/11/da6211bc35326821e356497b21bff0df.jpg",
  appearance: {
    header: { layout: "banner", bannerImage: demoImages.banner },
  },
  socials: [
    { platform: "instagram", url: "https://instagram.com/johnalexander" },
    { platform: "youtube", url: "https://youtube.com/@johnalexander" },
    { platform: "github", url: "https://github.com/johnalexander" },
    { platform: "spotify", url: "https://open.spotify.com/user/johnalexander" },
  ],
  links: [
    {
      type: "collection",
      name: "Mi trabajo",
      layout: "grid",
      links: [
        { title: "Mi portfolio", url: "https://johnalexander.dev", image: demoImages.portfolio },
        { title: "Nébula Studio", url: "https://nebula.studio", image: demoImages.project },
      ],
    },
    { title: "Mi último vídeo", url: "https://youtube.com/watch?v=demo", image: demoImages.video },
    { title: "Playlist para programar", url: "https://open.spotify.com/playlist/demo", image: demoImages.playlist },
    { title: "Sígueme en Instagram", url: "https://instagram.com/johnalexander" },
  ],
};
