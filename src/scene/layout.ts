import { Vector3 } from 'three'

/** World layout: the portrait sits at the top, the lock and its network globe below it. */
export const PORTRAIT_POS = new Vector3(0, 0, 0)
export const PORTRAIT_HEIGHT = 5.6
/** Where the camera aims, and the area (world units) that must fit on screen, per waypoint. */
export const PORTRAIT_SHOT = { aim: new Vector3(0, -0.55, 0), fitHeight: 7.9, fitWidth: 5.1, yaw: 0 }

export const LOCK_POS = new Vector3(0, -15, 0)
export const GLOBE_RADIUS = 4.2
export const SHIELD_RADIUS = 2.1
export const LOCK_SHOT = { aim: new Vector3(0, -16.2, 0), fitHeight: 15, fitWidth: 10, yaw: 0 }

/** Mid-flight: the camera swings to the side while the particles stream down into the globe. */
export const STREAM_SHOT = { aim: new Vector3(1.3, -7.8, 0), fitHeight: 12, fitWidth: 8.5, yaw: 0.32 }

/** The camera path, top to bottom; a CatmullRom spline runs through the aims. */
export const CAMERA_PATH = [PORTRAIT_SHOT, STREAM_SHOT, LOCK_SHOT]

export const FOV = 40
