// MotionSites #105 Cover Sprite Sheet (1744 x 2336, 4x3 grid from vasari-vhs-hero)
export const COVERS_SHEET_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261029_010644_837e04ca-2418-45c1-b8e0-0233265c4cd5.png';

const SHEET_W = 1744;
const SHEET_H = 2336;

export const COVER_CROPS = [
  { id: 'noon', x: 74, y: 72, w: 347, h: 659 },
  { id: 'valley', x: 497, y: 72, w: 344, h: 659 },
  { id: 'bluehour', x: 914, y: 72, w: 342, h: 659 },
  { id: 'river', x: 1332, y: 72, w: 344, h: 659 },
  { id: 'summer', x: 74, y: 813, w: 344, h: 676 },
  { id: 'green', x: 497, y: 815, w: 344, h: 674 },
  { id: 'observer', x: 915, y: 815, w: 342, h: 675 },
  { id: 'birds', x: 1331, y: 815, w: 345, h: 675 },
  { id: 'storm', x: 74, y: 1571, w: 345, h: 681 },
  { id: 'tide', x: 496, y: 1577, w: 343, h: 678 },
  { id: 'war', x: 913, y: 1579, w: 343, h: 676 },
  { id: 'door', x: 1331, y: 1579, w: 344, h: 677 },
];

/**
 * Computes exact CSS background-size and background-position for a cover crop.
 */
export function getCoverSpriteStyle(index) {
  const crop = COVER_CROPS[index % COVER_CROPS.length];
  const sizeX = ((SHEET_W / crop.w) * 100).toFixed(4);
  const sizeY = ((SHEET_H / crop.h) * 100).toFixed(4);
  const posX = ((crop.x / (SHEET_W - crop.w)) * 100).toFixed(4);
  const posY = ((crop.y / (SHEET_H - crop.h)) * 100).toFixed(4);

  return {
    backgroundImage: `url("${COVERS_SHEET_URL}")`,
    backgroundSize: `${sizeX}% ${sizeY}%`,
    backgroundPosition: `${posX}% ${posY}%`,
    backgroundRepeat: 'no-repeat',
  };
}
