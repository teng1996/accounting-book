import { useState, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ImageUploadProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
}

export function ImageUpload({ images, onImagesChange, maxImages = 5 }: ImageUploadProps) {
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 压缩图片
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;

          // 最大尺寸 800px
          const maxWidth = 800;
          const maxHeight = 800;
          let width = img.width;
          let height = img.height;

          // 等比缩放
          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // 压缩为 JPEG，质量 0.8
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        };
        img.onerror = reject;
        img.src = e.target?.result as string;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  // 处理文件选择
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remainingSlots = maxImages - images.length;
    const filesToProcess = Array.from(files).slice(0, remainingSlots);

    if (filesToProcess.length === 0) {
      alert(`最多只能上传 ${maxImages} 张图片`);
      return;
    }

    setIsCompressing(true);
    setCompressProgress(0);

    const newImages: string[] = [];

    try {
      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];

        // 验证文件类型
        if (!file.type.startsWith('image/')) {
          console.warn(`跳过非图片文件: ${file.name}`);
          continue;
        }

        // 验证文件大小（原始文件不超过 10MB）
        if (file.size > 10 * 1024 * 1024) {
          alert(`图片 ${file.name} 过大，请压缩后上传`);
          continue;
        }

        const compressed = await compressImage(file);
        newImages.push(compressed);
        setCompressProgress(Math.round(((i + 1) / filesToProcess.length) * 100));
      }

      onImagesChange([...images, ...newImages]);
    } catch (error) {
      console.error('图片处理失败:', error);
      alert('图片处理失败，请重试');
    } finally {
      setIsCompressing(false);
      setCompressProgress(0);
      // 清空 input 以便可以重复选择同一文件
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 删除图片
  const handleRemoveImage = (index: number) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    onImagesChange(newImages);
  };

  // 点击上传区域
  const handleUploadClick = () => {
    if (isCompressing) return;
    fileInputRef.current?.click();
  };

  return (
    <div className="image-upload-wrapper">
      {/* 已上传图片缩略图 */}
      {images.length > 0 && (
        <div className="image-preview-grid">
          {images.map((image, index) => (
            <div key={index} className="image-preview-item">
              <img src={image} alt={`凭证 ${index + 1}`} />
              <button
                type="button"
                className="image-remove-btn"
                onClick={() => handleRemoveImage(index)}
                title="删除"
              >
                <X size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 上传按钮 */}
      {images.length < maxImages && (
        <button
          type="button"
          className={`upload-trigger ${isCompressing ? 'compressing' : ''}`}
          onClick={handleUploadClick}
          disabled={isCompressing}
        >
          {isCompressing ? (
            <>
              <Loader2 size={20} className="spin-icon" />
              <span>压缩中 {compressProgress}%</span>
            </>
          ) : (
            <>
              <Upload size={20} />
              <span>{images.length === 0 ? '上传凭证' : '继续添加'}</span>
            </>
          )}
        </button>
      )}

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFileSelect}
        style={{ display: 'none' }}
      />

      {/* 提示文字 */}
      <div className="upload-hint">
        <ImageIcon size={12} />
        <span>最多 {maxImages} 张，每张不超过 10MB</span>
      </div>
    </div>
  );
}
