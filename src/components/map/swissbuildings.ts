import * as THREE from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MercatorCoordinate, type CustomLayerInterface, type Map as MapLibreMap } from "maplibre-gl";
import { fromEcef, toEcef } from "./geodesy";

/**
 * Real roof shapes from swissBUILDINGS3D (swisstopo, open data).
 * The tiles hold absolute heights, while the map is flat. Each building is therefore lowered by the
 * height of its own terrain point, so that it stands on the map wherever it is in Switzerland.
 */
const ROOT = "https://3d.geo.admin.ch/ch.swisstopo.swissbuildings3d.3d/v1/tileset.json";
const RADIANS = Math.PI / 180;
/** A tile covers about 120 m, so this keeps a few neighbourhoods. */
const MAX_TILES = 800;
const RADIUS = 1000;
const MIN_ZOOM = 14.6;

const EARTH = 6_371_000;
/** The simple blocks step aside in rings, because each step redraws them. */
const RING = 250;

interface TileNode {
  /** region: west, south, east, north in radians. box: centre and three half axes in earth-centred metres. */
  boundingVolume: { region?: number[]; box?: number[] };
  content?: { uri?: string; url?: string };
  children?: TileNode[];
}
interface Tile {
  mesh: THREE.Mesh;
  origin: MercatorCoordinate;
  lastUsed: number;
}

/** Metres from the place to the nearest edge of the tile. Never too far, at most a little too near. */
function distanceTo({ region, box }: TileNode["boundingVolume"], lon: number, lat: number): number {
  if (region) {
    const [west, south, east, north] = region as [number, number, number, number];
    const x = Math.max(west - lon, 0, lon - east) * EARTH * Math.cos(lat);
    return Math.hypot(x, Math.max(south - lat, 0, lat - north) * EARTH);
  }
  if (!box) return 0;
  const [x, y, z] = toEcef(lon, lat, 500);
  return Math.max(0, Math.hypot(box[0]! - x, box[1]! - y, box[2]! - z) - Math.hypot(...box.slice(3, 12)));
}

export class SwissBuildingsLayer implements CustomLayerInterface {
  readonly id = "swissbuildings";
  readonly type = "custom" as const;
  readonly renderingMode = "3d" as const;
  /** Called when every roof in a circle is there, so the simple blocks can step aside in it. */
  onCovered: (center: [lng: number, lat: number], radius: number) => void = () => {};

  private map!: MapLibreMap;
  private renderer!: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.Camera();
  private readonly draco = new DRACOLoader().setDecoderPath("/draco/");
  private readonly loader = new GLTFLoader().setDRACOLoader(this.draco);
  private readonly material = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  private readonly tilesets = new Map<string, Promise<TileNode>>();
  /** Null while a tile is on its way or cannot be shown. */
  private readonly tiles = new Map<string, Tile | null>();
  private readonly abort = new AbortController();
  private run = 0;

  onAdd(map: MapLibreMap, gl: WebGLRenderingContext | WebGL2RenderingContext) {
    this.map = map;
    this.renderer = new THREE.WebGLRenderer({ canvas: map.getCanvas(), context: gl as WebGL2RenderingContext });
    this.renderer.autoClear = false;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0xc3cbd6, 2.3));
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.1);
    sun.position.set(-0.6, -0.8, 0.9); // Afternoon light from the south-west: x is east, y is north.
    this.scene.add(sun);
    map.on("moveend", this.update);
    void this.update();
  }

  onRemove() {
    this.map.off("moveend", this.update);
    this.abort.abort();
    for (const tile of this.tiles.values()) if (tile) tile.mesh.geometry.dispose();
    this.material.dispose();
    this.draco.dispose();
    this.renderer.dispose();
  }

  render(_gl: WebGLRenderingContext | WebGL2RenderingContext, input: { defaultProjectionData: { mainMatrix: ArrayLike<number> } }) {
    // Everything is placed relative to the map centre. Graphics cards lose centimetres on large numbers.
    const center = MercatorCoordinate.fromLngLat(this.map.getCenter());
    const unit = center.meterInMercatorCoordinateUnits();
    for (const tile of this.tiles.values()) {
      if (tile) tile.mesh.position.set((tile.origin.x - center.x) / unit, (center.y - tile.origin.y) / unit, 0);
    }
    const local = new THREE.Matrix4().makeTranslation(center.x, center.y, 0).scale(new THREE.Vector3(unit, -unit, unit));
    this.camera.projectionMatrix.fromArray(Array.from(input.defaultProjectionData.mainMatrix)).multiply(local);
    this.renderer.resetState();
    this.renderer.render(this.scene, this.camera);
  }

  private tileset(url: string): Promise<TileNode> {
    let pending = this.tilesets.get(url);
    if (!pending) {
      pending = fetch(url, { signal: this.abort.signal }).then(async (response) => {
        if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
        return ((await response.json()) as { root: TileNode }).root;
      });
      pending.catch(() => this.tilesets.delete(url));
      this.tilesets.set(url, pending);
    }
    return pending;
  }

  private async collect(node: TileNode, base: string, lon: number, lat: number, found: Map<string, number>): Promise<void> {
    const distance = distanceTo(node.boundingVolume, lon, lat);
    if (distance > RADIUS) return;
    const uri = node.content?.uri ?? node.content?.url;
    const jobs: Promise<void>[] = [];
    if (uri) {
      const url = new URL(uri, base).href;
      if (new URL(url).pathname.endsWith(".json")) jobs.push(this.tileset(url).then((root) => this.collect(root, url, lon, lat, found)));
      else found.set(url, distance);
    }
    for (const child of node.children ?? []) jobs.push(this.collect(child, base, lon, lat, found));
    await Promise.all(jobs);
  }

  private readonly update = async () => {
    if (this.map.getZoom() < MIN_ZOOM) return;
    const run = ++this.run;
    const center = this.map.getCenter();
    try {
      const found = new Map<string, number>();
      await this.collect(await this.tileset(ROOT), ROOT, center.lng * RADIANS, center.lat * RADIANS, found);
      if (run !== this.run || this.abort.signal.aborted) return;
      const waiting = new Map([...found].filter(([url]) => {
        const tile = this.tiles.get(url);
        if (tile) tile.lastUsed = run;
        return tile === undefined;
      }).sort((a, b) => a[1] - b[1]));
      const queue = [...waiting.keys()];
      let covered = 0;
      const showProgress = () => {
        const reached = Math.min(RADIUS, ...waiting.values());
        if (run !== this.run || (reached < covered + RING && waiting.size > 0)) return;
        covered = reached;
        this.onCovered([center.lng, center.lat], reached);
      };
      const work = async () => {
        for (let url = queue.shift(); url && run === this.run; url = queue.shift()) {
          await this.loadTile(url, run);
          waiting.delete(url);
          showProgress();
        }
      };
      if (queue.length === 0) showProgress();
      await Promise.all(Array.from({ length: 10 }, work));
      this.dropOldTiles();
    } catch (error) {
      // The simple blocks stay visible, so a missing 3D service only costs the roof shapes.
      if (!this.abort.signal.aborted) console.warn("swissBUILDINGS3D is not available", error);
    }
  };

  private dropOldTiles() {
    const loaded = [...this.tiles].filter((entry): entry is [string, Tile] => entry[1] !== null);
    loaded.sort((a, b) => a[1].lastUsed - b[1].lastUsed);
    for (const [url, { mesh }] of loaded.slice(0, Math.max(0, loaded.length - MAX_TILES))) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      this.tiles.delete(url);
    }
  }

  private async loadTile(url: string, run: number): Promise<void> {
    this.tiles.set(url, null);
    try {
      const response = await fetch(url, { signal: this.abort.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { mesh, origin } = await this.build(await response.arrayBuffer());
      if (this.abort.signal.aborted) return mesh.geometry.dispose();
      this.scene.add(mesh);
      this.tiles.set(url, { mesh, origin, lastUsed: run });
      this.map.triggerRepaint();
    } catch (error) {
      if (!this.abort.signal.aborted) console.warn("A building tile could not be shown", url, error);
    }
  }

  /** Unpacks one b3dm tile: a small header, tables in JSON, then a glTF model. */
  private async build(buffer: ArrayBuffer): Promise<{ mesh: THREE.Mesh; origin: MercatorCoordinate }> {
    const header = new DataView(buffer);
    const featureJson = header.getUint32(12, true);
    const featureBinary = header.getUint32(16, true);
    const batchJson = header.getUint32(20, true);
    const batchBinary = header.getUint32(24, true);
    const readJson = (start: number, length: number) => JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, start, length)) || "{}");
    const center = (readJson(28, featureJson).RTC_CENTER ?? [0, 0, 0]) as [number, number, number];
    const batch = readJson(28 + featureJson + featureBinary, batchJson) as { GELAENDEPUNKT?: number[]; DACH_MAX?: number[] };
    const gltf = await this.loader.parseAsync(buffer.slice(28 + featureJson + featureBinary + batchJson + batchBinary), "");
    gltf.scene.updateMatrixWorld(true);

    const points: number[] = [];
    const batchIds: number[] = [];
    const vertex = new THREE.Vector3();
    gltf.scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const geometry = (object.geometry.index ? object.geometry.toNonIndexed() : object.geometry) as THREE.BufferGeometry;
      const position = geometry.getAttribute("position");
      const ids = geometry.getAttribute("_batchid") ?? geometry.getAttribute("_BATCHID");
      for (let i = 0; i < position.count; i++) {
        vertex.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
        // glTF is y-up, 3D Tiles are z-up.
        points.push(...fromEcef(vertex.x + center[0], -vertex.z + center[1], vertex.y + center[2]));
        batchIds.push(ids ? Math.round(ids.getX(i)) : 0);
      }
      geometry.dispose();
      object.geometry.dispose();
    });

    // Tiles use ellipsoid heights, the attributes use sea level. The highest point of each roof links both.
    const top = new Map<number, number>();
    const bottom = new Map<number, number>();
    batchIds.forEach((id, i) => {
      const height = points[i * 3 + 2]!;
      top.set(id, Math.max(top.get(id) ?? -Infinity, height));
      bottom.set(id, Math.min(bottom.get(id) ?? Infinity, height));
    });
    const ground = new Map([...top].map(([id, highest]) => {
      const terrain = batch.GELAENDEPUNKT?.[id];
      const roof = batch.DACH_MAX?.[id];
      return [id, terrain && roof && roof > terrain ? highest - (roof - terrain) : bottom.get(id)!];
    }));

    const [lon, lat] = fromEcef(...center);
    const origin = MercatorCoordinate.fromLngLat([lon / RADIANS, lat / RADIANS]);
    const unit = origin.meterInMercatorCoordinateUnits();
    const positions = new Float32Array(points.length);
    batchIds.forEach((id, i) => {
      const point = MercatorCoordinate.fromLngLat([points[i * 3]! / RADIANS, points[i * 3 + 1]! / RADIANS]);
      positions[i * 3] = (point.x - origin.x) / unit;
      positions[i * 3 + 1] = (origin.y - point.y) / unit;
      positions[i * 3 + 2] = Math.max(0, points[i * 3 + 2]! - ground.get(id)!);
    });
    return { mesh: new THREE.Mesh(paint(positions), this.material), origin };
  }
}

const WALL = new THREE.Color("#ffffff");
const FLAT_ROOF = new THREE.Color("#dcdfe4");
const PITCHED_ROOF = new THREE.Color("#d9a890");

/** Colours each triangle by its slope: upright is wall, level is a flat roof, the rest is a pitched roof. */
function paint(positions: Float32Array): THREE.BufferGeometry {
  const colors = new Float32Array(positions.length);
  const [a, b, c, normal] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  for (let i = 0; i < positions.length; i += 9) {
    a.fromArray(positions, i);
    b.fromArray(positions, i + 3).sub(a);
    c.fromArray(positions, i + 6).sub(a);
    const slope = Math.abs(normal.crossVectors(b, c).normalize().z);
    const color = slope < 0.25 ? WALL : slope > 0.985 ? FLAT_ROOF : PITCHED_ROOF;
    for (let k = 0; k < 9; k += 3) color.toArray(colors, i + k);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
