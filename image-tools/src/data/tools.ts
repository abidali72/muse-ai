export type ToolCategory =
  | 'compress' | 'resize' | 'crop' | 'convert' | 'edit'
  | 'background' | 'enhance' | 'color' | 'social' | 'metadata'
  | 'watermark' | 'ocr' | 'ai';

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: string;
  popular?: boolean;
  isNew?: boolean;
  route: string;
  formats: string[];
  controls: string[];
}

export const categories: Record<ToolCategory, { name: string; icon: string; description: string; color: string }> = {
  compress: { name: 'Compress', icon: 'Minimize2', description: 'Reduce file sizes without losing quality', color: '#6366f1' },
  resize: { name: 'Resize', icon: 'Maximize2', description: 'Change image dimensions easily', color: '#8b5cf6' },
  crop: { name: 'Crop', icon: 'Crop', description: 'Crop images to any shape or ratio', color: '#ec4899' },
  convert: { name: 'Convert', icon: 'RefreshCw', description: 'Convert between image formats', color: '#f43f5e' },
  edit: { name: 'Edit', icon: 'Sliders', description: 'Edit and adjust your images', color: '#f97316' },
  background: { name: 'Background', icon: 'Layers', description: 'Remove and change backgrounds', color: '#14b8a6' },
  enhance: { name: 'Enhance', icon: 'Sparkles', description: 'Enhance and upscale images', color: '#06b6d4' },
  color: { name: 'Color', icon: 'Palette', description: 'Color tools and adjustments', color: '#a855f7' },
  social: { name: 'Social Media', icon: 'Share2', description: 'Optimize for social platforms', color: '#e11d48' },
  metadata: { name: 'Metadata', icon: 'FileText', description: 'View and edit image metadata', color: '#64748b' },
  watermark: { name: 'Watermark', icon: 'Droplets', description: 'Add or remove watermarks', color: '#0ea5e9' },
  ocr: { name: 'OCR', icon: 'ScanText', description: 'Extract text from images', color: '#22c55e' },
  ai: { name: 'AI Tools', icon: 'Brain', description: 'AI-powered image tools', color: '#eab308' },
};

import { tools as toolsList } from './toolsList';
export const tools = toolsList;

export function getToolById(id: string): Tool | undefined {
  return tools.find(t => t.id === id);
}

export function getToolsByCategory(cat: ToolCategory): Tool[] {
  return tools.filter(t => t.category === cat);
}

export function getPopularTools(): Tool[] {
  return tools.filter(t => t.popular);
}

export function getNewTools(): Tool[] {
  return tools.filter(t => t.isNew);
}

export function searchTools(query: string): Tool[] {
  const q = query.toLowerCase();
  return tools.filter(t =>
    t.name.toLowerCase().includes(q) ||
    t.description.toLowerCase().includes(q) ||
    t.category.toLowerCase().includes(q)
  );
}
