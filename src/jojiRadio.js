// Official artist/label uploads, one video per standard album track.
export const JOJI_ALBUMS=Object.freeze({
 'Piss In The Wind':Object.freeze([
  'AeO81mfRook', // PIXELATED KISSES
  'qZeGAKzmNvI', // Cigarette
  'M30XoXz1Wx8', // Last of a Dying Breed (official audio)
  'fuz9LP4tP4g', // LOVE YOU LESS
  'c3VR6IBgWtA', // If It Only Gets Better
  '_bw00nDEQ3w', // Love Me Better
  'ikOYXCKL5DQ', // Piece of You
  'uFaShu5UZcs', // Hotel California
  'UrjEPN3OJwg', // Tarmac
  'D_mUGHOnZo4', // Forehead Touch the Ground
  'acA8Rr3gEco', // Past Won't Leave My Bed
  'h_lrXZOeILY', // Fade to Black
  'i5lmhm0Tcog', // CAN'T SEE SH*T IN THE CLUB
  'L7_BzwSLmCA', // Sojourn
  '3mJkodtVImk', // DYKILY
  'jaD6FVNaF-A', // Rose Colored
  'fv6ag1z9CgQ', // Silhouette Man
  'JLnudjDnwYw', // Fragments
  'RgIg6SBm1M0', // Horses to Water
  'oppvhrrE6UY', // Strange Home
  'dEHdVTJPYtk', // Dior
 ]),
 'BALLADS 1':Object.freeze([
  'ulMHhPHYCi0', // ATTENTION
  'K3Qzzggn--s', // SLOW DANCING IN THE DARK
  'PEBS2jbZce4', // TEST DRIVE
  'z9gVoelEjws', // WANTED U
  'zbxAB7rTpDc', // CAN'T GET OVER YOU
  'tG7wLK4aAOE', // YEAH RIGHT
  'fD-i3kkqHI8', // WHY AM I STILL IN LA
  '8Vlej7QUGGE', // NO FUN
  '7QrEkeXZJLg', // COME THRU
  'AwHIYWKvoEE', // R.I.P.
  'iBUnToeuY18', // XNXX
  'vljirbsjYMc', // I'LL SEE YOU IN 40
 ]),
 'SMITHEREENS':Object.freeze([
  'FvOpPeKSf_4', // Glimpse of Us
  '-1mgA2wKQF8', // Feeling Like The End
  'd4EcEtgIB_g', // Die For You
  'UnzFVZ7jMN0', // Before The Day Is Over
  '8RrmAIacu64', // Dissolve
  'PuXJD_7VlYo', // NIGHT RIDER
  'j1GJStV4vz8', // BLAHBLAHBLAH DEMO
  'llFdrwnBwLE', // YUKON (INTERLUDE)
  'QTxMAycHnos', // 1AM FREESTYLE
 ]),
});

export const JOJI_TRACKS=Object.freeze(Object.values(JOJI_ALBUMS).flat());

// Shuffle the complete queue once on explicit music opt-in. Re-renders and
// game restarts keep the same URL, so gameplay never interrupts the player.
function shuffle(queue,random){
 for(let i=queue.length-1;i>0;i--){
  const j=Math.floor(random()*(i+1));
  [queue[i],queue[j]]=[queue[j],queue[i]];
 }
 return queue;
}

export function shuffleJojiTracks(random=Math.random){
 // Guarantee a little of each album at the start, then shuffle all remaining
 // songs together. No repeats, dropped tracks, or predictable album order.
 const albums=shuffle(Object.values(JOJI_ALBUMS).map(ids=>shuffle([...ids],random)),random);
 const opening=albums.map(ids=>ids.shift());
 return [...opening,...shuffle(albums.flat(),random)];
}

export function shuffledJojiURL(random=Math.random){
 const [first,...remaining]=shuffleJojiTracks(random);
 return 'https://www.youtube-nocookie.com/embed/'+first+'?autoplay=0&mute=1&controls=1&playsinline=1&loop=1&playlist='+remaining.join(',');
}
