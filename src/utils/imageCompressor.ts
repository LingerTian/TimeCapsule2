// 图片压缩选项
export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0-1之间
  type?: 'image/jpeg' | 'image/png';
}

// 图片压缩工具
export class ImageCompressor {
  // 压缩图片文件
  static async compress(file: File, options: CompressOptions = {}): Promise<File> {
    const { 
      maxWidth = 1920, 
      maxHeight = 1080, 
      quality = 0.8, 
      type = 'image/jpeg' 
    } = options;

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          // 计算新尺寸
          const { width, height } = this.calculateNewSize(img, maxWidth, maxHeight);

          // 创建canvas
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          // 绘制图片
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Could not get canvas context'));
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);

          // 转换为Blob
          canvas.toBlob(
            (blob) => {
              if (!blob) {
                reject(new Error('Could not compress image'));
                return;
              }

              // 创建新的File对象
              const compressedFile = new File(
                [blob],
                this.getCompressedFileName(file.name, type),
                {
                  type: blob.type,
                  lastModified: Date.now()
                }
              );

              resolve(compressedFile);
            },
            type,
            quality
          );
        };
        img.onerror = (error) => reject(error);
        img.src = event.target?.result as string;
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }

  // 计算压缩后的尺寸
  private static calculateNewSize(
    img: HTMLImageElement,
    maxWidth: number,
    maxHeight: number
  ): { width: number; height: number } {
    let { width, height } = img;

    // 如果图片尺寸在限制范围内，直接返回
    if (width <= maxWidth && height <= maxHeight) {
      return { width, height };
    }

    // 计算缩放比例
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    return {
      width: Math.round(width * ratio),
      height: Math.round(height * ratio)
    };
  }

  // 获取压缩后的文件名
  private static getCompressedFileName(originalName: string, type: string): string {
    const ext = type === 'image/jpeg' ? 'jpg' : 'png';
    const nameWithoutExt = originalName.replace(/\.[^/.]+$/, '');
    return `${nameWithoutExt}-compressed.${ext}`;
  }

  // 将图片文件转换为DataURL
  static fileToDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => resolve(event.target?.result as string);
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  }

  // 将DataURL转换为Blob
  static dataURLToBlob(dataURL: string): Blob {
    const parts = dataURL.split(',');
    const mime = parts[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
  }

  // 将Blob转换为File
  static blobToFile(blob: Blob, fileName: string): File {
    return new File([blob], fileName, {
      type: blob.type,
      lastModified: Date.now()
    });
  }
}