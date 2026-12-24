import {
  BufferGeometry,
  Float32BufferAttribute,
  Matrix3,
  type BufferAttribute,
  type InterleavedBufferAttribute,
  type Mesh,
} from "three";

const floats = (attribute: BufferAttribute | InterleavedBufferAttribute) => {
  const values = new Float32Array(attribute.count * 3);
  for (let i = 0; i < attribute.count; i++) {
    values[i * 3] = attribute.getX(i);
    values[i * 3 + 1] = attribute.getY(i);
    values[i * 3 + 2] = attribute.getZ(i);
  }
  return new Float32BufferAttribute(values, 3);
};

// The model is meshopt-compressed with quantized vertices: positions are small
// integers and each node carries the scale and offset that restore them. Parts
// render their geometry outside the loaded scene, so this bakes the node's
// world transform into plain float positions and normals, and frees the
// quantized original.
export function bakeTransform(mesh: Mesh): BufferGeometry {
  mesh.updateWorldMatrix(true, false);
  const source = mesh.geometry;
  const geometry = new BufferGeometry();
  geometry.setAttribute(
    "position",
    floats(source.getAttribute("position")).applyMatrix4(mesh.matrixWorld),
  );
  const normal = source.getAttribute("normal");
  if (normal) {
    geometry.setAttribute(
      "normal",
      floats(normal).applyNormalMatrix(
        new Matrix3().getNormalMatrix(mesh.matrixWorld),
      ),
    );
    geometry.normalizeNormals();
  }
  if (source.index) geometry.setIndex(source.index.clone());
  source.dispose();
  return geometry;
}
