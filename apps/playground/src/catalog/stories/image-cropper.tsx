import { boolean, options } from '../controls';
import { ImageCropperDemo } from '../demos/image-cropper-demo';
import { defineStory } from '../story';

const controls = {
  mode: options(['frame', 'box']),
  shape: options(['circle', 'rectangle']),
  zoom: boolean(true),
  actions: boolean(true),
};

export const imageCropperStory = defineStory({
  slug: 'image-cropper',
  name: 'ImageCropper',
  category: 'inputs',
  about:
    'The part of a picture to keep: a still frame over a picture that pans and zooms, or a box with handles',
  module: '@jobber-space/components/image-cropper',
  imports:
    'ImageCropper, ImageCropperFlip, ImageCropperGrid, ImageCropperHandle, ImageCropperImage, ImageCropperRotate, ImageCropperSelection, ImageCropperViewport, ImageCropperZoom',
  controls,
  matrix: ['mode'],
  render: ({ mode, shape, zoom, actions }) => (
    <ImageCropperDemo mode={mode} shape={shape} zoom={zoom} actions={actions} />
  ),
  code: (values) => {
    const square = values.mode === 'frame' || values.shape === 'circle';

    return `<ImageCropper aria-label="Photo" src={url}${values.mode === 'box' ? ' mode="box"' : ' mode="frame"'}${values.shape === 'circle' ? ' shape="circle"' : ''}${square ? ' aspectRatio={1}' : ''} maxZoom={3} onCropChange={setCrop}>\n  <ImageCropperViewport${values.mode === 'frame' ? ' className="aspect-square w-64"' : ''}>\n    <ImageCropperImage />\n    <ImageCropperSelection>\n      <ImageCropperGrid />\n    </ImageCropperSelection>${values.mode === 'box' ? '\n    <ImageCropperHandle position="nw" />\n    <ImageCropperHandle position="se" />\n    …' : ''}\n  </ImageCropperViewport>${values.zoom ? '\n  <ImageCropperZoom />' : ''}${values.actions ? '\n  <ImageCropperRotate render={<Button variant="outline" tone="neutral" size="sm" />}>\n    <RotateCwIcon aria-hidden />\n    Rotate\n  </ImageCropperRotate>\n  <ImageCropperFlip render={<Button variant="outline" tone="neutral" size="sm" />}>…</ImageCropperFlip>' : ''}\n</ImageCropper>`;
  },
});
