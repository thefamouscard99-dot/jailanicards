export const getRotationScale = (rotation, aspectRatio) => {
  const radians = (Number(rotation) * Math.PI) / 180;
  const cosine = Math.abs(Math.cos(radians));
  const sine = Math.abs(Math.sin(radians));
  const width = aspectRatio;
  const height = 1;

  return Math.min(
    1,
    width / (width * cosine + height * sine),
    height / (width * sine + height * cosine)
  );
};
