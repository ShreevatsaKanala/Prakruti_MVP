/** Local produce photos served from /public/crops so listings load without remote CDNs. */
const CROP_PHOTOS: Record<string, string> = {
  tomato: "/crops/tomato.jpg",
  "organic tomato": "/crops/tomato.jpg",
  onion: "/crops/onion.jpg",
  potato: "/crops/potato.jpg",
  maize: "/crops/maize.jpg",
  groundnut: "/crops/groundnut.jpg",
  ragi: "/crops/ragi.jpg",
  "specialty ragi": "/crops/ragi.jpg",
  sunflower: "/crops/sunflower.jpg",
  cotton: "/crops/cotton.jpg",
  jowar: "/crops/jowar.jpg",
  chilli: "/crops/chilli.jpg",
  rice: "/crops/rice.jpg",
  paddy: "/crops/rice.jpg",
  wheat: "/crops/wheat.jpg",
  turmeric: "/crops/turmeric.jpg",
  tur: "/crops/tur.jpg",
  "green gram": "/crops/green-gram.jpg",
  sesame: "/crops/sesame.jpg",
  soybean: "/crops/soybean.jpg",
  sugarcane: "/crops/sugarcane.jpg",
  mango: "/crops/mango.jpg",
  banana: "/crops/banana.jpg",
  pomegranate: "/crops/pomegranate.jpg",
  grapes: "/crops/grapes.jpg",
  castor: "/crops/castor.jpg",
};

export function cropPhoto(crop: string): string {
  return CROP_PHOTOS[crop.toLowerCase()] ?? CROP_PHOTOS.ragi;
}
