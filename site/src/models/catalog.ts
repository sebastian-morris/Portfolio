import type { ComponentType } from 'react'
import type { PlacedBase } from '../types'
import * as V from './vehicles'
import * as E from './exhibits'
import * as S from './stations'
import * as H from './shop'
import * as T from './tools'
import * as D from './decor'
import * as X from './scenes'
import * as C from './construction'
import * as G from './pegtools'
import * as P from './powertools'
import { USFlag, US_FLAG_W, US_FLAG_H } from './usflag'

export type Group = 'Vehicles' | 'Exhibits' | 'Stations' | 'Tools' | 'Hanging' | 'Decor' | 'Wall'

export interface KindDef {
  label: string
  group: Group
  C: ComponentType<{ item: PlacedBase }>
  /** Footprint/collider box [w, h, d] in metres (before item.scale). */
  size: [number, number, number]
  /** Wall-mounted. */
  wall?: boolean
  /** Blocks the player. Defaults to true for floor items with h > 0.3. */
  collide?: boolean
  /** Default elevation when placed (tools sit on benches). */
  y?: number
  /** Footprint centre offset [x, z] in model space, for off-centre models. */
  center?: [number, number]
}

const TY = S.BENCH_TOP
type Sz = [number, number, number]
/** Hand tool: hover-only, sits on a bench top by default, never blocks. */
const tool = (label: string, C: KindDef['C'], size: Sz, y: number = TY): KindDef => ({ label, group: 'Tools', C, size, y, collide: false })
/**
 * Tool hung on a wall, pegboard or tool panel. A wall item, so it is moved in
 * the wall views (drag along the wall + up/down, Ctrl+wheel tilts it); set
 * "Out from wall" to sit it on a board that stands off the wall.
 */
const hung = (label: string, C: KindDef['C'], size: Sz): KindDef => ({ label, group: 'Hanging', C, size, wall: true })
/** Floor-standing tool / equipment. */
const floorTool = (label: string, C: KindDef['C'], size: Sz, collide = false): KindDef => ({ label, group: 'Tools', C, size, y: 0, collide })

export const CATALOG: Record<string, KindDef> = {
  // ---------------- vehicles
  'muscle-car': { label: "'71 Chevelle (mid-restoration)", group: 'Vehicles', C: V.MuscleCar, size: [1.95, 1.4, 5.05] },
  jeep: { label: 'Jeep Wrangler TJ', group: 'Vehicles', C: V.Jeep, size: [1.85, 1.75, 4.2], center: [0, -0.1] },
  roadster: { label: 'Miata NB', group: 'Vehicles', C: V.Roadster, size: [1.68, 1.2, 3.95] },
  'formula-car': { label: 'Formula SAE car (B25)', group: 'Vehicles', C: V.FormulaCar, size: [1.45, 1.25, 2.95] },
  'hot-rod': { label: 'Model A hot rod', group: 'Vehicles', C: V.HotRod, size: [2.0, 1.45, 3.5], center: [0, -0.06] },
  'skid-steer': { label: 'Skid steer', group: 'Vehicles', C: V.SkidSteer, size: [1.8, 2.05, 3.0], center: [0, 0.15] },
  'engine-stand': { label: 'Engine on stand', group: 'Vehicles', C: V.EngineStand, size: [0.85, 1.3, 1.1] },
  'engine-hoist': { label: 'Engine hoist', group: 'Vehicles', C: V.EngineHoist, size: [1.1, 1.9, 1.6], center: [0, 0.2] },
  'panel-stand': { label: 'Panel stand (hood)', group: 'Vehicles', C: V.PanelStand, size: [1.4, 1.5, 0.8] },
  // ---------------- exhibits
  printer3d: { label: 'Prusa MK3S', group: 'Exhibits', C: H.Printer3D, size: [0.8, 1.4, 0.7] },
  'camera-repair': { label: 'Camera repair table', group: 'Exhibits', C: X.CameraRepairTable, size: [1.5, 1.2, 0.8] },
  'skate-rack': { label: 'Skateboard rack', group: 'Exhibits', C: E.SkateRack, size: [2.0, 1.5, 0.6] },
  'tire-rig': { label: 'Tire test rig', group: 'Exhibits', C: E.TireRig, size: [2.2, 1.7, 1.4] },
  'drafting-table': { label: 'Drafting table', group: 'Exhibits', C: H.DraftingTable, size: [2.4, 1.0, 1.4] },
  'scan-station': { label: 'Forensic laser scanner', group: 'Exhibits', C: X.ForensicScanner, size: [1.0, 1.6, 1.0] },
  'case-pile': { label: 'Pelican case pile', group: 'Exhibits', C: X.CasePile, size: [1.7, 0.75, 0.7], center: [0.05, 0.05] },
  'english-wheel': { label: 'English wheel', group: 'Exhibits', C: E.EnglishWheel, size: [1.0, 1.7, 1.1] },
  'photo-backdrop': { label: 'Paper backdrop', group: 'Exhibits', C: H.PhotoBackdrop, size: [3.4, 2.9, 2.3], center: [0, 0.85], collide: false },
  // ---------------- stations / furniture
  'computer-desk': { label: 'L-desk + monitors', group: 'Stations', C: S.ComputerDesk, size: [2.7, 1.2, 2.7], center: [-0.3, 0.95] },
  'electronics-bench': { label: 'Electronics bench', group: 'Stations', C: S.ElectronicsBench, size: [2.0, 1.0, 0.8] },
  'mech-cabinets': { label: 'Garage cabinet wall', group: 'Stations', C: H.MechCabinets, size: [4.54, 2.15, 0.62] },
  'tool-cart': { label: 'Rolling tool box', group: 'Stations', C: H.ToolCart, size: [0.85, 0.95, 0.5] },
  compressor: { label: 'Air compressor', group: 'Stations', C: H.Compressor, size: [1.0, 2.1, 0.75], center: [0.15, 0] },
  'steel-bench': { label: 'Steel bench', group: 'Stations', C: H.SteelBench, size: [1.8, 0.95, 0.7] },
  'air-table': { label: 'Air tool table', group: 'Stations', C: H.AirToolTable, size: [1.6, 0.95, 0.7] },
  sandblaster: { label: 'Blast cabinet', group: 'Stations', C: H.SandBlaster, size: [1.0, 1.8, 0.8] },
  'floor-jack': { label: 'Floor jack', group: 'Stations', C: H.FloorJack, size: [0.35, 0.3, 1.5], center: [0, -0.3], collide: false },
  creeper: { label: 'Creeper', group: 'Stations', C: H.Creeper, size: [0.5, 0.2, 1.0], collide: false },
  'jack-stand': { label: 'Jack stand', group: 'Stations', C: H.JackStand, size: [0.35, 0.5, 0.35], collide: false },
  'weld-table': { label: 'Welding table', group: 'Stations', C: H.WeldTable, size: [1.8, 0.95, 1.0] },
  'weld-screen': { label: 'Welding screen', group: 'Stations', C: H.WeldScreen, size: [1.9, 1.9, 0.5] },
  'wood-bench': { label: 'Woodworking bench', group: 'Stations', C: H.WoodBench, size: [2.4, 2.2, 0.85] },
  'saw-station': { label: 'Saw bench', group: 'Stations', C: H.SawStation, size: [1.8, 0.95, 0.6] },
  'composites-bench': { label: 'Composites bench', group: 'Stations', C: H.CompositesBench, size: [2.4, 2.0, 0.8] },
  'mold-table': { label: 'Wing layup table', group: 'Stations', C: X.WingMold, size: [2.4, 1.2, 1.1] },
  'construction-bench': { label: 'Construction bench + tool wall', group: 'Stations', C: H.ConstructionBench, size: [3.45, 2.65, 0.84], center: [0, -0.045] },
  'bucket-group': { label: 'Buckets', group: 'Stations', C: H.BucketGroup, size: [0.75, 0.4, 0.7], center: [0.02, 0.18] },
  'photo-shelves': { label: 'Photo / video gear wall', group: 'Stations', C: H.PhotoShelves, size: [5.6, 2.3, 0.75] },
  softbox: { label: 'Softbox light', group: 'Stations', C: H.Softbox, size: [0.8, 2.2, 0.8], collide: false },
  'camera-tripod': { label: 'Camera on tripod', group: 'Stations', C: H.CameraTripod, size: [0.85, 1.6, 0.85], collide: false },
  stool: { label: 'Stool', group: 'Stations', C: H.Stool, size: [0.45, 0.7, 0.45], collide: false },
  'grip-cart': { label: 'Grip cart', group: 'Stations', C: H.GripCart, size: [1.15, 1.75, 0.65] },
  'printer-workstation': { label: '3D print bench', group: 'Stations', C: H.PrinterWorkstation, size: [2.2, 2.0, 0.7] },
  'draft-desk': { label: 'Draftsman desk + cubbies', group: 'Stations', C: H.DraftDesk, size: [2.75, 1.9, 0.75], center: [0.03, 0] },
  chair: { label: 'Chair', group: 'Stations', C: H.Chair, size: [0.6, 1.1, 0.6], collide: false },
  'tire-stack': { label: 'Spare tire stack', group: 'Stations', C: H.TireStack, size: [0.42, 0.8, 0.42] },
  // ---------------- tools: mechanic
  wrench: tool('Wrench', T.Wrench, [0.08, 0.02, 0.26]),
  'wrench-set': tool('Combination wrench set', T.WrenchSet, [0.44, 0.02, 0.24]),
  ratchet: tool('Ratchet', T.Ratchet, [0.06, 0.04, 0.22]),
  'socket-case': tool('Socket set', T.SocketCase, [0.4, 0.1, 0.28]),
  'torque-wrench': tool('Torque wrench', T.TorqueWrench, [0.06, 0.04, 0.5]),
  'breaker-bar': tool('Breaker bar', T.BreakerBar, [0.06, 0.04, 0.6]),
  screwdriver: tool('Screwdriver', T.Screwdriver, [0.06, 0.04, 0.24]),
  'screwdriver-set': tool('Screwdriver set', T.ScrewdriverSet, [0.3, 0.13, 0.08]),
  pliers: tool('Pliers', T.Pliers, [0.08, 0.02, 0.2]),
  'vise-grip': tool('Locking pliers', T.ViseGrip, [0.08, 0.02, 0.24]),
  'tin-snips': tool('Tin snips', T.TinSnips, [0.08, 0.02, 0.24]),
  'pry-bar': tool('Pry bar', T.PryBar, [0.06, 0.03, 0.5]),
  'dead-blow': tool('Dead blow hammer', T.DeadBlow, [0.16, 0.07, 0.32]),
  'ball-peen': tool('Ball peen hammer', T.BallPeen, [0.12, 0.04, 0.34]),
  hammer: tool('Claw hammer', G.HammerBench, [0.17, 0.05, 0.34]),
  'angle-grinder': tool('Angle grinder', T.AngleGrinder, [0.14, 0.07, 0.32]),
  'die-grinder': tool('Die grinder', T.DieGrinder, [0.05, 0.04, 0.26]),
  'air-chisel': tool('Air hammer / chisel', T.AirChisel, [0.06, 0.08, 0.36]),
  'impact-gun': tool('Impact wrench', T.ImpactGun, [0.08, 0.23, 0.26]),
  'air-ratchet': tool('Air ratchet', T.AirRatchet, [0.05, 0.04, 0.28]),
  'air-hose': tool('Air hose', T.AirHose, [0.34, 0.07, 0.34]),
  multimeter: tool('Multimeter', T.Multimeter, [0.12, 0.05, 0.4]),
  caliper: tool('Calipers', T.Caliper, [0.07, 0.02, 0.25]),
  // ---------------- tools: wood
  drill: tool('Cordless drill', T.Drill, [0.08, 0.27, 0.26]),
  'impact-driver': tool('Impact driver', T.ImpactDriver, [0.08, 0.26, 0.2]),
  'circular-saw': tool('Circular saw', T.CircularSaw, [0.22, 0.27, 0.36]),
  router: tool('Router', T.Router, [0.2, 0.28, 0.16]),
  'belt-sander': tool('Belt sander', T.BeltSander, [0.12, 0.17, 0.3]),
  'orbital-sander': tool('Orbital sander', T.OrbitalSander, [0.13, 0.14, 0.18]),
  jigsaw: tool('Jigsaw', T.Jigsaw, [0.08, 0.17, 0.3]),
  'miter-saw': tool('Mitre saw', T.MiterSaw, [0.55, 0.5, 0.5]),
  mallet: tool('Mallet', T.Mallet, [0.14, 0.07, 0.34]),
  chisel: tool('Chisels', T.Chisel, [0.06, 0.03, 0.26]),
  'hand-saw': tool('Hand saw', G.HandSawBench, [0.19, 0.03, 0.67]),
  clamp: tool('Bar clamp', G.ClampBench, [0.12, 0.05, 0.54]),
  'tape-measure': tool('Tape measure', G.TapeBench, [0.11, 0.05, 0.09]),
  'speed-square': tool('Speed square', G.SpeedSquareBench, [0.19, 0.03, 0.18]),
  level: tool('Level', G.LevelBench, [0.06, 0.035, 0.61]),
  'hand-plane': tool('Hand plane', T.HandPlane, [0.08, 0.1, 0.26]),
  file: tool('File', T.FileTool, [0.06, 0.03, 0.3]),
  // ---------------- tools: metal / welding
  'wire-brush': tool('Wire brush', T.WireBrush, [0.06, 0.04, 0.26]),
  'chipping-hammer': tool('Chipping hammer', T.ChippingHammer, [0.18, 0.04, 0.3]),
  'mag-square': tool('Welding magnet', T.MagSquare, [0.14, 0.03, 0.14]),
  'weld-clamp': tool('Welding clamp', T.WeldClamp, [0.1, 0.03, 0.26]),
  gloves: tool('Gloves', T.Gloves, [0.18, 0.04, 0.3]),
  'safety-glasses': tool('Safety glasses', T.SafetyGlasses, [0.16, 0.06, 0.14]),
  'weld-helmet': tool('Welding helmet', T.WeldHelmet, [0.26, 0.3, 0.28]),
  'mig-welder': floorTool('MIG welder', T.MigWelder, [0.5, 1.2, 0.9], true),
  'tig-welder': floorTool('TIG welder', T.TigWelder, [0.5, 1.4, 1.0], true),
  'plasma-cutter': floorTool('Plasma cutter', T.PlasmaCutter, [0.4, 1.0, 0.6], true),
  'oxy-cart': floorTool('Oxy-acetylene torch', T.OxyCart, [0.6, 1.45, 0.5], true),
  // ---------------- tools: electronics
  'soldering-iron': tool('Soldering station', T.SolderingIron, [0.2, 0.2, 0.18]),
  // ---------------- tools: composites
  'resin-jug': tool('Epoxy resin', T.ResinJug, [0.26, 0.34, 0.26]),
  'mixing-cups': tool('Mixing cups', T.MixingCups, [0.18, 0.16, 0.14]),
  shears: tool('Fabric shears', T.Shears, [0.08, 0.02, 0.24]),
  roller: tool('Laminating roller', T.Roller, [0.1, 0.04, 0.3]),
  'carbon-roll': tool('Carbon fiber roll', T.CarbonRoll, [0.62, 0.14, 0.5]),
  // ---------------- tools: construction / landscape (floor)
  wheelbarrow: floorTool('Wheelbarrow', C.Wheelbarrow, [0.7, 0.68, 1.6], true),
  'plate-compactor': floorTool('Plate compactor', C.PlateCompactor, [0.5, 0.95, 1.02], true),
  bucket: floorTool('Bucket', T.Bucket, [0.32, 0.4, 0.32]),
  'concrete-saw': { ...floorTool('Concrete saw', P.ConcreteSaw, [0.9, 0.42, 0.36]), center: [0, -0.02] },
  jackhammer: floorTool('Jackhammer', P.Jackhammer, [0.62, 1.05, 0.42], true),
  rototiller: { ...floorTool('Rototiller', P.Rototiller, [0.66, 1.0, 1.72], true), center: [0, -0.34] },
  // ---------------- hanging tools (wall items; size = drawn [w, h, depth])
  chainsaw: hung('Chainsaw', C.Chainsaw, [0.91, 0.3, 0.26]),
  'leaf-blower': hung('Leaf blower', C.LeafBlower, [1.2, 0.52, 0.3]),
  'hedge-trimmer': hung('Hedge trimmer', C.HedgeTrimmer, [1.08, 0.21, 0.24]),
  'weed-eater': hung('String trimmer', C.WeedEater, [0.37, 1.73, 0.22]),
  shovel: hung('Shovel', C.Shovel, [0.24, 1.47, 0.08]),
  rake: hung('Bow rake', C.Rake, [0.4, 1.64, 0.14]),
  pickaxe: hung('Pickaxe', C.Pickaxe, [0.64, 0.96, 0.08]),
  sledgehammer: hung('Sledgehammer', C.Sledgehammer, [0.21, 0.93, 0.08]),
  'worm-saw': hung('Worm-drive circular saw', P.CircularSaw, [0.56, 0.33, 0.22]),
  'power-drill': hung('Cordless drill', P.PowerDrill, [0.3, 0.27, 0.11]),
  'framing-hammer': hung('Framing hammer', P.FramingHammer, [0.21, 0.42, 0.06]),
  'drilling-hammer': hung('Drilling hammer', P.DrillingHammer, [0.16, 0.31, 0.07]),
  'hang-hammer': hung('Claw hammer', G.HammerHung, [0.17, 0.34, 0.06]),
  'hang-mallet': hung('Rubber mallet', G.MalletHung, [0.12, 0.34, 0.08]),
  'hang-saw': hung('Hand saw', G.HandSawHung, [0.19, 0.67, 0.05]),
  'hang-square': hung('Speed square', G.SpeedSquareHung, [0.19, 0.18, 0.04]),
  'hang-level': hung('Level', G.LevelHung, [0.61, 0.07, 0.05]),
  'hang-clamp': hung('Bar clamp', G.ClampHung, [0.12, 0.54, 0.07]),
  'chisel-rack': hung('Chisel set', G.ChiselRack, [0.22, 0.29, 0.06]),
  'screwdriver-rack': hung('Screwdriver set', G.ScrewdriverRack, [0.26, 0.25, 0.06]),
  'hang-tape': hung('Tape measure', G.TapeHung, [0.11, 0.09, 0.05]),
  // ---------------- tools: photo / video
  'cine-camera': tool('Cinema camera', T.CineCamera, [0.14, 0.24, 0.24]),
  camera: tool('Mirrorless camera', T.Camera, [0.14, 0.1, 0.14]),
  lens: tool('Lens', T.Lens, [0.08, 0.14, 0.08]),
  gimbal: tool('Gimbal', T.Gimbal, [0.12, 0.38, 0.14]),
  drone: tool('Drone', T.Drone, [0.36, 0.1, 0.3]),
  'video-light': tool('LED panel', T.VideoLight, [0.32, 0.05, 0.2]),
  'pelican-case': tool('Hard case', T.PelicanCase, [0.5, 0.2, 0.4]),
  backpack: tool('Camera backpack', T.Backpack, [0.34, 0.5, 0.26]),
  tripod: tool('Tripod', T.Tripod, [0.12, 0.1, 0.8]),
  // ---------------- decor
  crate: { label: 'Crate', group: 'Decor', C: D.Crate, size: [1.0, 1.0, 1.0] },
  barrel: { label: 'Barrel', group: 'Decor', C: D.Barrel, size: [0.62, 0.92, 0.62] },
  cone: { label: 'Traffic cone', group: 'Decor', C: D.Cone3, size: [0.42, 0.66, 0.42], collide: false },
  pallet: { label: 'Pallet', group: 'Decor', C: D.Pallet, size: [1.2, 0.13, 1.0], collide: false },
  'pallet-rack': { label: 'Pallet rack', group: 'Decor', C: D.PalletRack, size: [2.9, 3.2, 1.0] },
  extinguisher: { label: 'Fire extinguisher', group: 'Decor', C: D.Extinguisher, size: [0.25, 0.7, 0.25], collide: false },
  'zone-sign': { label: 'Hanging zone sign', group: 'Decor', C: D.ZoneSign, size: [3.0, 0.8, 0.1], y: 3.8, collide: false },
  bollard: { label: 'Bollard', group: 'Decor', C: D.Bollard, size: [0.26, 1.1, 0.26] },
  // ---------------- wall
  sticker: { label: 'Logo sticker', group: 'Wall', C: D.Sticker, size: [0.6, 0.45, 0.02], wall: true },
  flag: { label: 'Flag', group: 'Wall', C: D.Flag, size: [2.6, 1.6, 0.06], wall: true },
  poster: { label: 'Poster', group: 'Wall', C: D.Poster, size: [1.5, 2.0, 0.06], wall: true },
  banner: { label: 'Banner', group: 'Wall', C: D.Banner, size: [1.6, 4.0, 0.06], wall: true },
  title: { label: 'Wall title', group: 'Wall', C: D.WallTitle, size: [6, 1.4, 0.02], wall: true },
  pegboard: { label: 'Pegboard', group: 'Wall', C: D.Pegboard, size: [2.3, 1.1, 0.04], wall: true },
  sign: { label: 'Sign', group: 'Wall', C: D.Sign, size: [1.3, 0.55, 0.03], wall: true },
  'us-flag': { label: 'US flag (vertical)', group: 'Wall', C: USFlag, size: [US_FLAG_W, US_FLAG_H, 0.2], wall: true },
}

export function kindDef(kind: string): KindDef {
  return CATALOG[kind] ?? CATALOG.crate
}

export function collides(kind: string): boolean {
  const d = kindDef(kind)
  if (d.wall) return false
  return d.collide ?? d.size[1] > 0.3
}
