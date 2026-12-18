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

export const getProductImageAppearance = (product, mediaUrl) => {
  const savedAppearance = product.mediaAppearances?.find(
    (appearance) => appearance.mediaUrl === mediaUrl
  );
  const rotation = Number(savedAppearance?.rotation ?? product.imageRotation ?? 0);
  const backgroundColor =
    savedAppearance?.backgroundColor ?? product.imageBackgroundColor ?? '#f1f5f9';

  return {
    rotation: Number.isInteger(rotation) && rotation >= 0 && rotation <= 360 ? rotation : 0,
    backgroundColor: /^#[0-9a-fA-F]{6}$/.test(backgroundColor)
      ? backgroundColor
      : '#f1f5f9',
  };
};
