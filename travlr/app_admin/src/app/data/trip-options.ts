// Choices for the add and edit forms. The categories match the trip schema,
// and the images are the files in assets/images.
export const categories = ['Diving', 'Beaches', 'Cruises', 'Mountains'];

export const images = [
  'reef1.jpg', 'reef2.jpg', 'reef3.jpg',
  'beach1.jpg', 'beach2.jpg', 'beach3.jpg', 'beach4.jpg', 'beach5.jpg',
  'cruise1.jpg', 'cruise2.jpg', 'cruise3.jpg',
  'mountain1.jpg', 'mountain2.jpg', 'mountain3.jpg'
];

// The same rules as the trip schema, so a mistake shows before it is sent
export const codePattern = /^[A-Za-z0-9-]+$/;
export const lengthPattern = /^\d+ nights? \/ \d+ days?$/;
export const pricePattern = /^\d+(\.\d{1,2})?$/;
