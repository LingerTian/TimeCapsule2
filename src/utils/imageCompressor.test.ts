import { ImageCompressor } from './imageCompressor';

// 创建一个模拟的File对象
const createMockFile = (size: number, type: string = 'image/jpeg'): File => {
  const blob = new Blob(['x'.repeat(size)], { type });
  return new File([blob], 'test.jpg', { type });
};

describe('ImageCompressor', () => {
  let compressor: ImageCompressor;
  
  beforeEach(() => {
    compressor = new ImageCompressor();
  });

  describe('constructor', () => {
    it('should create an instance with default settings', () => {
      expect(compressor).toBeInstanceOf(ImageCompressor);
    });

    it('should create an instance with custom settings', () => {
      const customCompressor = new ImageCompressor(1920, 1080, 0.8);
      expect(customCompressor).toBeInstanceOf(ImageCompressor);
    });
  });

  describe('calculateDimensions', () => {
    it('should calculate correct dimensions for landscape image', () => {
      const { width, height } = compressor['calculateDimensions'](2000, 1000);
      
      // 默认最大宽度1200，高度按比例缩放
      expect(width).toBe(1200);
      expect(height).toBe(600);
    });

    it('should calculate correct dimensions for portrait image', () => {
      const { width, height } = compressor['calculateDimensions'](1000, 2000);
      
      // 默认最大高度1200，宽度按比例缩放
      expect(width).toBe(600);
      expect(height).toBe(1200);
    });

    it('should not upscale small images', () => {
      const { width, height } = compressor['calculateDimensions'](500, 300);
      
      // 图片小于最大尺寸，保持原尺寸
      expect(width).toBe(500);
      expect(height).toBe(300);
    });

    it('should handle square images', () => {
      const { width, height } = compressor['calculateDimensions'](1500, 1500);
      
      expect(width).toBe(1200);
      expect(height).toBe(1200);
    });
  });

  describe('getFileNameWithoutExtension', () => {
    it('should return file name without extension', () => {
      expect(compressor['getFileNameWithoutExtension']('test.jpg')).toBe('test');
      expect(compressor['getFileNameWithoutExtension']('test.png')).toBe('test');
      expect(compressor['getFileNameWithoutExtension']('test.image.jpeg')).toBe('test.image');
    });

    it('should return original name if no extension', () => {
      expect(compressor['getFileNameWithoutExtension']('test')).toBe('test');
    });
  });

  describe('convertToWebP', () => {
    it('should convert image to WebP format', async () => {
      // 创建一个真实的Canvas元素
      const canvas = document.createElement('canvas');
      canvas.width = 100;
      canvas.height = 100;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = 'red';
        ctx.fillRect(0, 0, 100, 100);
      }
      
      const blob = await compressor['convertToWebP'](canvas, 0.9);
      
      expect(blob).toBeInstanceOf(Blob);
      expect(blob.type).toBe('image/webp');
      expect(blob.size).toBeGreaterThan(0);
    });
  });

  describe('compress', () => {
    it('should compress JPEG image', async () => {
      const file = createMockFile(1024 * 1024); // 1MB
      
      // 使用jest.spyOn来模拟内部方法
      const calculateDimensionsSpy = jest.spyOn(compressor as any, 'calculateDimensions').mockReturnValue({ width: 1000, height: 500 });
      const convertToWebPSpy = jest.spyOn(compressor as any, 'convertToWebP').mockResolvedValue(new Blob(['compressed'], { type: 'image/webp' }));
      
      const result = await compressor.compress(file);
      
      expect(result).toBeInstanceOf(File);
      expect(result.type).toBe('image/webp');
      expect(result.name).toContain('compressed');
      
      calculateDimensionsSpy.mockRestore();
      convertToWebPSpy.mockRestore();
    });

    it('should compress PNG image', async () => {
      const file = createMockFile(1024 * 1024, 'image/png'); // 1MB PNG
      
      // 使用jest.spyOn来模拟内部方法
      const calculateDimensionsSpy = jest.spyOn(compressor as any, 'calculateDimensions').mockReturnValue({ width: 1000, height: 500 });
      const convertToWebPSpy = jest.spyOn(compressor as any, 'convertToWebP').mockResolvedValue(new Blob(['compressed'], { type: 'image/webp' }));
      
      const result = await compressor.compress(file);
      
      expect(result).toBeInstanceOf(File);
      expect(result.type).toBe('image/webp');
      expect(result.name).toContain('compressed');
      
      calculateDimensionsSpy.mockRestore();
      convertToWebPSpy.mockRestore();
    });

    it('should throw error for invalid file type', async () => {
      const file = createMockFile(1024 * 1024, 'text/plain'); // 文本文件
      
      await expect(compressor.compress(file)).rejects.toThrow('Unsupported file type');
    });

    it('should handle large images', async () => {
      const file = createMockFile(5 * 1024 * 1024); // 5MB
      
      // 使用jest.spyOn来模拟内部方法
      const calculateDimensionsSpy = jest.spyOn(compressor as any, 'calculateDimensions').mockReturnValue({ width: 2000, height: 1000 });
      const convertToWebPSpy = jest.spyOn(compressor as any, 'convertToWebP').mockResolvedValue(new Blob(['compressed'], { type: 'image/webp' }));
      
      const result = await compressor.compress(file);
      
      expect(result).toBeInstanceOf(File);
      expect(result.type).toBe('image/webp');
      
      calculateDimensionsSpy.mockRestore();
      convertToWebPSpy.mockRestore();
    });
  });
});