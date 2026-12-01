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
  scene.add(new AmbientLight('#edd7ff', 1.55));
  for (const [color, power, x, y, z] of [
    ['#fff1bc', 3.15, -3, 5, 5], ['#e884ff', 3.1, 4, 2, -3], ['#79e7ff', 1.25, 3, 1, 4],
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
    if (!materials.has(color)) materials.set(color, new MeshStandardMaterial({ color: new Color(color), roughness: color === gold ? .28 : color === '#fff' ? .22 : .53, metalness: color === gold ? .36 : 0 }));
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
  const skin = '#f3ad8e', hair = '#251923', jacket = '#df5295', denim = '#3c62a6';
  const girl = new Group();
  scene.add(girl);
  const torso = new Group();
  girl.add(torso);
  oval(torso, jacket, 0, .55, 0, .245, .292, .169);
  oval(torso, '#fff0e7', 0, .65, .144, .106, .13, .055);
  oval(torso, '#cf3f88', 0, .4, .003, .252, .101, .164);
  oval(torso, '#f481b2', 0, .443, .095, .236, .047, .095);
  for (const side of [-1, 1]) {
    const lapel = oval(torso, '#ff9dc1', side*.109, .689, .157, .064, .113, .033);
    lapel.rotation.z = side*.28;
    oval(torso, '#fe98bb', side*.18, .705, .047, .105, .078, .112);
    const pocket = oval(torso, '#f273ac', side*.139, .51, .147, .064, .051, .018);
    pocket.rotation.z = side*.20;
  }
  for (const y of [.505, .575]) oval(torso, gold, 0, y, .17, .021, .023, .015);
  for (let i = 0; i < 5; i++) {
    const angle = i*Math.PI*2/5;
    const petal = oval(torso, '#fff1d3', .145 + Math.cos(angle)*.025, .59 + Math.sin(angle)*.025, .165, .018,.018,.013);
    petal.rotation.z = angle;
  }
  oval(torso, gold, .145, .59, .18, .018, .018, .012);

  const head = new Group();
  head.position.set(0, .83, 0);
  head.scale.setScalar(1.12);
  torso.add(head);
  oval(head, hair, 0, .274, -.077, .337, .339, .28);
  oval(head, skin, 0, .206, .026, .309, .298, .265);
  const buns = [];
  for (const side of [-1, 1]) {
    oval(head, skin, .302 * side, .196, .014, .055, .075, .058);
    oval(head, '#ea8b86', .31 * side, .195, .052, .027, .043, .015);
    oval(head, '#f9c669', .312 * side, .143, .071, .022, .023, .016);
    oval(head, '#f88697', .204 * side, .145, .224, .068, .045, .026);
    oval(head, skin, .17 * side, .139, .224, .067, .049, .035);
    const sideLock = oval(head, hair, .276*side, .32, .11, .063,.196,.116);
    sideLock.rotation.z = -.21*side;
    const bun = new Group();
    bun.position.set(.265 * side, .475, -.074);
    head.add(bun);
    buns.push({ bun, side });
    oval(bun, hair, .049*side,.071,0,.151,.145,.133);
    oval(bun, '#3c2632', .056*side,.098,.061,.121,.107,.085);
    for (const shift of [-.05, 0, .05]) {
      const strand = oval(bun, '#4d3040', .071*side + shift,.105,.119,.028,.068,.011);
      strand.rotation.z = side*.6 + shift*4;
    }
    const knot = oval(bun, gold, -.008*side,.016,.117,.052,.043,.03);
    knot.rotation.z = side*.31;
    for (const wing of [-1, 1]) {
      const ribbon = oval(bun, '#ff75a9', wing*.058-.008*side,.026,.107,.069,.037,.022);
      ribbon.rotation.z = wing*.43;
      const tail = oval(bun, '#ef4f9b', wing*.035-.008*side,-.045,.105,.022,.061,.013);
      tail.rotation.z = wing*.42;
    }
    oval(bun, '#ffda8c', -.008*side,.023,.143,.025,.026,.014);
  }
  for (const [x,y,z,w,h,d,tilt] of [
    [-.125,.456,.158,.178,.106,.113,.47],
    [-.044,.488,.15,.19,.093,.113,.35],
    [.083,.502,.132,.171,.089,.12,.16],
    [.214,.438,.12,.105,.106,.11,-.38],
  ]) {
    oval(head, hair, x,y,z,w,h,d).rotation.z = tilt;
    oval(head, '#49303a', x+.008,y+.040,z+.073,w*.79,h*.28,d*.30).rotation.z = tilt;
  }
  const eyes = [-1, 1].map(side => {
    const eye = new Group();
    eye.position.set(side * .117, .241, .246);
    head.add(eye);
    oval(eye, '#673438', 0, .011, 0, .089, .095, .039);
    oval(eye, '#fff8ec', 0, -.003, .011, .085, .087, .037);
    for (let i = 0; i < 3; i++) {
      const lash = oval(eye, hair, side*(.047+i*.015), .070-i*.014, .024, .012, .023, .009);
      lash.rotation.z = -side*(.29+i*.23);
    }
    const iris = new Group();
    iris.position.set(.014, -.006, .032);
    eye.add(iris);
    oval(iris, '#207b84', 0, 0, 0, .052, .063, .022);
    oval(iris, '#5ec8bd', .002, -.015, .021, .036, .04, .009);
    oval(iris, '#27162e', .002, .001, .029, .025, .038, .012);
    oval(iris, '#fff', .013, .022, .046, .016, .017, .008);
    oval(iris, '#fff3cb', -.014, -.018, .040, .007, .008, .005);
    const brow = oval(head, hair, side * .12, .355, .23, .071, .019, .02);
    return { eye, iris, brow, side };
  });
  oval(head, '#ef9f72', 0, .186, .276, .047, .04, .049);
  const smile = new Group();
  smile.position.set(0, .106, .247);
  head.add(smile);
  oval(smile, '#792e40', 0, 0, 0, .093, .044, .029);
  oval(smile, '#fff5df', 0, .014, .024, .073, .013, .009);
  oval(smile, '#ee7d91', 0, -.019, .022, .051, .012, .008);
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    oval(head, '#cc7058', side * (.177 + i*.024), .165 + (i%2)*.016, .244-i*.007, .009, .008, .005);
  }

  const vector = new Vector3();
  const up = new Vector3(0, 1, 0);
  function segment(piece, start, end, radius) {
    vector.subVectors(end, start);
    piece.position.copy(start).addScaledVector(vector, .5);
    if (vector.lengthSq() > .000001) piece.quaternion.setFromUnitVectors(up, vector.clone().normalize());
    piece.scale.set(radius * 2, vector.length() / 2 + radius * .6, radius * 2);
  }
  const limbs = [-1, 1].map(side => ({
    side,
    thigh: mesh(girl, denim, capsule), shin: mesh(girl, denim, capsule),
    shoe: oval(girl, '#e85491', 0, 0, 0, .114, .068, .155),
    toe: oval(girl, '#ffb5ca', 0, 0, 0, .089, .039, .053),
    sole: oval(girl, '#fff0e3', 0, 0, 0, .105, .022, .152),
    sleeve: mesh(girl, jacket, capsule), forearm: mesh(girl, skin, capsule),
    hand: oval(girl, skin, 0, 0, 0, .066, .073, .06),
    thumb: oval(girl, skin, 0, 0, 0, .031, .041, .035),
    cuff: mesh(girl, gold, capsule),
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

    const { travel, phase, turn, seconds, effort } = frame;
    const edge = (1 - travel) * viewWidth / 2;
    const walk = (phase === 'closing' ? travel : phase === 'opening' ? 2 - travel : 1 + turn*.28) * 28;
    const offset = Math.min(.64, viewWidth * .145);
    const walkDirection = phase === 'opening' ? 1 : -1;
    const effortLean = (1 - turn) * .34 - turn * .20;
    girl.position.set(edge + (turn * 2 - 1) * offset, -2.29, .65);
    girl.rotation.y = -.55 + turn*.19;
    floor.position.set(girl.position.x, -2.30, .2);
    position.y = .034 * Math.abs(Math.sin(walk));
    torso.rotation.z = effort * effortLean;
    head.rotation.y = -.07 + Math.sin(seconds * 6) * .09;
    head.rotation.z = Math.sin(walk) * .065;
    for (const { bun, side } of buns) bun.rotation.z = side * (.04 + Math.sin(walk - .6) * .08);
    for (const { eye, iris, brow, side } of eyes) {
      eye.scale.y = 1 - .93 * Math.pow(Math.max(0, Math.cos((seconds - .13) * 12)), 48);
      iris.position.x = -.014 - .007 * turn;
      brow.rotation.z = side * (.13 - effort * .36);
      brow.position.y = .356 + .024 * (1 - effort);
    }
    smile.scale.set(1.13 - effort*.34, .79 + (1-effort)*.32, 1);
    const gripX = -.245 - .126 * turn + Math.sin(walk) * .032;
    const gripY = .79 - effort * .08 - turn*.095;
    const gripZ = .265 + .058 * turn;
    for (const limb of limbs) {
      const side = limb.side;
      const stepPhase = walk + (side === 1 ? Math.PI : 0);
      const step = walkDirection * Math.cos(stepPhase) * .162;
      const lift = Math.max(0, Math.sin(stepPhase)) * .073;
      const foot = point(side * .107 + step, .071 + lift, side * .061);
      const hip = point(side * .103, .38 + position.y, 0);
      const knee = point((foot.x + hip.x) / 2 - .047 * effort, .23 + lift * .32, .066);
      segment(limb.thigh, hip, knee, .075);
      segment(limb.shin, knee, foot, .066);
      limb.shoe.position.copy(foot).z += .09;
      limb.shoe.rotation.z = -lift * 1.6 * walkDirection;
      limb.sole.position.copy(limb.shoe.position).y -= .046;
      limb.toe.position.copy(limb.shoe.position).add(point(0, .012, .102));
      const shoulder = point(side * .20, .72 + position.y, .014).applyEuler(torso.rotation).add(position);
      const hand = point(gripX + side*.020, gripY + side*.058, gripZ - side*.017);
      const elbow = point((shoulder.x + hand.x) / 2, Math.min(shoulder.y, hand.y) - .11, .175 + side*.04);
      segment(limb.sleeve, shoulder, elbow, .070);
      segment(limb.forearm, elbow, hand, .046);
      limb.hand.position.copy(hand);
      limb.thumb.position.copy(hand).add(point(-.031, .033, .036));
      segment(limb.cuff, elbow.clone().lerp(hand,.70), elbow.clone().lerp(hand,.84), .052);
    }
    girl.updateMatrixWorld();
    const grip = girl.localToWorld(point(gripX, gripY, gripZ));
    const shoulderRope = girl.localToWorld(point(.127,.842,.03).applyEuler(torso.rotation).add(position));
    const anchor = point(edge + .04, 2.43, grip.z - .15);
    const looseEnd = point(grip.x -.12 + .047*Math.sin(walk), grip.y -.26, grip.z + .02);
    const upperLength = .61;
    const gripStart = .83;
    function ropePoint(t) {
      if (t < upperLength) {
        const u = t / upperLength;
        const guidingPoint = shoulderRope.clone().lerp(grip, turn);
        return anchor.clone().lerp(guidingPoint, u).add(point(Math.sin(u * Math.PI) * .073 * (1 - effort), 0, 0));
      }
      if (t < gripStart) {
        return shoulderRope.clone().lerp(grip, turn).lerp(grip, (t-upperLength)/(gripStart-upperLength));
      }
      return grip.clone().lerp(looseEnd, (t - gripStart) / (1 - gripStart));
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
