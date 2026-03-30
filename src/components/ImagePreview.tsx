import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';

interface ImagePreviewProps {
  images: string[];
  className?: string;
}

export function ImagePreview({ images, className = '' }: ImagePreviewProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (!images || images.length === 0) return null;

  const openModal = (index: number) => {
    setCurrentIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const goToPrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setCurrentIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <>
      {/* 缩略图列表 */}
      <div className={`transaction-images ${className}`}>
        {images.slice(0, 3).map((image, index) => (
          <button
            key={index}
            type="button"
            className="transaction-image-thumb"
            onClick={() => openModal(index)}
          >
            <img src={image} alt={`凭证 ${index + 1}`} />
            {index === 2 && images.length > 3 && (
              <div className="image-more-overlay">+{images.length - 3}</div>
            )}
          </button>
        ))}
        {images.length > 0 && (
          <div className="image-count-badge">
            <ImageIcon size={10} />
            <span>{images.length}</span>
          </div>
        )}
      </div>

      {/* 大图预览 Modal */}
      {isModalOpen && (
        <div className="image-modal-overlay" onClick={closeModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            {/* 关闭按钮 */}
            <button className="modal-close-btn" onClick={closeModal}>
              <X size={24} />
            </button>

            {/* 图片导航 */}
            {images.length > 1 && (
              <>
                <button className="modal-nav-btn prev" onClick={goToPrev}>
                  <ChevronLeft size={24} />
                </button>
                <button className="modal-nav-btn next" onClick={goToNext}>
                  <ChevronRight size={24} />
                </button>
                <div className="modal-counter">
                  {currentIndex + 1} / {images.length}
                </div>
              </>
            )}

            {/* 大图 */}
            <img
              src={images[currentIndex]}
              alt={`凭证 ${currentIndex + 1}`}
              className="modal-image"
            />
          </div>
        </div>
      )}
    </>
  );
}
