/**
 * Tool configuration registry — maps each tool ID to its backend API route,
 * accepted parameters, and default values.
 */

export interface FieldDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'select' | 'color' | 'toggle' | 'slider';
  default: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: { label: string; value: string | number }[];
  showIf?: (params: Record<string, any>) => boolean;
}

export interface ToolConfig {
  route: string;
  category: string;
  fields: FieldDef[];
  description?: string;
  /** 'single' (default) processes one file; 'batch' accepts many files at once. */
  mode?: 'single' | 'batch';
}

const Q: FieldDef = { key: 'quality', label: 'Quality', type: 'slider', default: 80, min: 1, max: 100 };

export const toolConfigs: Record<string, ToolConfig> = {
  // ── Compression ────────────────────────────────
  // NOTE: keys MUST match the `id` values in toolsList.ts (used by /tools/:toolId pages).
  'image-compressor': { route: '/api/compression/compress', category: 'compression', fields: [{ ...Q, default: 80 }, { key: 'format', label: 'Format', type: 'select', default: 'jpg', options: [{ label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }] }] },
  'jpg-compressor': { route: '/api/compression/compress-jpeg', category: 'compression', fields: [{ ...Q, default: 75 }] },
  'png-compressor': { route: '/api/compression/compress-png', category: 'compression', fields: [{ ...Q, default: 90 }] },
  'webp-compressor': { route: '/api/compression/compress-webp', category: 'compression', fields: [{ ...Q, default: 80 }] },
  'gif-compressor': { route: '/api/compression/compress-gif', category: 'compression', fields: [{ ...Q, default: 70 }] },
  'svg-optimizer': { route: '/api/compression/optimize-svg', category: 'compression', fields: [{ key: 'precision', label: 'Number Precision', type: 'number', default: 2, min: 0, max: 6 }, { key: 'remove_metadata', label: 'Strip Editor Metadata', type: 'toggle', default: true }] },
  'heic-compressor': { route: '/api/compression/compress-heic', category: 'compression', fields: [{ ...Q, default: 75 }] },
  'tiff-compressor': { route: '/api/compression/compress-tiff', category: 'compression', fields: [{ ...Q, default: 90 }] },
  'batch-compressor': { route: '/api/compression/compress-batch', category: 'compression', mode: 'batch', fields: [{ ...Q, default: 80 }, { key: 'format', label: 'Format', type: 'select', default: 'keep', options: [{ label: 'Keep Original', value: 'keep' }, { label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }] }], description: 'Compress up to 50 images at once' },
  'smart-optimizer': { route: '/api/compression/smart-optimize', category: 'compression', fields: [{ key: 'max_size_kb', label: 'Target Size (KB)', type: 'number', default: 500, min: 20, max: 20000 }] },

  // Aliases kept for backward compatibility
  'compress': { route: '/api/compression/compress', category: 'compression', fields: [{ ...Q, default: 80 }, { key: 'format', label: 'Format', type: 'select', default: 'jpg', options: [{ label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }] }] },
  'compress-jpg': { route: '/api/compression/compress-jpeg', category: 'compression', fields: [{ ...Q, default: 75 }] },
  'compress-png': { route: '/api/compression/compress-png', category: 'compression', fields: [{ ...Q, default: 90 }] },
  'compress-webp': { route: '/api/compression/compress-webp', category: 'compression', fields: [{ ...Q, default: 80 }] },
  'compress-gif': { route: '/api/compression/compress-gif', category: 'compression', fields: [{ ...Q, default: 70 }] },
  'compress-avif': { route: '/api/compression/compress-avif', category: 'compression', fields: [{ ...Q, default: 70 }] },
  'compress-tiff': { route: '/api/compression/compress-tiff', category: 'compression', fields: [{ ...Q, default: 90 }] },
  'compress-bmp': { route: '/api/compression/compress-bmp', category: 'compression', fields: [{ ...Q, default: 90 }] },
  'compress-heic': { route: '/api/compression/compress-heic', category: 'compression', fields: [{ ...Q, default: 75 }] },
  'compress-target': { route: '/api/compression/compress-target', category: 'compression', fields: [{ key: 'max_size_kb', label: 'Max Size (KB)', type: 'number', default: 500, min: 10, max: 10000 }, { key: 'format', label: 'Format', type: 'select', default: 'jpg', options: [{ label: 'JPEG', value: 'jpg' }, { label: 'WebP', value: 'webp' }] }] },
  'compress-batch': { route: '/api/compression/compress-batch', category: 'compression', mode: 'batch', fields: [{ ...Q, default: 80 }], description: 'Process multiple files' },

  // ── Resize ─────────────────────────────────────
  'image-resizer': { route: '/api/resize/resize', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }, { key: 'fit', label: 'Fit', type: 'select', default: 'contain', options: [{ label: 'Contain', value: 'contain' }, { label: 'Cover', value: 'cover' }, { label: 'Stretch', value: 'stretch' }, { label: 'Pad', value: 'pad' }] }] },
  'batch-resizer': { route: '/api/resize/resize-batch', category: 'resize', mode: 'batch', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }, { key: 'fit', label: 'Fit', type: 'select', default: 'contain', options: [{ label: 'Contain', value: 'contain' }, { label: 'Cover', value: 'cover' }, { label: 'Stretch', value: 'stretch' }, { label: 'Pad', value: 'pad' }] }], description: 'Resize up to 50 images at once' },
  'resize-by-percentage': { route: '/api/resize/resize-percentage', category: 'resize', fields: [{ key: 'percentage', label: 'Percentage', type: 'number', default: 50, min: 1, max: 1000 }] },
  'exact-size-resizer': { route: '/api/resize/resize-custom', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }] },
  'social-resizer': { route: '/api/resize/resize-social', category: 'resize', fields: [{ key: 'platform', label: 'Platform', type: 'select', default: 'instagram-post', options: [{ label: 'Instagram Post (1080x1080)', value: 'instagram-post' }, { label: 'Instagram Story (1080x1920)', value: 'instagram-story' }, { label: 'Facebook Post (1200x630)', value: 'facebook-post' }, { label: 'Facebook Cover (820x312)', value: 'facebook-cover' }, { label: 'Twitter Post (1200x675)', value: 'twitter-post' }, { label: 'YouTube Thumbnail (1280x720)', value: 'youtube-thumb' }, { label: 'YouTube Banner (2560x1440)', value: 'youtube-banner' }, { label: 'LinkedIn Post (1200x627)', value: 'linkedin-post' }, { label: 'Pinterest Pin (1000x1500)', value: 'pinterest-pin' }, { label: 'TikTok (1080x1920)', value: 'tiktok-video' }] }, { key: 'width', label: 'Width', type: 'number', default: null, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: null, min: 1, max: 10000 }] },
  'profile-pic-resizer': { route: '/api/resize/resize-profile', category: 'resize', fields: [{ key: 'size', label: 'Size (px)', type: 'number', default: 400, min: 50, max: 2000 }] },
  'thumbnail-resizer': { route: '/api/resize/resize-thumbnail', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 320, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 180, min: 1, max: 10000 }] },
  'passport-resizer': { route: '/api/resize/resize-passport', category: 'resize', fields: [{ key: 'country', label: 'Country', type: 'select', default: 'us', options: [{ label: 'US (2x2 inch)', value: 'us' }, { label: 'UK (35x45 mm)', value: 'uk' }, { label: 'India (35x45 mm)', value: 'india' }, { label: 'EU (35x45 mm)', value: 'eu' }, { label: 'Canada (50x70 mm)', value: 'canada' }, { label: 'Australia (35x45 mm)', value: 'australia' }] }] },
  'resize': { route: '/api/resize/resize', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }, { key: 'fit', label: 'Fit', type: 'select', default: 'contain', options: [{ label: 'Contain', value: 'contain' }, { label: 'Cover', value: 'cover' }, { label: 'Stretch', value: 'stretch' }, { label: 'Pad', value: 'pad' }] }] },
  'resize-custom': { route: '/api/resize/resize-custom', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }] },
  'resize-by-width': { route: '/api/resize/resize-by-width', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 }] },
  'resize-by-height': { route: '/api/resize/resize-by-height', category: 'resize', fields: [{ key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 }] },
  'resize-aspect-ratio': { route: '/api/resize/resize-aspect-ratio', category: 'resize', fields: [{ key: 'aspect_ratio', label: 'Ratio', type: 'select', default: '16:9', options: [{ label: '1:1', value: '1:1' }, { label: '4:3', value: '4:3' }, { label: '16:9', value: '16:9' }, { label: '3:2', value: '3:2' }, { label: '9:16', value: '9:16' }] }, { key: 'width', label: 'Width', type: 'number', default: 1200, min: 1, max: 10000 }] },
  'resize-instagram-post': { route: '/api/resize/resize-instagram-post', category: 'resize', fields: [], description: '1080x1080' },
  'resize-instagram-story': { route: '/api/resize/resize-instagram-story', category: 'resize', fields: [], description: '1080x1920' },
  'resize-facebook-post': { route: '/api/resize/resize-facebook-post', category: 'resize', fields: [], description: '1200x630' },
  'resize-facebook-cover': { route: '/api/resize/resize-facebook-cover', category: 'resize', fields: [], description: '820x312' },
  'resize-twitter-post': { route: '/api/resize/resize-twitter-post', category: 'resize', fields: [], description: '1200x675' },
  'resize-youtube-thumb': { route: '/api/resize/resize-youtube-thumb', category: 'resize', fields: [], description: '1280x720' },
  'resize-youtube-banner': { route: '/api/resize/resize-youtube-banner', category: 'resize', fields: [], description: '2560x1440' },
  'resize-linkedin-post': { route: '/api/resize/resize-linkedin-post', category: 'resize', fields: [], description: '1200x627' },
  'resize-pinterest-pin': { route: '/api/resize/resize-pinterest-pin', category: 'resize', fields: [], description: '1000x1500' },
  'resize-tiktok-video': { route: '/api/resize/resize-tiktok-video', category: 'resize', fields: [], description: '1080x1920' },
  'resize-passport': { route: '/api/resize/resize-passport', category: 'resize', fields: [], description: '600x600' },
  'resize-photo-id': { route: '/api/resize/resize-photo-id', category: 'resize', fields: [], description: '350x450' },
  'resize-wallpaper': { route: '/api/resize/resize-wallpaper', category: 'resize', fields: [{ key: 'width', label: 'Width', type: 'number', default: 1920, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 1080, min: 1, max: 10000 }] },
  'resize-thumbnail': { route: '/api/resize/resize-thumbnail', category: 'resize', fields: [], description: '320x180' },

  // ── Crop ───────────────────────────────────────
  'image-cropper': { route: '/api/crop/crop', category: 'crop', fields: [{ key: 'x', label: 'X', type: 'number', default: 0, min: 0, max: 10000 }, { key: 'y', label: 'Y', type: 'number', default: 0, min: 0, max: 10000 }, { key: 'width', label: 'Width', type: 'number', default: 200, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 200, min: 1, max: 10000 }] },
  'circle-cropper': { route: '/api/crop/crop-circle', category: 'crop', fields: [{ key: 'size', label: 'Diameter', type: 'number', default: 300, min: 10, max: 5000 }] },
  'square-cropper': { route: '/api/crop/crop-center', category: 'crop', fields: [{ key: 'size', label: 'Size', type: 'number', default: 200, min: 10, max: 5000 }] },
  'freeform-cropper': { route: '/api/crop/crop-free', category: 'crop', fields: [{ key: 'x', label: 'X', type: 'number', default: 0, min: 0 }, { key: 'y', label: 'Y', type: 'number', default: 0, min: 0 }, { key: 'width', label: 'Width', type: 'number', default: 200, min: 1 }, { key: 'height', label: 'Height', type: 'number', default: 200, min: 1 }] },
  'aspect-ratio-cropper': { route: '/api/crop/crop-ratio', category: 'crop', fields: [{ key: 'aspect', label: 'Ratio', type: 'select', default: '1:1', options: [{ label: '1:1', value: '1:1' }, { label: '4:3', value: '4:3' }, { label: '16:9', value: '16:9' }, { label: '3:2', value: '3:2' }, { label: '9:16', value: '9:16' }] }] },
  'face-cropper': { route: '/api/crop/crop-face', category: 'crop', fields: [{ key: 'margin', label: 'Margin %', type: 'slider', default: 20, min: 0, max: 100 }] },
  'social-cropper': { route: '/api/crop/crop-social', category: 'crop', fields: [{ key: 'platform', label: 'Platform', type: 'select', default: 'instagram-post', options: [{ label: 'Instagram Post (1:1)', value: 'instagram-post' }, { label: 'Instagram Story (9:16)', value: 'instagram-story' }, { label: 'Facebook Post (1.91:1)', value: 'facebook-post' }, { label: 'Twitter Post (16:9)', value: 'twitter-post' }, { label: 'YouTube Thumbnail (16:9)', value: 'youtube-thumb' }, { label: 'LinkedIn Post (1.91:1)', value: 'linkedin-post' }, { label: 'Pinterest Pin (2:3)', value: 'pinterest-pin' }, { label: 'TikTok (9:16)', value: 'tiktok' }] }] },
  'passport-cropper': { route: '/api/crop/crop-passport', category: 'crop', fields: [{ key: 'country', label: 'Country', type: 'select', default: 'us', options: [{ label: 'US (2x2 inch)', value: 'us' }, { label: 'UK (35x45 mm)', value: 'uk' }, { label: 'India (35x45 mm)', value: 'india' }, { label: 'EU (35x45 mm)', value: 'eu' }, { label: 'Canada (50x70 mm)', value: 'canada' }, { label: 'Australia (35x45 mm)', value: 'australia' }] }] },

  // ── Advanced Crop ─────────────────────────────────────
  'advanced-cropper': {
    route: '/api/crop/unified',
    category: 'crop',
    description: 'Professional crop workspace with interactive canvas, shapes, rotation, and smart detection',
    fields: [
      { key: 'x', label: 'X', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'y', label: 'Y', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'width', label: 'Width', type: 'number', default: 200, min: 1, max: 10000 },
      { key: 'height', label: 'Height', type: 'number', default: 200, min: 1, max: 10000 },
      { key: 'rotation', label: 'Rotation', type: 'number', default: 0, min: -360, max: 360 },
      { key: 'flip_h', label: 'Flip Horizontal', type: 'toggle', default: false },
      { key: 'flip_v', label: 'Flip Vertical', type: 'toggle', default: false },
      { key: 'shape', label: 'Shape', type: 'select', default: 'rectangle', options: [
        { label: 'Rectangle', value: 'rectangle' }, { label: 'Circle', value: 'circle' },
        { label: 'Ellipse', value: 'ellipse' }, { label: 'Rounded Rectangle', value: 'rounded_rectangle' },
        { label: 'Triangle', value: 'triangle' }, { label: 'Hexagon', value: 'hexagon' },
        { label: 'Star', value: 'star' }, { label: 'Heart', value: 'heart' },
      ]},
      { key: 'aspect_ratio', label: 'Aspect Ratio', type: 'select', default: null, options: [
        { label: 'Free', value: '' }, { label: '1:1', value: '1:1' },
        { label: '4:3', value: '4:3' }, { label: '3:4', value: '3:4' },
        { label: '16:9', value: '16:9' }, { label: '9:16', value: '9:16' },
        { label: '3:2', value: '3:2' }, { label: '2:3', value: '2:3' },
        { label: '21:9', value: '21:9' },
      ]},
      { key: 'border_radius', label: 'Border Radius', type: 'number', default: 0, min: 0, max: 500 },
      { key: 'quality', label: 'Quality', type: 'slider', default: 90, min: 1, max: 100 },
      { key: 'output_format', label: 'Format', type: 'select', default: 'jpg', options: [
        { label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' },
        { label: 'WebP', value: 'webp' }, { label: 'AVIF', value: 'avif' },
      ]},
    ],
  },

  // ── Advanced Resize ─────────────────────────────────────
  'advanced-resizer': {
    route: '/api/resize/resize',
    category: 'resize',
    description: 'Professional resize workspace with dimensions, percentage, target file size, print sizing, and social media presets',
    fields: [
      { key: 'width', label: 'Width', type: 'number', default: 800, min: 1, max: 10000 },
      { key: 'height', label: 'Height', type: 'number', default: 600, min: 1, max: 10000 },
      { key: 'fit', label: 'Fit', type: 'select', default: 'contain', options: [
        { label: 'Contain', value: 'contain' }, { label: 'Cover', value: 'cover' },
        { label: 'Stretch', value: 'stretch' }, { label: 'Pad', value: 'pad' },
      ]},
      { key: 'quality', label: 'Quality', type: 'slider', default: 90, min: 1, max: 100 },
      { key: 'output_format', label: 'Format', type: 'select', default: 'jpg', options: [
        { label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' },
        { label: 'WebP', value: 'webp' },
      ]},
    ],
  },

  // ── Conversion ─────────────────────────────────
  'jpg-to-png': { route: '/api/conversion/jpg-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert JPG images to PNG format with transparency support' },
  'png-to-jpg': { route: '/api/conversion/png-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert PNG images to JPG format with quality control' },
  'jpg-to-webp': { route: '/api/conversion/jpg-to-webp', category: 'conversion', fields: [{ ...Q, default: 80 }], description: 'Convert JPG images to modern WebP format' },
  'png-to-webp': { route: '/api/conversion/png-to-webp', category: 'conversion', fields: [{ ...Q, default: 80 }], description: 'Convert PNG images to WebP for smaller file sizes' },
  'webp-to-jpg': { route: '/api/conversion/webp-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert WebP images to JPG format' },
  'webp-to-png': { route: '/api/conversion/webp-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert WebP images to PNG format' },
  'heic-to-jpg': { route: '/api/conversion/heic-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert HEIC photos from iPhone to JPG' },
  'heic-to-png': { route: '/api/conversion/heic-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert HEIC photos from iPhone to PNG' },
  'bmp-to-jpg': { route: '/api/conversion/bmp-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert BMP images to JPG format' },
  'bmp-to-png': { route: '/api/conversion/bmp-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert BMP images to PNG format' },
  'tiff-to-jpg': { route: '/api/conversion/tiff-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert TIFF images to JPG format' },
  'tiff-to-png': { route: '/api/conversion/tiff-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert TIFF images to PNG format' },
  'gif-to-png': { route: '/api/conversion/gif-to-png', category: 'conversion', fields: [{ ...Q, default: 95 }], description: 'Convert GIF images to PNG format' },
  'gif-to-jpg': { route: '/api/conversion/gif-to-jpg', category: 'conversion', fields: [{ ...Q, default: 85 }], description: 'Convert GIF images to JPG format' },
  'avif-converter': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'avif', options: [{ label: 'AVIF', value: 'avif' }, { label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }] }, { ...Q, default: 70 }], description: 'Convert images to/from AVIF format' },
  'svg-to-png': { route: '/api/conversion/svg-to-png', category: 'conversion', fields: [{ key: 'scale', label: 'Resolution Scale', type: 'select', default: 2, options: [{ label: '1x (Standard)', value: 1 }, { label: '2x (High)', value: 2 }, { label: '3x (Ultra)', value: 3 }, { label: '4x (Max)', value: 4 }] }], description: 'Convert SVG vector graphics to PNG raster images' },
  'svg-to-jpg': { route: '/api/conversion/svg-to-jpg', category: 'conversion', fields: [{ key: 'scale', label: 'Resolution Scale', type: 'select', default: 2, options: [{ label: '1x (Standard)', value: 1 }, { label: '2x (High)', value: 2 }, { label: '3x (Ultra)', value: 3 }, { label: '4x (Max)', value: 4 }] }, { ...Q, default: 85 }], description: 'Convert SVG vector graphics to JPG raster images' },
  'ico-converter': { route: '/api/conversion/ico', category: 'conversion', fields: [{ key: 'sizes', label: 'Icon Sizes (comma-separated)', type: 'text', default: '16,32,48,64' }], description: 'Create ICO favicon files from PNG or JPG images' },
  'format-converter': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Output Format', type: 'select', default: 'png', options: [{ label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }, { label: 'GIF', value: 'gif' }, { label: 'BMP', value: 'bmp' }, { label: 'TIFF', value: 'tiff' }, { label: 'ICO', value: 'ico' }, { label: 'AVIF', value: 'avif' }, { label: 'HEIC', value: 'heic' }] }, { ...Q, default: 85 }], description: 'Universal image format converter supporting all major formats' },

  // Aliases kept for backward compatibility
  'convert-to-jpg': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'jpg', options: [{ label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }, { label: 'WebP', value: 'webp' }, { label: 'GIF', value: 'gif' }, { label: 'BMP', value: 'bmp' }, { label: 'TIFF', value: 'tiff' }] }, { ...Q, default: 85 }] },
  'convert-to-png': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'png', options: [{ label: 'PNG', value: 'png' }, { label: 'JPEG', value: 'jpg' }, { label: 'WebP', value: 'webp' }] }, { ...Q, default: 95 }] },
  'convert-to-webp': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'webp', options: [{ label: 'WebP', value: 'webp' }, { label: 'JPEG', value: 'jpg' }, { label: 'PNG', value: 'png' }] }, { ...Q, default: 80 }] },
  'convert-to-gif': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'gif', options: [{ label: 'GIF', value: 'gif' }] }] },
  'convert-to-bmp': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'bmp', options: [{ label: 'BMP', value: 'bmp' }] }] },
  'convert-to-tiff': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'tiff', options: [{ label: 'TIFF', value: 'tiff' }] }, { ...Q, default: 95 }] },
  'convert-to-ico': { route: '/api/conversion/ico', category: 'conversion', fields: [{ key: 'sizes', label: 'Icon Sizes (comma-separated)', type: 'text', default: '16,32,48,64' }] },
  'convert-to-avif': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'avif', options: [{ label: 'AVIF', value: 'avif' }] }, { ...Q, default: 70 }] },
  'convert-to-heic': { route: '/api/conversion/convert-to', category: 'conversion', fields: [{ key: 'output_format', label: 'Format', type: 'select', default: 'heic', options: [{ label: 'HEIC', value: 'heic' }] }, { ...Q, default: 75 }] },
  'convert-to-svg': { route: '/api/conversion/convert-to-svg', category: 'conversion', fields: [], description: 'SVG with embedded image' },

  // ── Editing ────────────────────────────────────
  'image-editor': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'brightness', label: 'Brightness', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'contrast', label: 'Contrast', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'saturation', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'temperature', label: 'Temperature', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'tint', label: 'Tint', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'vignette', label: 'Vignette', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'sharpen', label: 'Sharpen', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'blur', label: 'Blur', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'gamma', label: 'Gamma', type: 'slider', default: 1.0, min: 0.1, max: 3.0, step: 0.1 },
    ]
  },
  'photo-editor': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'brightness', label: 'Brightness', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'contrast', label: 'Contrast', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'saturation', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'temperature', label: 'Temperature', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'tint', label: 'Tint', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'vignette', label: 'Vignette', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'sharpen', label: 'Sharpen', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'blur', label: 'Blur', type: 'slider', default: 0, min: 0, max: 100 },
      { key: 'gamma', label: 'Gamma', type: 'slider', default: 1.0, min: 0.1, max: 3.0, step: 0.1 },
    ]
  },
  'brightness-adjuster': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'brightness', label: 'Brightness', type: 'slider', default: 0, min: -100, max: 100 },
    ]
  },
  'contrast-adjuster': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'contrast', label: 'Contrast', type: 'slider', default: 0, min: -100, max: 100 },
    ]
  },
  'saturation-adjuster': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'saturation', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 },
    ]
  },
  'exposure-adjuster': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'brightness', label: 'Exposure', type: 'slider', default: 0, min: -100, max: 100 },
    ]
  },
  'sharpness-adjuster': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'sharpen', label: 'Sharpness', type: 'slider', default: 0, min: 0, max: 100 },
    ]
  },
  'blur-image': {
    route: '/api/editing/adjust', category: 'editing', fields: [
      { key: 'blur', label: 'Blur', type: 'slider', default: 0, min: 0, max: 100 },
    ]
  },
  'pixelate-image': {
    route: '/api/editing/pixelate', category: 'editing', fields: [
      { key: 'pixel_size', label: 'Pixel Size', type: 'number', default: 10, min: 2, max: 100 },
    ]
  },
  'rotate-image': {
    route: '/api/editing/rotate', category: 'editing', fields: [
      { key: 'angle', label: 'Angle', type: 'number', default: 90, min: -360, max: 360 },
    ]
  },
  'flip-image': {
    route: '/api/editing/flip', category: 'editing', fields: [
      {
        key: 'direction', label: 'Direction', type: 'select', default: 'horizontal', options: [
          { label: 'Horizontal', value: 'horizontal' }, { label: 'Vertical', value: 'vertical' },
        ]
      },
    ]
  },
  'perspective-corrector': {
    route: '/api/editing/perspective', category: 'editing', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 30, min: 0, max: 100 },
    ]
  },
  'image-overlay': {
    route: '/api/editing/overlay', category: 'editing', fields: [
      { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 },
      {
        key: 'position', label: 'Position', type: 'select', default: 'center', options: [
          { label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' },
          { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' },
          { label: 'Center', value: 'center' },
        ]
      },
    ]
  },
  'image-annotator': {
    route: '/api/editing/annotate', category: 'editing', fields: [
      { key: 'text', label: 'Text', type: 'text', default: '' },
      { key: 'color', label: 'Color', type: 'color', default: '#ff0000' },
      { key: 'size', label: 'Size', type: 'number', default: 5, min: 1, max: 50 },
      {
        key: 'tool', label: 'Tool', type: 'select', default: 'pen', options: [
          { label: 'Pen', value: 'pen' }, { label: 'Line', value: 'line' },
          { label: 'Rectangle', value: 'rectangle' }, { label: 'Circle', value: 'circle' },
          { label: 'Arrow', value: 'arrow' },
        ]
      },
    ]
  },
  'drawing-tool': {
    route: '/api/editing/draw', category: 'editing', fields: [
      { key: 'color', label: 'Color', type: 'color', default: '#000000' },
      { key: 'size', label: 'Size', type: 'number', default: 5, min: 1, max: 50 },
      {
        key: 'tool', label: 'Tool', type: 'select', default: 'pen', options: [
          { label: 'Pen', value: 'pen' }, { label: 'Line', value: 'line' },
          { label: 'Rectangle', value: 'rectangle' }, { label: 'Circle', value: 'circle' },
        ]
      },
    ]
  },
  'border-generator': {
    route: '/api/editing/border', category: 'editing', fields: [
      { key: 'width', label: 'Width', type: 'number', default: 20, min: 0, max: 500 },
      { key: 'color', label: 'Color', type: 'color', default: '#ffffff' },
      {
        key: 'style', label: 'Style', type: 'select', default: 'solid', options: [
          { label: 'Solid', value: 'solid' }, { label: 'Dashed', value: 'dashed' }, { label: 'Gradient', value: 'gradient' },
        ]
      },
    ]
  },
  'rounded-corner-generator': {
    route: '/api/editing/round-corners', category: 'editing', fields: [
      { key: 'radius', label: 'Radius', type: 'number', default: 20, min: 0, max: 500 },
      { key: 'background', label: 'Background', type: 'color', default: '#ffffff' },
    ]
  },
  'shadow-generator': {
    route: '/api/editing/shadow', category: 'editing', fields: [
      { key: 'blur', label: 'Blur', type: 'slider', default: 10, min: 0, max: 100 },
      { key: 'offset_x', label: 'Offset X', type: 'number', default: 5, min: -100, max: 100 },
      { key: 'offset_y', label: 'Offset Y', type: 'number', default: 5, min: -100, max: 100 },
      { key: 'padding', label: 'Padding', type: 'number', default: 40, min: 0, max: 200 },
    ]
  },
  'text-on-image': {
    route: '/api/editing/text', category: 'editing', fields: [
      { key: 'text', label: 'Text', type: 'text', default: 'Sample Text' },
      { key: 'font_size', label: 'Font Size', type: 'number', default: 48, min: 8, max: 500 },
      { key: 'color', label: 'Color', type: 'color', default: '#ffffff' },
      { key: 'x', label: 'X %', type: 'number', default: 50, min: 0, max: 100 },
      { key: 'y', label: 'Y %', type: 'number', default: 50, min: 0, max: 100 },
      { key: 'rotation', label: 'Rotation', type: 'number', default: 0, min: -360, max: 360 },
      { key: 'shadow', label: 'Shadow', type: 'toggle', default: false },
    ]
  },
  'meme-generator': {
    route: '/api/editing/meme', category: 'editing', fields: [
      { key: 'top_text', label: 'Top Text', type: 'text', default: '' },
      { key: 'bottom_text', label: 'Bottom Text', type: 'text', default: '' },
      { key: 'font_size', label: 'Font Size', type: 'number', default: 36, min: 12, max: 200 },
      { key: 'color', label: 'Text Color', type: 'color', default: '#ffffff' },
      { key: 'outline', label: 'Black Outline', type: 'toggle', default: true },
    ]
  },
  'collage-maker': {
    route: '/api/editing/collage', category: 'editing', fields: [
      {
        key: 'layout', label: 'Layout', type: 'select', default: '2x2', options: [
          { label: '2x2 Grid', value: '2x2' }, { label: '1x2', value: '1x2' }, { label: '2x1', value: '2x1' },
        ]
      },
    ]
  },
  'watermark-image': {
    route: '/api/editing/watermark', category: 'editing', fields: [
      { key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelForge' },
      { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 },
      {
        key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [
          { label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' },
          { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' },
          { label: 'Center', value: 'center' },
        ]
      },
    ]
  },

  'open-hand': { route: '/api/hand/crop-straighten', category: 'hand', fields: [{ key: 'margin', label: 'Crop Margin %', type: 'slider', default: 20, min: 0, max: 100 }, { key: 'straighten', label: 'Auto-Straighten', type: 'toggle', default: true }] },

  // ── Background ─────────────────────────────────
  'background-remover': { route: '/api/background/remove', category: 'background', fields: [] },
  'background-blur': {
    route: '/api/background/blur', category: 'background', fields: [
      { key: 'intensity', label: 'Blur Intensity', type: 'slider', default: 25, min: 1, max: 100 },
    ]
  },
  'background-changer': {
    route: '/api/background/change', category: 'background', fields: [
      { key: 'color', label: 'Background Color', type: 'color', default: '#ffffff' },
    ]
  },
  'bg-color-changer': {
    route: '/api/background/change-color', category: 'background', fields: [
      { key: 'color', label: 'Background Color', type: 'color', default: '#ffffff' },
    ]
  },
  'transparent-bg-maker': { route: '/api/background/remove-to-transparent', category: 'background', fields: [] },
  'background-replacement': { route: '/api/background/replace', category: 'background', fields: [] },
  'object-remover': {
    route: '/api/background/remove-object', category: 'background', fields: [
      { key: 'x', label: 'X', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'y', label: 'Y', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'width', label: 'Width', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'height', label: 'Height', type: 'number', default: 0, min: 0, max: 10000 },
    ]
  },
  'magic-eraser': {
    route: '/api/background/magic-erase', category: 'background', fields: [
      { key: 'x', label: 'X', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'y', label: 'Y', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'width', label: 'Width', type: 'number', default: 0, min: 0, max: 10000 },
      { key: 'height', label: 'Height', type: 'number', default: 0, min: 0, max: 10000 },
    ]
  },
  'image-cutout': { route: '/api/background/cutout', category: 'background', fields: [] },
  'subject-extractor': { route: '/api/background/extract-subject', category: 'background', fields: [] },

  // Legacy background aliases
  'remove-background': { route: '/api/background/remove', category: 'background', fields: [] },
  'remove-bg-auto': { route: '/api/background/remove-auto', category: 'background', fields: [] },
  'remove-bg-white': { route: '/api/background/remove-to-white', category: 'background', fields: [] },
  'remove-bg-transparent': { route: '/api/background/remove-to-transparent', category: 'background', fields: [] },
  'remove-bg-color': { route: '/api/background/remove-to-color', category: 'background', fields: [{ key: 'color', label: 'Background Color', type: 'color', default: '#ffffff' }] },

  // ── Enhancement ────────────────────────────────
  'image-enhancer': {
    route: '/api/enhancement/enhance', category: 'enhancement', fields: [
      { key: 'brightness', label: 'Brightness', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'contrast', label: 'Contrast', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'saturation', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 },
      { key: 'sharpness', label: 'Sharpness', type: 'slider', default: 0, min: 0, max: 100 },
    ]
  },
  'ai-upscaler': {
    route: '/api/enhancement/upscale', category: 'enhancement', fields: [
      {
        key: 'factor', label: 'Scale Factor', type: 'select', default: 2, options: [
          { label: '2x', value: 2 }, { label: '3x', value: 3 }, { label: '4x', value: 4 }, { label: '8x', value: 8 },
        ]
      },
    ]
  },
  '2x-upscaler': { route: '/api/enhancement/upscale-2x', category: 'enhancement', fields: [] },
  '4x-upscaler': { route: '/api/enhancement/upscale-4x', category: 'enhancement', fields: [] },
  '8x-upscaler': { route: '/api/enhancement/upscale-8x', category: 'enhancement', fields: [] },
  'face-enhancer': {
    route: '/api/enhancement/face-enhance', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },
  'photo-restoration': {
    route: '/api/enhancement/restore', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },
  'old-photo-enhancer': {
    route: '/api/enhancement/old-photo-enhance', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
      { key: 'colorize', label: 'Colorize', type: 'toggle', default: true },
    ]
  },
  'image-sharpening': {
    route: '/api/enhancement/sharpen-image', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },
  'noise-reduction': {
    route: '/api/enhancement/reduce-noise', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },
  'low-res-fixer': {
    route: '/api/enhancement/fix-low-res', category: 'enhancement', fields: [
      {
        key: 'scale', label: 'Scale Factor', type: 'select', default: 4, options: [
          { label: '2x', value: 2 }, { label: '4x', value: 4 }, { label: '8x', value: 8 },
        ]
      },
    ]
  },
  'hdr-effect': {
    route: '/api/enhancement/hdr-effect', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },
  'ai-photo-enhancement': {
    route: '/api/enhancement/ai-photo-enhance', category: 'enhancement', fields: [
      { key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 },
    ]
  },

  // Legacy enhancement aliases
  'sharpen': { route: '/api/enhancement/sharpen', category: 'enhancement', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'denoise': { route: '/api/enhancement/denoise', category: 'enhancement', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'hdr': { route: '/api/enhancement/hdr', category: 'enhancement', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'upscale': { route: '/api/enhancement/upscale', category: 'enhancement', fields: [{ key: 'factor', label: 'Scale Factor', type: 'select', default: 2, options: [{ label: '2x', value: 2 }, { label: '3x', value: 3 }, { label: '4x', value: 4 }] }] },
  'super-resolution': { route: '/api/enhancement/super-resolution', category: 'enhancement', fields: [{ key: 'factor', label: 'Scale Factor', type: 'select', default: 2, options: [{ label: '2x', value: 2 }, { label: '4x', value: 4 }] }] },

  // ── Color ──────────────────────────────────────
  'color-picker': { route: '/api/color/extract-palette', category: 'color', fields: [
    { key: 'num_colors', label: 'Number of Colors', type: 'number', default: 8, min: 2, max: 20 },
  ]},
  'color-palette-extractor': { route: '/api/color/extract-palette', category: 'color', fields: [
    { key: 'num_colors', label: 'Number of Colors', type: 'number', default: 6, min: 2, max: 20 },
  ]},
  'image-color-analyzer': { route: '/api/color/extract-palette', category: 'color', fields: [
    { key: 'num_colors', label: 'Number of Colors', type: 'number', default: 10, min: 2, max: 20 },
  ]},
  'dominant-color-finder': { route: '/api/color/extract-palette', category: 'color', fields: [
    { key: 'num_colors', label: 'Number of Colors', type: 'number', default: 5, min: 2, max: 20 },
  ]},
  'grayscale-converter': { route: '/api/color/grayscale', category: 'color', fields: [] },
  'sepia-converter': { route: '/api/color/sepia', category: 'color', fields: [
    { key: 'amount', label: 'Intensity', type: 'slider', default: 100, min: 0, max: 100 },
  ]},
  'negative-image': { route: '/api/color/negative', category: 'color', fields: [] },
  'duotone-generator': { route: '/api/editing/filter-duotone', category: 'color', fields: [
    { key: 'color1', label: 'Color 1', type: 'color', default: '#6c47ff' },
    { key: 'color2', label: 'Color 2', type: 'color', default: '#22d3ee' },
  ]},
  'colorize-image': { route: '/api/color/auto-color', category: 'color', fields: [] },
  'hue-adjuster': { route: '/api/color/hue', category: 'color', fields: [
    { key: 'shift', label: 'Hue Shift', type: 'slider', default: 0, min: -180, max: 180 },
  ]},
  'color-temperature': { route: '/api/color/temperature', category: 'color', fields: [
    { key: 'amount', label: 'Temperature', type: 'slider', default: 0, min: -100, max: 100 },
  ]},
  'tint-adjuster': { route: '/api/color/tint', category: 'color', fields: [
    { key: 'amount', label: 'Tint', type: 'slider', default: 0, min: -100, max: 100 },
  ]},

  // Legacy color aliases
  'extract-palette': { route: '/api/color/extract-palette', category: 'color', fields: [{ key: 'num_colors', label: 'Number of Colors', type: 'number', default: 5, min: 2, max: 20 }] },
  'hue': { route: '/api/color/hue', category: 'color', fields: [{ key: 'shift', label: 'Hue Shift', type: 'slider', default: 0, min: -180, max: 180 }] },
  'temperature': { route: '/api/color/temperature', category: 'color', fields: [{ key: 'amount', label: 'Temperature', type: 'slider', default: 0, min: -100, max: 100 }] },
  'tint': { route: '/api/color/tint', category: 'color', fields: [{ key: 'amount', label: 'Tint', type: 'slider', default: 0, min: -100, max: 100 }] },
  'vibrance': { route: '/api/color/vibrance', category: 'color', fields: [{ key: 'amount', label: 'Vibrance', type: 'slider', default: 0, min: -100, max: 100 }] },
  'saturation': { route: '/api/color/saturation', category: 'color', fields: [{ key: 'amount', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 }] },
  'sepia': { route: '/api/color/sepia', category: 'color', fields: [{ key: 'amount', label: 'Amount', type: 'slider', default: 100, min: 0, max: 100 }] },
  'grayscale': { route: '/api/color/grayscale', category: 'color', fields: [] },
  'invert': { route: '/api/color/invert', category: 'color', fields: [] },
  'auto-color': { route: '/api/color/auto-color', category: 'color', fields: [] },
  'auto-contrast': { route: '/api/color/auto-contrast', category: 'color', fields: [] },

  // ── Metadata ───────────────────────────────────
  'read-exif': { route: '/api/metadata/read-exif', category: 'metadata', fields: [] },
  'strip-exif': { route: '/api/metadata/strip-exif', category: 'metadata', fields: [] },
  'remove-exif': { route: '/api/metadata/remove-exif', category: 'metadata', fields: [] },
  'set-dpi': { route: '/api/metadata/set-dpi', category: 'metadata', fields: [{ key: 'dpi', label: 'DPI', type: 'number', default: 300, min: 72, max: 1200 }] },

  // ── Watermark ──────────────────────────────────
  'watermark-text': { route: '/api/watermark/text', category: 'watermark', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }, { label: 'Tile', value: 'tile' }] }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'scale', label: 'Size', type: 'slider', default: 20, min: 5, max: 100 }, { key: 'color', label: 'Color', type: 'color', default: '#ffffff' }, { key: 'rotation', label: 'Rotation', type: 'number', default: 0, min: -180, max: 180 }] },
  'watermark-tile': { route: '/api/watermark/text-tile', category: 'watermark', fields: [{ key: 'text', label: 'Text', type: 'text', default: '© PixelTools' }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 30, min: 0, max: 100 }] },

  // ── OCR ────────────────────────────────────────
  'ocr': { route: '/api/ocr/extract-text', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }, { label: 'German', value: 'deu' }, { label: 'Chinese', value: 'chi_sim' }, { label: 'Japanese', value: 'jpn' }, { label: 'Arabic', value: 'ara' }] }, { key: 'mode', label: 'Mode', type: 'select', default: 'text', options: [{ label: 'Full Text', value: 'text' }, { label: 'Lines', value: 'lines' }, { label: 'Words', value: 'words' }, { label: 'Bounding Boxes', value: 'boxes' }] }] },
  'ocr-auto': { route: '/api/ocr/ocr-auto', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }] }] },
  'detect-qr': { route: '/api/ocr/detect-qr', category: 'ocr', fields: [] },
  'detect-barcode': { route: '/api/ocr/detect-barcode', category: 'ocr', fields: [] },

  // ── AI ─────────────────────────────────────────
  'ai-enhance': { route: '/api/ai/enhance', category: 'ai', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'ai-super-resolution': { route: '/api/ai/super-resolution', category: 'ai', fields: [{ key: 'factor', label: 'Scale', type: 'select', default: 2, options: [{ label: '2x', value: 2 }, { label: '4x', value: 4 }] }] },

  // ── Aliases for toolsList entries (fix: these ids had no config and rendered a dead tool page) ──
  // Watermark
  'add-watermark': { route: '/api/watermark/text', category: 'watermark', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }, { label: 'Tile', value: 'tile' }] }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'scale', label: 'Size', type: 'slider', default: 20, min: 5, max: 80 }, { key: 'color', label: 'Color', type: 'color', default: '#ffffff' }, { key: 'rotation', label: 'Rotation', type: 'slider', default: 0, min: 0, max: 360 }, { key: 'margin', label: 'Margin', type: 'slider', default: 20, min: 0, max: 100 }] },
  'remove-watermark': { route: '/api/watermark/remove', category: 'watermark', fields: [{ key: 'x', label: 'X Position', type: 'number', default: 0, min: 0 }, { key: 'y', label: 'Y Position', type: 'number', default: 0, min: 0 }, { key: 'w', label: 'Width', type: 'number', default: 0, min: 0 }, { key: 'h', label: 'Height', type: 'number', default: 0, min: 0 }], description: 'Set region (x,y,w,h) for best results. Leave all 0 for auto-detect.' },
  'text-watermark': { route: '/api/watermark/text', category: 'watermark', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'color', label: 'Color', type: 'color', default: '#ffffff' }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'scale', label: 'Size', type: 'slider', default: 20, min: 5, max: 80 }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }] }, { key: 'rotation', label: 'Rotation', type: 'slider', default: 0, min: 0, max: 360 }] },
  'watermark-position': { route: '/api/watermark/text', category: 'watermark', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }, { label: 'Tile', value: 'tile' }] }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'margin', label: 'Margin', type: 'slider', default: 20, min: 0, max: 100 }] },
  'transparent-watermark': { route: '/api/watermark/text', category: 'watermark', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 25, min: 5, max: 60 }, { key: 'position', label: 'Position', type: 'select', default: 'center', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }, { label: 'Tile', value: 'tile' }] }, { key: 'scale', label: 'Size', type: 'slider', default: 20, min: 5, max: 80 }] },
  'batch-watermark': { route: '/api/watermark/batch', category: 'watermark', mode: 'batch', fields: [{ key: 'text', label: 'Watermark Text', type: 'text', default: '© PixelTools' }, { key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }] }] },
  'logo-watermark': { route: '/api/watermark/image', category: 'watermark', fields: [{ key: 'opacity', label: 'Opacity', type: 'slider', default: 50, min: 0, max: 100 }, { key: 'position', label: 'Position', type: 'select', default: 'bottom-right', options: [{ label: 'Top Left', value: 'top-left' }, { label: 'Top Right', value: 'top-right' }, { label: 'Bottom Left', value: 'bottom-left' }, { label: 'Bottom Right', value: 'bottom-right' }, { label: 'Center', value: 'center' }] }, { key: 'scale', label: 'Logo Size', type: 'slider', default: 20, min: 5, max: 100 }, { key: 'margin', label: 'Margin', type: 'slider', default: 20, min: 0, max: 100 }], description: 'Upload your photo first, then the logo as watermark' },

  // AI (mapped to the closest available backend capability)
  'ai-bg-remover': { route: '/api/background/remove', category: 'ai', fields: [] },
  'ai-bg-generator': { route: '/api/background/change', category: 'ai', fields: [{ key: 'color', label: 'Background Color', type: 'color', default: '#ffffff' }] },
  'ai-colorizer': { route: '/api/color/auto-color', category: 'ai', fields: [] },
  'ai-face-enhancer': { route: '/api/enhancement/face-enhance', category: 'ai', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'ai-image-editor': { route: '/api/editing/adjust', category: 'ai', fields: [{ key: 'brightness', label: 'Brightness', type: 'slider', default: 0, min: -100, max: 100 }, { key: 'contrast', label: 'Contrast', type: 'slider', default: 0, min: -100, max: 100 }, { key: 'saturation', label: 'Saturation', type: 'slider', default: 0, min: -100, max: 100 }] },
  'ai-image-enhancer': { route: '/api/ai/enhance', category: 'ai', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'ai-image-expander': { route: '/api/editing/border', category: 'ai', fields: [{ key: 'width', label: 'Expand By (px)', type: 'number', default: 100, min: 1, max: 500 }, { key: 'color', label: 'Fill Color', type: 'color', default: '#ffffff' }] },
  'ai-image-relighter': { route: '/api/color/temperature', category: 'ai', fields: [{ key: 'amount', label: 'Warmth', type: 'slider', default: 30, min: -100, max: 100 }] },
  'ai-image-restorer': { route: '/api/enhancement/restore', category: 'ai', fields: [{ key: 'strength', label: 'Strength', type: 'slider', default: 50, min: 0, max: 100 }] },
  'ai-image-upscaler': { route: '/api/enhancement/upscale', category: 'ai', fields: [{ key: 'factor', label: 'Scale Factor', type: 'select', default: 2, options: [{ label: '2x', value: 2 }, { label: '3x', value: 3 }, { label: '4x', value: 4 }] }] },
  'ai-image-variations': { route: '/api/color/hue', category: 'ai', fields: [{ key: 'shift', label: 'Hue Shift', type: 'slider', default: 45, min: -180, max: 180 }] },
  'ai-object-remover': { route: '/api/background/remove-object', category: 'ai', fields: [{ key: 'x', label: 'X', type: 'number', default: 0, min: 0, max: 10000 }, { key: 'y', label: 'Y', type: 'number', default: 0, min: 0, max: 10000 }, { key: 'width', label: 'Width', type: 'number', default: 100, min: 1, max: 10000 }, { key: 'height', label: 'Height', type: 'number', default: 100, min: 1, max: 10000 }] },
  'ai-style-transfer': { route: '/api/editing/filter-vintage', category: 'ai', fields: [] },
  'ai-image-generator': { route: '/api/ai/enhance', category: 'ai', fields: [{ key: 'prompt', label: 'Prompt', type: 'text', default: '' }, { key: 'style', label: 'Style', type: 'select', default: 'photorealistic', options: [{ label: 'Photorealistic', value: 'photorealistic' }, { label: 'Digital Art', value: 'digital-art' }, { label: 'Watercolor', value: 'watercolor' }, { label: 'Oil Painting', value: 'oil-painting' }, { label: 'Pixel Art', value: 'pixel-art' }, { label: '3D Render', value: '3d-render' }, { label: 'Anime', value: 'anime' }, { label: 'Pencil Sketch', value: 'pencil-sketch' }] }, { key: 'ratio', label: 'Aspect Ratio', type: 'select', default: '1:1', options: [{ label: '1:1', value: '1:1' }, { label: '16:9', value: '16:9' }, { label: '9:16', value: '9:16' }] }, { key: 'quality', label: 'Quality', type: 'select', default: 'standard', options: [{ label: 'Standard', value: 'standard' }, { label: 'High', value: 'high' }, { label: 'Ultra', value: 'ultra' }] }], description: 'AI image generation requires external API integration' },

  // OCR
  'barcode-scanner': { route: '/api/ocr/detect-barcode', category: 'ocr', fields: [] },
  'qr-scanner': { route: '/api/ocr/detect-qr', category: 'ocr', fields: [] },
  'document-ocr': { route: '/api/ocr/extract-text', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }, { label: 'German', value: 'deu' }] }] },
  'handwriting-recognition': { route: '/api/ocr/extract-text', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }] }] },
  'image-to-text': { route: '/api/ocr/extract-text', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }, { label: 'German', value: 'deu' }] }] },
  'ocr-scanner': { route: '/api/ocr/extract-text', category: 'ocr', fields: [{ key: 'language', label: 'Language', type: 'select', default: 'eng', options: [{ label: 'English', value: 'eng' }, { label: 'Spanish', value: 'spa' }, { label: 'French', value: 'fra' }] }] },
  'screenshot-to-text': { route: '/api/ocr/extract-text', category: 'ocr', fields: [] },

  // Metadata
  'exif-remover': { route: '/api/metadata/remove-exif', category: 'metadata', fields: [] },
  'metadata-cleaner': { route: '/api/metadata/strip-exif', category: 'metadata', fields: [] },
  'exif-viewer': { route: '/api/metadata/read-exif', category: 'metadata', fields: [] },
  'metadata-viewer': { route: '/api/metadata/info', category: 'metadata', fields: [] },
  'image-info': { route: '/api/metadata/info', category: 'metadata', fields: [] },
  'file-analyzer': { route: '/api/metadata/info', category: 'metadata', fields: [] },
  'dpi-checker': { route: '/api/metadata/info', category: 'metadata', fields: [] },
  'resolution-checker': { route: '/api/metadata/info', category: 'metadata', fields: [] },
  'color-profile-viewer': { route: '/api/metadata/info', category: 'metadata', fields: [] },

  // Social resizers
  'facebook-cover': { route: '/api/resize/resize-facebook-cover', category: 'social', fields: [] },
  'facebook-post': { route: '/api/resize/resize-facebook-post', category: 'social', fields: [] },
  'instagram-post': { route: '/api/resize/resize-instagram-post', category: 'social', fields: [] },
  'instagram-story': { route: '/api/resize/resize-instagram-story', category: 'social', fields: [] },
  'instagram-profile': { route: '/api/resize/resize-profile', category: 'social', fields: [{ key: 'size', label: 'Size (px)', type: 'number', default: 320, min: 50, max: 2000 }] },
  'linkedin-banner': { route: '/api/resize/resize-linkedin-banner', category: 'social', fields: [] },
  'pinterest-pin': { route: '/api/resize/resize-pinterest-pin', category: 'social', fields: [] },
  'tiktok-image': { route: '/api/resize/resize-tiktok-video', category: 'social', fields: [] },
  'twitter-header': { route: '/api/resize/resize-twitter-header', category: 'social', fields: [] },
  'whatsapp-profile': { route: '/api/resize/resize-whatsapp-profile', category: 'social', fields: [] },
  'whatsapp-status': { route: '/api/resize/resize-whatsapp-status', category: 'social', fields: [] },
  'youtube-banner': { route: '/api/resize/resize-youtube-banner', category: 'social', fields: [] },
  'youtube-thumbnail': { route: '/api/resize/resize-youtube-thumb', category: 'social', fields: [] },
  'social-collage': { route: '/api/editing/collage', category: 'social', fields: [{ key: 'layout', label: 'Layout', type: 'select', default: '2x2', options: [{ label: '2x2 Grid', value: '2x2' }, { label: '1x2', value: '1x2' }, { label: '2x1', value: '2x1' }, { label: '3x3 Grid', value: '3x3' }] }] },
};

export function getToolConfig(toolId: string): ToolConfig | null {
  return toolConfigs[toolId] ?? null;
}
