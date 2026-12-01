import {
  AmbientLight, BoxGeometry, CapsuleGeometry, Color, DirectionalLight, Group,
  Mesh, MeshStandardMaterial, OrthographicCamera, Scene, SphereGeometry,
  Vector3, WebGLRenderer,
} from 'three';

const gold = '#ffc554';

export function createCurtainMascot(canvas) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  const scene = new Scene();
  const camera = new OrthographicCamera(-4, 4, 2.5, -2.5, .1, 30);
  camera.position.z = 10;
  scene.add(new AmbientLight('#e5ccff', 2));
  for (const [color, power, x, y, z] of [
    ['#fff1bc', 3, -3, 5, 5], ['#e884ff', 2, 4, 2, -3],
  ]) {
    const light = new DirectionalLight(color, power);
    light.position.set(x, y, z);
    scene.add(light);
  }

  const materials = new Map();
  const sphere = new SphereGeometry(1, 22, 16);
  const capsule = new CapsuleGeometry(.5, 1, 6, 12);
  const box = new BoxGeometry(1, 1, 1);
  function mesh(parent, color, shape = sphere) {
    if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color: new Color(color), roughness: .62 }));
    const piece = new Mesh(shape, materials.get(color));
    parent.add(piece);
    return piece;
  }
  function oval(parent, color, x, y, z, width, height, depth) {
    const piece = mesh(parent, color);
    piece.position.set(x, y, z);
    piece.scale.set(width, height, depth);
    return piece;
  }
  const skin = '#dd895d', hair = '#3b201e', teal = '#087e78', dark = '#292344';
  const boy = new Group();
  scene.add(boy);
  const torso = new Group();
  boy.add(torso);
  oval(torso, teal, 0, .56, 0, .25, .31, .17);
  oval(torso, gold, 0, .44, .14, .23, .055, .052);
  oval(torso, '#fff1cb', 0, .74, .133, .14, .09, .058);
  oval(torso, '#713cb1', 0, .72, .18, .105, .056, .04);
  for (const y of [.51, .60]) oval(torso, gold, 0, y, .177, .024, .024, .018);

  const head = new Group();
  head.position.set(0, .82, 0);
  torso.add(head);
  oval(head, skin, 0, .22, 0, .325, .318, .28);
  oval(head, hair, 0, .36, -.055, .329, .252, .268);
  for (const side of [-1, 1]) {
    oval(head, skin, .315 * side, .20, 0, .062, .086, .056);
    oval(head, '#ef947e', .32 * side, .20, .039, .031, .046, .018);
    oval(head, '#eb8b78', .207 * side, .153, .217, .065, .038, .022);
  }
  for (const [x, y, tilt] of [[-.19,.415,.45],[-.095,.46,.5],[.025,.49,.6],[.16,.445,.42]]) {
    const tuft = oval(head, hair, x, y, .176, .125, .105, .111);
    tuft.rotation.z = tilt;
  }
  const hat = oval(head, '#5e2f8f', .03, .558, -.035, .273, .105, .215);
  hat.rotation.z = -.16;
  for (const x of [-.13, 0, .13]) {
    const stitch = mesh(head, gold, box);
    stitch.position.set(x + .03, .575 - x * .16, .157);
    stitch.scale.set(.041, .041, .022);
    stitch.rotation.z = Math.PI / 4;
  }
  const eyes = [-1, 1].map(side => {
    const eye = new Group();
    eye.position.set(side * .119, .248, .24);
    head.add(eye);
    oval(eye, '#fff9e7', 0, 0, 0, .076, .086, .038);
    const iris = oval(eye, '#52321f', .014, -.006, .034, .042, .055, .017);
    oval(eye, '#fff', .024, .017, .049, .014, .015, .007);
    oval(head, hair, side * .12, .355, .23, .071, .019, .02).rotation.z = side * .11;
    return { eye, iris };
  });
  oval(head, '#ef9f72', 0, .186, .276, .047, .04, .049);
  oval(head, '#663129', 0, .108, .242, .081, .037, .023);
  oval(head, '#fff2e0', 0, .121, .263, .056, .012, .008);
  oval(head, '#db6a73', 0, .094, .26, .038, .01, .008);

  const vector = new Vector3();
  const up = new Vector3(0, 1, 0);
  function segment(piece, start, end, radius) {
    vector.subVectors(end, start);
    piece.position.copy(start).addScaledVector(vector, .5);
    piece.quaternion.setFromUnitVectors(up, vector.clone().normalize());
    piece.scale.set(radius * 2, vector.length() / 2 + radius * .6, radius * 2);
  }
  const limbs = [-1, 1].map(side => ({
    side,
    thigh: mesh(boy, dark, capsule), shin: mesh(boy, dark, capsule),
    shoe: oval(boy, '#693d38', 0, 0, 0, .102, .063, .151),
    sole: oval(boy, gold, 0, 0, 0, .105, .022, .152),
    sleeve: mesh(boy, teal, capsule), forearm: mesh(boy, skin, capsule),
    hand: oval(boy, skin, 0, 0, 0, .066, .073, .06),
  }));
  const rope = Array.from({ length: 13 }, () => mesh(scene, gold, capsule));
  const floor = oval(scene, '#39114d', 0, 0, -.05, .31, .036, .11);
  const position = torso.position;
  const point = (x, y, z = 0) => new Vector3(x, y, z);
  let viewWidth = 8;
  let width = 0, height = 0;

  function draw(host, frame) {
    const { clientWidth: nextWidth, clientHeight: nextHeight } = host;
    if (!nextWidth || !nextHeight) return;
    if (nextWidth !== width || nextHeight !== height) {
      width = nextWidth;
      height = nextHeight;
      viewWidth = width / height * 5;
      camera.left = -viewWidth / 2;
      camera.right = viewWidth / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    }

    const { travel, phase, seconds, effort } = frame;
    const edge = (1 - travel) * viewWidth / 2;
    const walk = seconds * 23;
    const offset = Math.min(.52, viewWidth * .115);
    boy.position.set(edge - offset, -2.24, .65);
    boy.rotation.y = phase === 'opening' ? .33 : .45;
    floor.position.set(boy.position.x, -2.27, .2);
    position.y = .035 * Math.abs(Math.sin(walk));
    torso.rotation.z = effort * .13 * (phase === 'opening' ? 1 : -1);
    head.rotation.y = Math.sin(seconds * 6) * .13;
    head.rotation.z = Math.sin(walk) * .065;
    for (const { eye, iris } of eyes) {
      eye.scale.y = 1 - .93 * Math.pow(Math.max(0, Math.cos((seconds - .13) * 12)), 48);
      iris.position.x = phase === 'opening' ? .023 : .009;
    }
    const gripX = .34 + Math.sin(seconds * 14) * .052;
    const gripY = .72 - effort * .17;
    for (const limb of limbs) {
      const side = limb.side;
      const step = Math.sin(walk + (side === 1 ? Math.PI : 0)) * .145;
      const foot = point(side * .115 + step, .075 + Math.max(0, step) * .52, side * .067);
      const hip = point(side * .103, .38 + position.y, 0);
      const knee = point((foot.x + hip.x) / 2 + .037 * effort, .23 + foot.y * .28, .065);
      segment(limb.thigh, hip, knee, .075);
      segment(limb.shin, knee, foot, .066);
      limb.shoe.position.copy(foot).z += .09;
      limb.sole.position.copy(limb.shoe.position).y -= .046;
      const shoulder = point(side * .20, .72 + position.y, .014);
      const hand = point(gripX - .045 * side, gripY + side * .077, .35 + .028 * side);
      const elbow = point((shoulder.x + hand.x) / 2, (shoulder.y + hand.y) / 2 - .081, .22 + side * .046);
      segment(limb.sleeve, shoulder, elbow, .065);
      segment(limb.forearm, elbow, hand, .045);
      limb.hand.position.copy(hand);
    }
    boy.updateMatrixWorld();
    const grip = boy.localToWorld(point(gripX, gripY, .35));
    const trackX = edge + .05;
    const anchor = point(trackX, 2.43, grip.z - .12);
    const looseEnd = point(grip.x + .15 * Math.sin(seconds * 9), grip.y - .24, grip.z);
    function ropePoint(t) {
      if (t < .84) {
        const u = t / .84;
        return anchor.clone().lerp(grip, u).add(point(Math.sin(u * Math.PI) * .13 * (1 - effort), 0, 0));
      }
      return grip.clone().lerp(looseEnd, (t - .84) / .16);
    }
    rope.forEach((piece, i) => segment(piece, ropePoint(i / rope.length), ropePoint((i + 1) / rope.length), .018));
    renderer.render(scene, camera);
  }

  return {
    draw,
    dispose() {
      for (const material of materials.values()) material.dispose();
      for (const geometry of [sphere, capsule, box]) geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
