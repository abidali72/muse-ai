import { useState } from 'react';
import type { ComponentType } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Upload,
  Settings2,
  Zap,
  Download,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Image as ImageIcon,
  FileImage,
  Layers,
  Wand2,
} from 'lucide-react';
import { getToolById, categories, tools } from '../data/tools';
import ToolWorkspace from '../components/tool/ToolWorkspace';
import ToolInterface from '../components/tool/ToolInterface';
import CropWorkspace from '../components/crop/CropWorkspace';
import ResizeWorkspace from '../components/resize/ResizeWorkspace';
import ToolCard from '../components/tool/ToolCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { useSEO } from '../lib/seo';
import { SITE_URL } from '../config/seo';

const categoryFeatures: Record<string, { title: string; description: string; icon: ComponentType<{className?: string}> }[]> = {
  resize: [
    { title: 'Batch Resize', description: 'Resize multiple images at once with consistent dimensions.', icon: Layers },
    { title: 'Aspect Ratio Lock', description: 'Maintain original proportions while resizing.', icon: Lock },
    { title: 'Smart Crop', description: 'AI-powered crop detection to preserve important content.', icon: Wand2 },
    { title: 'Exact Dimensions', description: 'Set precise width and height in pixels or percentages.', icon: Settings2 },
  ],
  compress: [
    { title: 'Smart Compression', description: 'Reduce file size while preserving visual quality.', icon: Zap },
    { title: 'Quality Slider', description: 'Fine-tune the balance between quality and file size.', icon: Settings2 },
    { title: 'Preview Comparison', description: 'Compare original and compressed side by side.', icon: ImageIcon },
    { title: 'Size Reduction', description: 'Achieve up to 80% smaller files without visible loss.', icon: Download },
  ],
  convert: [
    { title: 'Multiple Formats', description: 'Convert between JPG, PNG, WebP, GIF, BMP, and more.', icon: FileImage },
    { title: 'Format Preview', description: 'See how each format affects quality and file size.', icon: Layers },
    { title: 'Batch Conversion', description: 'Convert multiple files to the same format in one go.', icon: Zap },
    { title: 'Lossless Options', description: 'Preserve full quality with lossless conversion settings.', icon: Shield },
  ],
  crop: [
    { title: 'Interactive Crop', description: 'Drag, resize, and position crop box visually on canvas.', icon: Crop },
    { title: 'Shape Cropping', description: 'Circle, ellipse, triangle, hexagon, star, heart, and rounded rectangle crops.', icon: Layers },
    { title: 'Smart Detection', description: 'Face detection and saliency-based content-aware crop positioning.', icon: Wand2 },
    { title: 'Rotate & Flip', description: 'Rotate by any angle and flip horizontally or vertically while cropping.', icon: Settings2 },
  ],
  filters: [
    { title: 'Instagram Filters', description: 'Apply popular Instagram-style filters instantly.', icon: Sparkles },
    { title: 'Vintage Effects', description: 'Retro, film grain, and analog-inspired looks.', icon: Image },
    { title: 'Color Adjustments', description: 'Brightness, contrast, saturation, and hue controls.', icon: Settings2 },
    { title: 'Sharpen & Blur', description: 'Enhance detail or create artistic blur effects.', icon: Wand2 },
  ],
  background: [
    { title: 'Auto Remove', description: 'One-click background removal powered by AI.', icon: Wand2 },
    { title: 'Transparent Export', description: 'Export with transparent background as PNG.', icon: FileImage },
    { title: 'Replace Background', description: 'Swap backgrounds with solid colors or images.', icon: Layers },
    { title: 'Edge Refinement', description: 'Fine-tune edges for professional-looking results.', icon: Settings2 },
  ],
  enhance: [
    { title: 'AI Upscale', description: 'Increase resolution up to 4x with AI enhancement.', icon: Sparkles },
    { title: 'Detail Recovery', description: 'Restore lost detail in blurry or low-res images.', icon: Wand2 },
    { title: 'Noise Reduction', description: 'Remove digital noise and grain from photos.', icon: Zap },
    { title: 'HDR Effect', description: 'Add high dynamic range effect to standard images.', icon: Layers },
  ],
  watermark: [
    { title: 'Text Watermarks', description: 'Add custom text with font, size, and color controls.', icon: Type },
    { title: 'Image Watermarks', description: 'Overlay logos or images as watermarks.', icon: Image },
    { title: 'Position Control', description: 'Precise placement with corner, center, or tile options.', icon: Settings2 },
    { title: 'Opacity Control', description: 'Adjust transparency for subtle or bold watermarks.', icon: Layers },
  ],
  text: [
    { title: 'Font Selection', description: 'Choose from dozens of fonts and styles.', icon: Type },
    { title: 'Text Effects', description: 'Add shadows, outlines, and glow effects.', icon: Sparkles },
    { title: 'Curved Text', description: 'Create text along arcs and curves.', icon: Wand2 },
    { title: 'Layer Control', description: 'Arrange text layers with z-index control.', icon: Layers },
  ],
  collage: [
    { title: 'Template Library', description: 'Choose from 50+ collage templates.', icon: LayoutGrid },
    { title: 'Drag & Drop', description: 'Arrange photos by dragging them into place.', icon: Move },
    { title: 'Custom Layouts', description: 'Create your own collage layouts from scratch.', icon: Settings2 },
    { title: 'Spacing Control', description: 'Adjust borders, gaps, and padding between photos.', icon: Layers },
  ],
  frame: [
    { title: 'Classic Frames', description: 'Wood, metal, and ornate frame styles.', icon: Frame },
    { title: 'Digital Frames', description: 'Modern and digital frame designs.', icon: Sparkles },
    { title: 'Border Styles', description: 'Simple borders with color and thickness options.', icon: Settings2 },
    { title: 'Custom Shapes', description: 'Round, heart, star, and custom shape frames.', icon: Wand2 },
  ],
  ai: [
    { title: 'AI Generation', description: 'Generate images from text prompts.', icon: Sparkles },
    { title: 'Style Transfer', description: 'Apply artistic styles to your photos.', icon: Palette },
    { title: 'Object Removal', description: 'Remove unwanted objects with AI inpainting.', icon: Wand2 },
    { title: 'Image Extension', description: 'Expand images beyond their original borders.', icon: Layers },
  ],
  batch: [
    { title: 'Bulk Processing', description: 'Process hundreds of images in one operation.', icon: Zap },
    { title: 'Consistent Settings', description: 'Apply the same edits to all images in a batch.', icon: Settings2 },
    { title: 'Progress Tracking', description: 'Real-time progress bars for batch operations.', icon: Download },
    { title: 'ZIP Export', description: 'Download all processed images as a ZIP file.', icon: FileImage },
  ],
  palette: [
    { title: 'Color Extraction', description: 'Extract dominant colors from any image.', icon: Palette },
    { title: 'Color Harmonies', description: 'Generate complementary, analogous, and triadic schemes.', icon: Sparkles },
    { title: 'Export Palettes', description: 'Export color palettes as CSS, JSON, or image.', icon: Download },
    { title: 'Color Blindness', description: 'Test palettes for accessibility compliance.', icon: Eye },
  ],
};

// Placeholder icons for categories that don't have all icons imported
function Lock() { return <div className="h-5 w-5" />; }
function Shield() { return <div className="h-5 w-5" />; }
function Crop() { return <div className="h-5 w-5" />; }
function Image() { return <ImageIcon className="h-5 w-5" />; }
function Type() { return <div className="h-5 w-5" />; }
function LayoutGrid() { return <div className="h-5 w-5" />; }
function Move() { return <div className="h-5 w-5" />; }
function Frame() { return <div className="h-5 w-5" />; }
function Palette() { return <div className="h-5 w-5" />; }
function Eye() { return <div className="h-5 w-5" />; }

const categorySteps: { title: string; description: string; icon: typeof Upload }[] = [
  { title: 'Upload', description: 'Drag & drop or click to select your image files.', icon: Upload },
  { title: 'Customize', description: 'Adjust settings and options to your liking.', icon: Settings2 },
  { title: 'Process', description: 'Let the tool apply your changes instantly.', icon: Zap },
  { title: 'Download', description: 'Save your processed image to your device.', icon: Download },
];

const categoryFormats: Record<string, string[]> = {
  resize: ['JPG', 'PNG', 'WebP', 'GIF', 'BMP', 'TIFF'],
  compress: ['JPG', 'PNG', 'WebP', 'GIF'],
  convert: ['JPG', 'PNG', 'WebP', 'GIF', 'BMP', 'TIFF', 'SVG', 'AVIF'],
  crop: ['JPG', 'PNG', 'WebP', 'GIF', 'BMP'],
  filters: ['JPG', 'PNG', 'WebP', 'GIF'],
  background: ['JPG', 'PNG', 'WebP'],
  enhance: ['JPG', 'PNG', 'WebP', 'TIFF'],
  watermark: ['JPG', 'PNG', 'WebP'],
  text: ['JPG', 'PNG', 'WebP'],
  collage: ['JPG', 'PNG', 'WebP'],
  frame: ['JPG', 'PNG', 'WebP'],
  ai: ['JPG', 'PNG', 'WebP'],
  batch: ['JPG', 'PNG', 'WebP', 'GIF', 'BMP'],
  palette: ['JPG', 'PNG', 'WebP', 'GIF', 'BMP'],
};

const categoryFAQs: Record<string, { question: string; answer: string }[]> = {
  resize: [
    { question: 'Will resizing reduce quality?', answer: 'When downsizing, quality is generally preserved well. Upscaling may introduce pixelation, which our AI enhancement can help mitigate.' },
    { question: 'What is the maximum file size?', answer: 'You can upload images up to 50MB. For batch operations, the total size should not exceed 200MB.' },
    { question: 'Can I resize to exact dimensions?', answer: 'Yes, you can specify exact width and height in pixels, or use percentage-based resizing while optionally locking the aspect ratio.' },
    { question: 'Is there a batch limit?', answer: 'You can process up to 100 images in a single batch operation.' },
  ],
  compress: [
    { question: 'How much can I compress?', answer: 'Typically 50-80% file size reduction with minimal visible quality loss. Results depend on the original image content and format.' },
    { question: 'Is compression lossy or lossless?', answer: 'We offer both options. Lossy compression achieves smaller files, while lossless preserves every pixel.' },
    { question: 'Can I preview before saving?', answer: 'Yes, the comparison slider lets you see original vs. compressed quality before you download.' },
  ],
  convert: [
    { question: 'Which formats are supported?', answer: 'We support JPG, PNG, WebP, GIF, BMP, TIFF, SVG, and AVIF for conversion.' },
    { question: 'Is conversion lossless?', answer: 'Converting between lossless formats (like PNG to BMP) is fully lossy-free. Lossy formats may see minor quality changes.' },
    { question: 'Can I convert GIF to video?', answer: 'Currently we support image-to-image conversion. GIF animation support is coming soon.' },
  ],
  crop: [
    { question: 'What aspect ratios are available?', answer: 'We offer presets for 1:1, 4:3, 3:4, 16:9, 9:16, 3:2, 2:3, 21:9, plus free-form and custom ratios.' },
    { question: 'Can I rotate while cropping?', answer: 'Yes, you can rotate by any angle (-180 to 180 degrees) before or during the crop operation.' },
    { question: 'What shapes can I crop to?', answer: 'Rectangle, circle, ellipse, rounded rectangle, triangle, hexagon, star, and heart shapes are supported.' },
    { question: 'Does smart crop detect faces?', answer: 'Yes, the smart crop mode uses OpenCV face detection to automatically position the crop around detected faces.' },
    { question: 'Can I use composition guides?', answer: 'Yes, toggle rule of thirds, center cross, golden ratio, diagonal, and grid overlays to help with composition.' },
  ],
  filters: [
    { question: 'How many filters are available?', answer: 'We offer 30+ filters including vintage, modern, film, and artistic styles.' },
    { question: 'Can I stack multiple filters?', answer: 'Yes, you can layer multiple filters and adjust their individual intensities.' },
  ],
  background: [
    { question: 'How accurate is the background removal?', answer: 'Our AI achieves 95%+ accuracy on most subjects. Complex edges like hair may need manual refinement.' },
    { question: 'Can I replace with a custom image?', answer: 'Yes, you can upload any image to use as a replacement background.' },
  ],
  enhance: [
    { question: 'What upscale factor is supported?', answer: 'We support 2x and 4x upscaling using AI super-resolution.' },
    { question: 'Does upscaling add real detail?', answer: 'AI upscaling intelligently predicts and adds detail based on training data, producing results far better than simple interpolation.' },
  ],
  watermark: [
    { question: 'Can I add multiple watermarks?', answer: 'Yes, you can add both text and image watermarks simultaneously with individual controls.' },
    { question: 'Can I tile watermarks?', answer: 'Yes, the tiling option repeats your watermark across the entire image.' },
  ],
  text: [
    { question: 'What fonts are available?', answer: 'We include 50+ Google Fonts and system fonts, plus the ability to upload custom fonts.' },
  ],
  collage: [
    { question: 'How many photos can I add?', answer: 'You can add up to 20 photos to a single collage.' },
    { question: 'Can I adjust individual photos?', answer: 'Yes, each photo can be repositioned, resized, and have filters applied independently.' },
  ],
  frame: [
    { question: 'Can I adjust frame thickness?', answer: 'Yes, frame thickness is fully customizable from 1px to 100px.' },
  ],
  ai: [
    { question: 'What AI models do you use?', answer: 'We use state-of-the-art diffusion and transformer models for generation and editing.' },
    { question: 'Are there usage limits?', answer: 'Free users get 20 AI generations per day. Premium users get unlimited generations.' },
  ],
  batch: [
    { question: 'How many images can I batch process?', answer: 'You can process up to 100 images in a single batch operation.' },
    { question: 'Can I save batch presets?', answer: 'Yes, you can save your favorite settings as presets for quick reuse.' },
  ],
  palette: [
    { question: 'How many colors are extracted?', answer: 'By default we extract 5-8 dominant colors, but you can adjust this from 2 to 16.' },
  ],
};

interface FaqItemProps {
  question: string;
  answer: string;
}

function FaqItem({ question, answer }: FaqItemProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-gray-200 dark:border-gray-800">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between py-4 text-left text-sm font-medium text-gray-900 dark:text-white"
      >
        {question}
        {open ? <ChevronUp className="h-4 w-4 flex-shrink-0 text-gray-400" /> : <ChevronDown className="h-4 w-4 flex-shrink-0 text-gray-400" />}
      </button>
      {open && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden pb-4"
        >
          <p className="text-sm text-gray-500 dark:text-gray-400">{answer}</p>
        </motion.div>
      )}
    </div>
  );
}

export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = getToolById(toolId ?? '');

  // State for custom workspace tools (crop, resize)
  const [workspaceFile, setWorkspaceFile] = useState<File | null>(null);
  const [workspaceImageUrl, setWorkspaceImageUrl] = useState<string | null>(null);
  const [workspaceImageWidth, setWorkspaceImageWidth] = useState(0);
  const [workspaceImageHeight, setWorkspaceImageHeight] = useState(0);

  const handleWorkspaceUpload = (file: File) => {
    setWorkspaceFile(file);
    const url = URL.createObjectURL(file);
    setWorkspaceImageUrl(url);
    const img = new window.Image();
    img.onload = () => {
      setWorkspaceImageWidth(img.naturalWidth);
      setWorkspaceImageHeight(img.naturalHeight);
    };
    img.src = url;
  };

  const handleWorkspaceReset = () => {
    setWorkspaceFile(null);
    setWorkspaceImageUrl(null);
    setWorkspaceImageWidth(0);
    setWorkspaceImageHeight(0);
  };

  const categoryName = tool ? categories[tool.category].name : 'Image Tools';
  const toolFaqs = tool ? (categoryFAQs[tool.category] ?? []) : [];
  const toolPath = tool ? `/tools/${tool.id}` : '/tools';

  useSEO({
    title: tool
      ? `${tool.name} – Free Online ${categoryName} Tool`
      : 'Tool Not Found',
    description: tool
      ? `${tool.description}. 100% free online ${categoryName.toLowerCase()} tool – no sign-up, no watermarks, no uploads to servers. Works in your browser with ${tool.formats.join(', ')} files.`
      : "The tool you're looking for doesn't exist. Browse 155+ free online image tools on PixelTools.",
    keywords: tool
      ? [
          tool.name.toLowerCase(),
          `free ${tool.name.toLowerCase()}`,
          `${tool.name.toLowerCase()} online`,
          `${categoryName.toLowerCase()} image tool`,
          ...tool.formats.map((f) => `${f.toLowerCase()} ${categoryName.toLowerCase()}`),
        ]
      : ['image tools'],
    path: toolPath,
    jsonLd: tool
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: tool.name,
            url: `${SITE_URL}/tools/${tool.id}`,
            applicationCategory: 'MultimediaApplication',
            operatingSystem: 'Any (Web Browser)',
            description: `${tool.description}. Free online ${categoryName.toLowerCase()} tool by PixelTools.`,
            featureList: tool.formats.map((f) => `${f} support`),
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          },
          {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Tools', item: `${SITE_URL}/tools` },
              {
                '@type': 'ListItem',
                position: 3,
                name: `${categoryName} Tools`,
                item: `${SITE_URL}/category/${tool.category}`,
              },
              { '@type': 'ListItem', position: 4, name: tool.name, item: `${SITE_URL}/tools/${tool.id}` },
            ],
          },
          ...(toolFaqs.length > 0
            ? [
                {
                  '@context': 'https://schema.org',
                  '@type': 'FAQPage',
                  mainEntity: toolFaqs.map((faq) => ({
                    '@type': 'Question',
                    name: faq.question,
                    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
                  })),
                },
              ]
            : []),
        ]
      : undefined,
  });

  if (!tool) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
        <div className="rounded-2xl bg-gray-100 p-6 dark:bg-gray-800">
          <FileImage className="mx-auto h-16 w-16 text-gray-300 dark:text-gray-600" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">Tool not found</h1>
        <p className="mt-2 text-gray-500 dark:text-gray-400">
          The tool you're looking for doesn't exist or has been moved.
        </p>
        <Button asChild className="mt-6">
          <Link to="/tools">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Browse all tools
          </Link>
        </Button>
      </div>
    );
  }

  const category = categories[tool.category];
  const features = categoryFeatures[tool.category] ?? [];
  const formats = categoryFormats[tool.category] ?? [];
  const faqs = categoryFAQs[tool.category] ?? [];
  const relatedTools = tools.filter((t) => t.category === tool.category && t.id !== tool.id).slice(0, 4);

  return (
    <div className="min-h-screen py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <motion.div
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <nav className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Link to="/tools" className="hover:text-gray-700 dark:hover:text-gray-200">
              Tools
            </Link>
            <span>/</span>
            <Link
              to={`/category/${tool.category}`}
              className="hover:text-gray-700 dark:hover:text-gray-200"
            >
              {category.name}
            </Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white">{tool.name}</span>
          </nav>
        </motion.div>

        {/* Tool header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mt-6"
        >
          <div className="flex flex-wrap items-start gap-4">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white sm:text-3xl">
                  {tool.name}
                </h1>
                {tool.isNew && <Badge variant="success">New</Badge>}
              </div>
              <p className="mt-2 max-w-2xl text-gray-500 dark:text-gray-400">
                {tool.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="secondary">{category.name}</Badge>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tool Workspace */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mt-8"
        >
          {tool.id === 'advanced-cropper' && workspaceFile && workspaceImageUrl ? (
            <CropWorkspace
              file={workspaceFile}
              imageUrl={workspaceImageUrl}
              imageWidth={workspaceImageWidth}
              imageHeight={workspaceImageHeight}
              onReset={handleWorkspaceReset}
            />
          ) : tool.id === 'advanced-resizer' && workspaceFile && workspaceImageUrl ? (
            <ResizeWorkspace
              file={workspaceFile}
              imageUrl={workspaceImageUrl}
              imageWidth={workspaceImageWidth}
              imageHeight={workspaceImageHeight}
              onReset={handleWorkspaceReset}
            />
          ) : (tool.id === 'advanced-cropper' || tool.id === 'advanced-resizer') && !workspaceFile ? (
            <ToolWorkspace tool={tool}>
              <div className="flex flex-col items-center justify-center py-16">
                <div className="rounded-2xl bg-indigo-100 p-6 dark:bg-indigo-900/30">
                  <Upload className="h-10 w-10 text-indigo-500" />
                </div>
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm">
                  {tool.id === 'advanced-cropper'
                    ? 'Upload an image to open the interactive crop workspace with shape cropping, rotation, and smart detection.'
                    : 'Upload an image to open the advanced resize workspace with target file size, print sizing, and social presets.'}
                </p>
                <label className="mt-4 cursor-pointer">
                  <input type="file" className="hidden" accept="image/*"
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleWorkspaceUpload(f); }} />
                  <Button asChild>
                    <span><Upload className="h-4 w-4 mr-2" /> Select Image</span>
                  </Button>
                </label>
              </div>
            </ToolWorkspace>
          ) : (
            <ToolWorkspace tool={tool}>
              <ToolInterface toolId={tool.id} />
            </ToolWorkspace>
          )}
        </motion.div>

        {/* AI Prompt Interface */}
        {tool.category === 'ai' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mt-8 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
          >
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
              <Sparkles className="h-5 w-5 text-purple-500" />
              AI Prompt
            </h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Describe the image you want to generate or edit.
            </p>

            <div className="mt-4 space-y-4">
              <textarea
                placeholder="A serene mountain landscape at sunset with vibrant orange and purple skies..."
                className="w-full rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500"
                rows={4}
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Style
                  </label>
                  <select className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-purple-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    <option>Photorealistic</option>
                    <option>Digital Art</option>
                    <option>Watercolor</option>
                    <option>Oil Painting</option>
                    <option>Pixel Art</option>
                    <option>3D Render</option>
                    <option>Anime</option>
                    <option>Pencil Sketch</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Aspect Ratio
                  </label>
                  <select className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-purple-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    <option>1:1 (Square)</option>
                    <option>16:9 (Landscape)</option>
                    <option>9:16 (Portrait)</option>
                    <option>4:3 (Standard)</option>
                    <option>3:4 (Portrait)</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-gray-700 dark:text-gray-300">
                    Quality
                  </label>
                  <select className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:border-purple-500 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200">
                    <option>Standard</option>
                    <option>High</option>
                    <option>Ultra</option>
                  </select>
                </div>
              </div>

              <Button className="w-full sm:w-auto">
                <Sparkles className="mr-2 h-4 w-4" />
                Generate
              </Button>
            </div>
          </motion.div>
        )}

        {/* Features */}
        {features.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="mt-16"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              Features
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-100 dark:bg-purple-900/30">
                    <feature.icon className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* How It Works */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5 }}
          className="mt-16"
        >
          <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
            How It Works
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {categorySteps.map((step, i) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="relative text-center"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                  <span className="text-sm font-bold">{i + 1}</span>
                </div>
                <div className="absolute left-1/2 top-12 hidden h-px w-full bg-gray-200 dark:bg-gray-800 lg:block" />
                <h3 className="mt-4 font-semibold text-gray-900 dark:text-white">{step.title}</h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Supported Formats */}
        {formats.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="mt-16"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              Supported Formats
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {formats.map((fmt) => (
                <Badge key={fmt} variant="secondary" className="px-3 py-1 text-sm">
                  {fmt}
                </Badge>
              ))}
            </div>
          </motion.section>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="mt-16"
          >
            <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
              Frequently Asked Questions
            </h2>
            <div className="mt-4 rounded-xl border border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-900">
              {faqs.map((faq) => (
                <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </motion.section>
        )}

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="mt-16 pb-8"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white sm:text-2xl">
                Related Tools
              </h2>
              <Button asChild variant="ghost" size="sm">
                <Link to={`/category/${tool.category}`}>
                  View all {category.name}
                </Link>
              </Button>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {relatedTools.map((t) => (
                <ToolCard key={t.id} tool={t} />
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
