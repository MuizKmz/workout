import type { ImageSourcePropType } from 'react-native';

/**
 * Start and end photos for each exercise, from free-exercise-db
 * (github.com/yuhonas/free-exercise-db, public domain). They're bundled, so demos
 * work offline. Exercises without a good match fall back to text tips only.
 */
export const demos: Partial<Record<string, readonly [ImageSourcePropType, ImageSourcePropType]>> = {
  bulgarianSplitSquat: [require('../../assets/demos/bulgarianSplitSquat-0.jpg'), require('../../assets/demos/bulgarianSplitSquat-1.jpg')],
  calfRaise: [require('../../assets/demos/calfRaise-0.jpg'), require('../../assets/demos/calfRaise-1.jpg')],
  calfStretch: [require('../../assets/demos/calfStretch-0.jpg'), require('../../assets/demos/calfStretch-1.jpg')],
  catCow: [require('../../assets/demos/catCow-0.jpg'), require('../../assets/demos/catCow-1.jpg')],
  chestSupportedRow: [require('../../assets/demos/chestSupportedRow-0.jpg'), require('../../assets/demos/chestSupportedRow-1.jpg')],
  couchStretch: [require('../../assets/demos/couchStretch-0.jpg'), require('../../assets/demos/couchStretch-1.jpg')],
  dbSkullCrusher: [require('../../assets/demos/dbSkullCrusher-0.jpg'), require('../../assets/demos/dbSkullCrusher-1.jpg')],
  deadBug: [require('../../assets/demos/deadBug-0.jpg'), require('../../assets/demos/deadBug-1.jpg')],
  deepSquatHold: [require('../../assets/demos/deepSquatHold-0.jpg'), require('../../assets/demos/deepSquatHold-1.jpg')],
  farmersCarry: [require('../../assets/demos/farmersCarry-0.jpg'), require('../../assets/demos/farmersCarry-1.jpg')],
  flatDbPress: [require('../../assets/demos/flatDbPress-0.jpg'), require('../../assets/demos/flatDbPress-1.jpg')],
  gobletSquat: [require('../../assets/demos/gobletSquat-0.jpg'), require('../../assets/demos/gobletSquat-1.jpg')],
  hammerCurl: [require('../../assets/demos/hammerCurl-0.jpg'), require('../../assets/demos/hammerCurl-1.jpg')],
  hamstringStretch: [require('../../assets/demos/hamstringStretch-0.jpg'), require('../../assets/demos/hamstringStretch-1.jpg')],
  hipThrust: [require('../../assets/demos/hipThrust-0.jpg'), require('../../assets/demos/hipThrust-1.jpg')],
  inclineDbCurl: [require('../../assets/demos/inclineDbCurl-0.jpg'), require('../../assets/demos/inclineDbCurl-1.jpg')],
  inclineDbPress: [require('../../assets/demos/inclineDbPress-0.jpg'), require('../../assets/demos/inclineDbPress-1.jpg')],
  lateralRaise: [require('../../assets/demos/lateralRaise-0.jpg'), require('../../assets/demos/lateralRaise-1.jpg')],
  oneArmRow: [require('../../assets/demos/oneArmRow-0.jpg'), require('../../assets/demos/oneArmRow-1.jpg')],
  overheadTricepsExt: [require('../../assets/demos/overheadTricepsExt-0.jpg'), require('../../assets/demos/overheadTricepsExt-1.jpg')],
  pushUp: [require('../../assets/demos/pushUp-0.jpg'), require('../../assets/demos/pushUp-1.jpg')],
  rdl: [require('../../assets/demos/rdl-0.jpg'), require('../../assets/demos/rdl-1.jpg')],
  rearDeltFly: [require('../../assets/demos/rearDeltFly-0.jpg'), require('../../assets/demos/rearDeltFly-1.jpg')],
  seatedShoulderPress: [require('../../assets/demos/seatedShoulderPress-0.jpg'), require('../../assets/demos/seatedShoulderPress-1.jpg')],
  sidePlank: [require('../../assets/demos/sidePlank-0.jpg'), require('../../assets/demos/sidePlank-1.jpg')],
  singleLegRdl: [require('../../assets/demos/singleLegRdl-0.jpg'), require('../../assets/demos/singleLegRdl-1.jpg')],
  stepUp: [require('../../assets/demos/stepUp-0.jpg'), require('../../assets/demos/stepUp-1.jpg')],
  worldsGreatest: [require('../../assets/demos/worldsGreatest-0.jpg'), require('../../assets/demos/worldsGreatest-1.jpg')],
};

/**
 * Looping technique videos from Workout Free Videos
 * (github.com/namnq/workout-free-videos, CC0 public domain). Where one exists it is
 * shown instead of the photos.
 */
export const videos: Partial<Record<string, number>> = {
  calfRaise: require('../../assets/videos/calfRaise.mp4'),
  chestSupportedRow: require('../../assets/videos/chestSupportedRow.mp4'),
  deadBug: require('../../assets/videos/deadBug.mp4'),
  deepSquatHold: require('../../assets/videos/deepSquatHold.mp4'),
  farmersCarry: require('../../assets/videos/farmersCarry.mp4'),
  flatDbPress: require('../../assets/videos/flatDbPress.mp4'),
  gobletSquat: require('../../assets/videos/gobletSquat.mp4'),
  hammerCurl: require('../../assets/videos/hammerCurl.mp4'),
  hip9090: require('../../assets/videos/hip9090.mp4'),
  hipThrust: require('../../assets/videos/hipThrust.mp4'),
  inclineDbCurl: require('../../assets/videos/inclineDbCurl.mp4'),
  lateralRaise: require('../../assets/videos/lateralRaise.mp4'),
  oneArmRow: require('../../assets/videos/oneArmRow.mp4'),
  overheadTricepsExt: require('../../assets/videos/overheadTricepsExt.mp4'),
  pushUp: require('../../assets/videos/pushUp.mp4'),
  rdl: require('../../assets/videos/rdl.mp4'),
  rearDeltFly: require('../../assets/videos/rearDeltFly.mp4'),
};

export const DEMO_CREDIT = 'Demos: Workout Free Videos and free-exercise-db';
