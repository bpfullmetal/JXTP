/**
 * First-time tutorial above footer: take photo or upload.
 */

import React from 'react';

import FooterTutorial from './FooterTutorial';

export function ShootTutorial() {
  return (
    <FooterTutorial
      leftLines={['UPLOAD YOUR', 'OWN IMAGE']}
      centerLines={['TAKE A PHOTO']}
      bubbleColor="#12A89F"
      orColor="#F1592B"
      orBetween="leftCenter"
    />
  );
}

export default ShootTutorial;
